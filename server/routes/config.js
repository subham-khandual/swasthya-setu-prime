const express = require('express');
const { getPublicConfig } = require('../config/appConfig');

const router = express.Router();

router.get('/public', (_req, res) => {
  return res.json(getPublicConfig());
});

module.exports = router;
