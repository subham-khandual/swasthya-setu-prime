/**
 * Global request sanitizer against NoSQL Injection, Prototype Pollution,
 * XSS script payloads, and HTTP Parameter Pollution (HPP).
 */

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeString(str) {
  return str
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/\s*script\s*>/gi, '')
    .replace(/<\s*\/?\s*script[^>]*>/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/on\w+\s*=\s*(['"]).*?\1/gi, '');
}

function sanitizeValue(value, depth = 0) {
  if (depth > 12) return undefined;

  if (typeof value === 'string') {
    return sanitizeString(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }

  if (value && typeof value === 'object') {
    const clean = {};
    for (const key of Object.keys(value)) {
      if (BLOCKED_KEYS.has(key)) continue;
      if (key.startsWith('$') || key.includes('.')) continue;
      clean[key] = sanitizeValue(value[key], depth + 1);
    }
    return clean;
  }

  return value;
}

function normalizeQueryParams(query) {
  if (!query || typeof query !== 'object') return {};
  const clean = {};
  for (const key of Object.keys(query)) {
    if (BLOCKED_KEYS.has(key) || key.startsWith('$') || key.includes('.')) continue;
    const val = query[key];
    // HPP guard: take last scalar string if duplicate query params were supplied
    const scalar = Array.isArray(val) ? val[val.length - 1] : val;
    clean[key] = typeof scalar === 'string' ? sanitizeString(scalar) : scalar;
  }
  return clean;
}

function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = normalizeQueryParams(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
}

module.exports = {
  sanitizeRequest,
  sanitizeValue,
  sanitizeString,
  normalizeQueryParams,
};
