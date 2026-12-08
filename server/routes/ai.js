const express = require('express');
const https = require('https');
const { groqApiUrl, groqDefaultModel, groqAllowedModels } = require('../config/appConfig');
const { requireAuthenticatedSession } = require('../middleware/authMiddleware');

const router = express.Router();
const ALLOWED_ROLES = new Set(['system', 'user', 'assistant']);
const UPSTREAM_TIMEOUT_MS = 25000;

/**
 * Send a JSON POST request over IPv4 (`family: 4`) to avoid Windows/ISP IPv6 connect timeouts.
 */
function postJsonIpv4(urlString, headers, bodyObj, timeoutMs = UPSTREAM_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlString);
    const body = JSON.stringify(bodyObj);
    const req = https.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: `${parsed.pathname}${parsed.search}`,
        method: 'POST',
        family: 4,
        timeout: timeoutMs,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          ...headers,
        },
      },
      (upstreamRes) => {
        let raw = '';
        upstreamRes.on('data', (chunk) => {
          raw += chunk;
        });
        upstreamRes.on('end', () => {
          try {
            const data = raw ? JSON.parse(raw) : {};
            resolve({ status: upstreamRes.statusCode || 502, data });
          } catch (parseErr) {
            reject(new Error(`Invalid JSON from AI upstream (${upstreamRes.statusCode})`));
          }
        });
      }
    );

    req.on('timeout', () => {
      const err = new Error(`AI upstream request timed out after ${timeoutMs}ms`);
      err.code = 'ETIMEDOUT';
      req.destroy(err);
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function callGroqWithRetry(apiKey, payload, retries = 1) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await postJsonIpv4(groqApiUrl, { Authorization: `Bearer ${apiKey}` }, payload);
    } catch (err) {
      lastErr = err;
      const code = err.code || err.cause?.code;
      const isTransient = code === 'ETIMEDOUT' || code === 'UND_ERR_CONNECT_TIMEOUT' || code === 'ECONNRESET';
      if (!isTransient || attempt === retries) {
        throw err;
      }
    }
  }
  throw lastErr;
}

async function callGeminiFallback(geminiKey, messages, maxTokens, temperature) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
  const systemMsg = messages.find((m) => m.role === 'system')?.content;
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const body = { contents };
  if (systemMsg) {
    body.systemInstruction = { parts: [{ text: systemMsg }] };
  }
  if (typeof maxTokens === 'number' || typeof temperature === 'number') {
    body.generationConfig = {};
    if (typeof maxTokens === 'number') body.generationConfig.maxOutputTokens = maxTokens;
    if (typeof temperature === 'number') body.generationConfig.temperature = temperature;
  }

  const result = await postJsonIpv4(url, {}, body);
  if (result.status >= 200 && result.status < 300) {
    const text = result.data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return {
      status: 200,
      data: {
        choices: [{ message: { role: 'assistant', content: text } }],
        provider: 'gemini-fallback',
      },
    };
  }
  return result;
}

router.post('/chat', requireAuthenticatedSession, async (req, res) => {
  const apiKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!apiKey && !geminiKey) {
    return res.status(503).json({ error: 'AI service is not configured on the server' });
  }

  const { model, messages, max_tokens, temperature, response_format } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
    return res.status(400).json({ error: 'messages array (1 to 20 items) is required' });
  }

  const sanitizedMessages = [];
  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') {
      return res.status(400).json({ error: 'Invalid message object' });
    }
    const role = typeof msg.role === 'string' ? msg.role.trim() : '';
    const content = typeof msg.content === 'string' ? msg.content.trim() : '';
    if (!ALLOWED_ROLES.has(role) || !content || content.length > 2500) {
      return res.status(400).json({ error: 'Invalid message role or content length (max 2500 chars)' });
    }
    sanitizedMessages.push({ role, content });
  }

  const requestedModel = typeof model === 'string' && model.trim() ? model.trim() : groqDefaultModel;
  const safeModel = groqAllowedModels.includes(requestedModel) ? requestedModel : groqDefaultModel;

  const payload = {
    model: safeModel,
    messages: sanitizedMessages,
  };
  if (typeof max_tokens === 'number' && Number.isFinite(max_tokens)) {
    payload.max_tokens = Math.min(Math.max(Math.floor(max_tokens), 1), 1024);
  }
  if (typeof temperature === 'number' && Number.isFinite(temperature)) {
    payload.temperature = Math.min(Math.max(temperature, 0), 1.5);
  }
  if (response_format && typeof response_format === 'object') {
    payload.response_format = response_format;
  }

  try {
    if (apiKey) {
      const upstream = await callGroqWithRetry(apiKey, payload, 1);
      return res.status(upstream.status).json(upstream.data);
    }
    const geminiRes = await callGeminiFallback(geminiKey, sanitizedMessages, payload.max_tokens, payload.temperature);
    return res.status(geminiRes.status).json(geminiRes.data);
  } catch (error) {
    const errCode = error.code || error.cause?.code || 'UNKNOWN';
    console.error(`AI proxy error (${errCode}):`, error.message || error);

    if (geminiKey && apiKey) {
      try {
        const fallbackRes = await callGeminiFallback(geminiKey, sanitizedMessages, payload.max_tokens, payload.temperature);
        return res.status(fallbackRes.status).json(fallbackRes.data);
      } catch (fallbackErr) {
        console.error('AI Gemini fallback error:', fallbackErr.message || fallbackErr);
      }
    }

    const status = errCode === 'ETIMEDOUT' || errCode === 'UND_ERR_CONNECT_TIMEOUT' ? 504 : 502;
    return res.status(status).json({ error: 'Failed to reach AI service', code: errCode });
  }
});

module.exports = router;
