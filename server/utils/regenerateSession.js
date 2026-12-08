const regenerateSession = (req, key, value) => new Promise((resolve, reject) => {
  req.session.regenerate((regenerateError) => {
    if (regenerateError) return reject(regenerateError);

    req.session[key] = value;
    req.session.save((saveError) => {
      if (saveError) return reject(saveError);
      return resolve();
    });
  });
});

module.exports = regenerateSession;
