const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const router = express.Router();
const Accident = require('../models/Accident');
const { requireAuthenticatedSession } = require('../middleware/authMiddleware');

const ALLOWED_ACCIDENT_TRANSITIONS = {
  Pending: new Set(['Assigning', 'Ambulance Enroute', 'Completed']),
  Assigning: new Set(['Ambulance Enroute', 'Near You', 'Completed']),
  'Ambulance Enroute': new Set(['Near You', 'Reached', 'Completed']),
  'Near You': new Set(['Reached', 'Completed']),
  Reached: new Set(['Completed']),
  Completed: new Set(),
};

const requireStaffOrAdmin = (req, res, next) => {
  if (
    (req.session?.user && req.session.user.userType === 'admin') ||
    req.session?.doctor
  ) {
    return next();
  }
  return res.status(403).json({ error: 'Access denied. Staff or admin privileges required.' });
};

router.post('/accidents', requireAuthenticatedSession, async (req, res) => {
  const { location, description, city, state, lat, lng } = req.body || {};
  try {
    const cleanCity = typeof city === 'string' ? city.trim().slice(0, 120) : '';
    const cleanState = typeof state === 'string' ? state.trim().slice(0, 120) : '';
    if (!cleanCity || !cleanState) {
      return res.status(400).json({ message: 'City and state are required' });
    }

    const parsedLat = lat !== undefined && lat !== null ? Number(lat) : undefined;
    const parsedLng = lng !== undefined && lng !== null ? Number(lng) : undefined;
    if (
      (parsedLat !== undefined && (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90)) ||
      (parsedLng !== undefined && (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180))
    ) {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }

    const trackingToken = crypto.randomBytes(16).toString('hex');
    const newAccident = new Accident({
      location: typeof location === 'string' ? location.trim().slice(0, 300) : '',
      description: typeof description === 'string' ? description.trim().slice(0, 1000) : '',
      city: cleanCity,
      state: cleanState,
      coordinates: { lat: parsedLat, lng: parsedLng },
      status: 'Pending',
      statusTimeline: [{ status: 'Pending' }],
      trackingToken,
    });
    await newAccident.save();
    return res.status(201).json(newAccident);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error saving accident' });
  }
});

router.get('/accidents', requireStaffOrAdmin, async (_req, res) => {
  try {
    const accidents = await Accident.find().sort({ time: -1 });
    return res.json({ accidents });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error fetching accidents' });
  }
});

// Public tracking route
router.get('/track/:token', async (req, res) => {
  try {
    const accident = await Accident.findOne({ trackingToken: req.params.token });
    if (!accident) {
      return res.status(404).json({ message: 'Tracking session not found' });
    }
    return res.json(accident);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching tracking data' });
  }
});

router.put('/accidents/:id', requireStaffOrAdmin, async (req, res) => {
  const { status, lat, lng, eta } = req.body;
  const { id } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid accident id' });
    }

    const accident = await Accident.findById(id);
    if (!accident) {
      return res.status(404).json({ error: 'Accident not found' });
    }

    if (status) {
      const allowedNext = ALLOWED_ACCIDENT_TRANSITIONS[accident.status];
      if (!allowedNext || !allowedNext.has(status)) {
        return res.status(400).json({
          error: `Invalid accident status transition from ${accident.status} to ${status}`,
        });
      }
      accident.status = status;
      accident.statusTimeline.push({ status, timestamp: new Date() });
    }

    if (lat !== undefined && lng !== undefined) {
      accident.coordinates = { lat, lng };
    }
    if (eta) {
      accident.eta = eta;
    }

    await accident.save();
    return res.status(200).json(accident);
  } catch (err) {
    console.error('Error updating accident:', err);
    return res.status(500).json({ error: 'Failed to update the accident' });
  }
});

module.exports = router;
