const express = require('express');
const router = express.Router();
const BloodTest = require('../models/BloodTest');

const getActorId = (req) => {
  if (req.session?.user?.userId) return String(req.session.user.userId);
  if (req.session?.doctor?.id) return String(req.session.doctor.id);
  return null;
};

const requireAuthenticated = (req, res, next) => {
  const actorId = getActorId(req);
  if (!actorId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.actorId = actorId;
  req.isAdminActor = req.session?.user?.userType === 'admin';
  return next();
};

// Book a blood test
router.post('/book', requireAuthenticated, async (req, res) => {
  try {
    const { patientName, email, tests, reportReadyAt, location, labName } = req.body;
    const readyDate = new Date(reportReadyAt);

    if (!patientName || !email || !Array.isArray(tests) || tests.length === 0 || Number.isNaN(readyDate.getTime())) {
      return res.status(400).json({ message: 'Valid patientName, email, tests, and reportReadyAt are required' });
    }

    const newTest = new BloodTest({
      userId: req.actorId,
      patientName: String(patientName).trim(),
      email: String(email).trim().toLowerCase(),
      tests,
      reportReadyAt: readyDate,
      location,
      labName,
      status: 'Pending',
    });

    await newTest.save();
    return res.status(201).json({ message: 'Blood test booked successfully', test: newTest });
  } catch (error) {
    console.error('Error booking blood test:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get tests for a user
router.get('/my-tests/:userId', requireAuthenticated, async (req, res) => {
  try {
    if (!req.isAdminActor && req.actorId !== req.params.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const tests = await BloodTest.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    return res.json(tests);
  } catch (error) {
    console.error('Error fetching tests:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
