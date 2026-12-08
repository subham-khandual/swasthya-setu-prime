const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Ambulance = require('../models/Ambulance');
const AmbulanceBooking = require('../models/AmbulanceBooking');
const CallLog = require('../models/CallLog');
const crypto = require('crypto');
const { requireAuthenticatedSession } = require('../middleware/authMiddleware');

const ALLOWED_BOOKING_TRANSITIONS = {
  Pending: new Set(['Dispatched', 'Cancelled']),
  Dispatched: new Set(['Near You', 'Reached', 'Completed', 'Cancelled']),
  'Near You': new Set(['Reached', 'Completed', 'Cancelled']),
  Reached: new Set(['Completed', 'Cancelled']),
  Completed: new Set(),
  Cancelled: new Set(),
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

// @route   GET /api/ambulance/available
// @desc    Get all available ambulances
router.get('/available', async (req, res) => {
  try {
    const availableAmbulances = await Ambulance.find({ status: 'Available' });
    res.json(availableAmbulances);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/ambulance/book
// @desc    Book an ambulance and assign a driver
router.post('/book', requireAuthenticatedSession, async (req, res) => {
  const {
    userId,
    patientName,
    location,
    coordinates,
    hospital,
    urgency,
    ambulanceType,
    paymentMethod
  } = req.body;

  let assignedAmbulance = null;

  try {
    const query = { status: 'Available' };
    if (ambulanceType === 'Government') {
      query.type = 'Government';
    } else if (ambulanceType === 'Private' || ['BLS', 'ALS', 'Air'].includes(ambulanceType)) {
      if (['BLS', 'ALS', 'Air'].includes(ambulanceType)) {
        query.type = ambulanceType;
      } else {
        query.type = 'Private';
      }
    }

    // Atomically claim an available ambulance so concurrent bookings cannot double-assign.
    assignedAmbulance = await Ambulance.findOneAndUpdate(
      query,
      { $set: { status: 'En Route' } },
      { new: true }
    );

    if (!assignedAmbulance) {
      return res.status(404).json({ 
        msg: 'No available ambulances found for the requested type',
        query: query
      });
    }

    const trackingToken = crypto.randomBytes(16).toString('hex');
    const isValidUser = mongoose.Types.ObjectId.isValid(userId);

    const newBooking = new AmbulanceBooking({
      userId: isValidUser ? userId : undefined,
      patientName,
      ambulanceId: assignedAmbulance._id,
      location,
      coordinates,
      hospital,
      urgency,
      ambulanceType,
      paymentMethod,
      trackingToken,
      status: 'Dispatched',
      statusTimeline: [{ status: 'Dispatched' }]
    });

    const booking = await newBooking.save();

    return res.json({
      booking,
      driver: {
        name: assignedAmbulance.driverName,
        phone: assignedAmbulance.driverPhone,
        number: assignedAmbulance.number,
        location: assignedAmbulance.location
      }
    });

  } catch (err) {
    if (assignedAmbulance) {
      await Ambulance.findByIdAndUpdate(assignedAmbulance._id, {
        $set: { status: 'Available' }
      }).catch((rbErr) => console.error('Ambulance rollback error:', rbErr.message));
    }
    console.error(err);
    return res.status(500).send('Server Error');
  }
});

// @route   GET /api/ambulance/tracking/:token
// @desc    Get tracking details by token
router.get('/tracking/:token', async (req, res) => {
  try {
    const booking = await AmbulanceBooking.findOne({ trackingToken: req.params.token })
      .populate('ambulanceId');
    
    if (!booking) {
      return res.status(404).json({ msg: 'Tracking session not found' });
    }

    res.json(booking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/ambulance/call-log
// @desc    Log a call to a driver
router.post('/call-log', requireAuthenticatedSession, async (req, res) => {
  const { bookingId, userId, driverPhone } = req.body;
  try {
    const log = new CallLog({
      bookingId,
      userId,
      driverPhone
    });
    await log.save();
    res.json({ msg: 'Call logged successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PATCH /api/ambulance/booking/:id/status
// @desc    Update booking status (Admin/Simulation use)
router.patch('/booking/:id/status', requireStaffOrAdmin, async (req, res) => {
  const { status, lat, lng, eta } = req.body;
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid booking id' });
    }

    const booking = await AmbulanceBooking.findById(req.params.id);
    if (!booking) return res.status(404).json({ msg: 'Booking not found' });

    if (status) {
      const allowedNext = ALLOWED_BOOKING_TRANSITIONS[booking.status];
      if (!allowedNext || !allowedNext.has(status)) {
        return res.status(400).json({
          error: `Invalid booking status transition from ${booking.status} to ${status}`,
        });
      }

      booking.status = status;
      booking.statusTimeline.push({ status });
      
      // If completed or cancelled from an active state, free up the ambulance
      if (status === 'Completed' || status === 'Cancelled') {
        await Ambulance.findByIdAndUpdate(booking.ambulanceId, {
          $set: { status: 'Available' },
        });
      }
    }

    if (lat !== undefined && lng !== undefined) {
      booking.coordinates = { lat, lng };
    }
    if (eta) {
      booking.eta = eta;
    }

    await booking.save();
    return res.json(booking);
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

module.exports = router;
