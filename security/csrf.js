const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const createCsrfGuard = (trustedOrigins, { allowLocalhostInDev = false } = {}) => {
  const origins = new Set(trustedOrigins);

  return (req, res, next) => {
    if (!STATE_CHANGING_METHODS.has(req.method)) return next();

    const source = req.get('Origin') || req.get('Referer');
    if (!source) {
      const fetchSite = req.get('Sec-Fetch-Site');
      if (fetchSite === 'cross-site') {
        return res.status(403).json({ error: 'Cross-site request blocked' });
      }
      if (req.headers.cookie && fetchSite && !['same-origin', 'same-site'].includes(fetchSite)) {
        return res.status(403).json({ error: 'Cross-site cookie request blocked' });
      }
      return next(); // Native/non-browser clients without Origin/Referer headers.
    }

    let sourceOrigin;
    try {
      sourceOrigin = new URL(source).origin;
    } catch {
      return res.status(403).json({ error: 'Invalid request origin' });
    }

    if (!origins.has(sourceOrigin)) {
      if (allowLocalhostInDev && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(sourceOrigin)) {
        return next();
      }
      return res.status(403).json({ error: 'Request origin is not allowed' });
    }

    return next();
  };
};

module.exports = createCsrfGuard;
