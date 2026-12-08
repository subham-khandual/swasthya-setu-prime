const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const router = express.Router();
const WellnessBooking = require('../models/WellnessBooking');
const { requireAuthenticatedSession } = require('../middleware/authMiddleware');

const getSessionUserId = (req) =>
  String(
    req.session?.user?.userId ||
      req.session?.user?._id ||
      req.session?.doctor?._id ||
      ''
  ).trim();

// All wellness booking & AyurSetu medicine order routes require login
router.use(requireAuthenticatedSession);

// GET /api/wellness/my-records?recordType=therapy_booking|ayursetu_order
router.get('/my-records', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const query = { userId, status: { $ne: 'Cancelled' } };
    if (req.query.recordType === 'therapy_booking' || req.query.recordType === 'ayursetu_order') {
      query.recordType = req.query.recordType;
    }
    const records = await WellnessBooking.find(query).sort({ createdAt: -1 }).limit(50);
    return res.json(records);
  } catch (err) {
    console.error('Error loading wellness records:', err);
    return res.status(500).json({ error: 'Failed to load wellness records.' });
  }
});

// POST /api/wellness/bookings (Medical Spa / Physiotherapy scheduling)
router.post('/bookings', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    const { category, therapyTitle, specialistName, mode, date, timeSlot, notes } = req.body || {};

    if (!['medicalSpa', 'physiotherapy'].includes(category)) {
      return res.status(400).json({ error: 'Invalid therapy category.' });
    }
    if (!therapyTitle || !specialistName || !date || !timeSlot) {
      return res.status(400).json({ error: 'Therapy title, specialist, date, and time slot are required.' });
    }

    const bookingCode = `SS-${crypto.randomInt(100000, 999999)}`;
    const created = await WellnessBooking.create({
      bookingCode,
      userId,
      recordType: 'therapy_booking',
      category: String(category).trim(),
      title: String(therapyTitle).trim().slice(0, 140),
      specialistName: String(specialistName).trim().slice(0, 140),
      mode: String(mode || 'Clinic Visit').trim().slice(0, 80),
      date: String(date).trim().slice(0, 32),
      timeSlot: String(timeSlot).trim().slice(0, 32),
      notes: String(notes || '').trim().slice(0, 500),
      status: 'Confirmed',
    });

    return res.status(201).json(created);
  } catch (err) {
    console.error('Error creating wellness booking:', err);
    return res.status(500).json({ error: 'Failed to schedule session.' });
  }
});

// DELETE /api/wellness/bookings/:id (Cancel own booking)
router.delete('/bookings/:id', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id, userId }
      : { bookingCode: id, userId };

    const deleted = await WellnessBooking.findOneAndDelete(filter);
    if (!deleted) {
      return res.status(404).json({ error: 'Booking not found or access denied.' });
    }
    return res.json({ message: 'Booking cancelled', id });
  } catch (err) {
    console.error('Error cancelling wellness booking:', err);
    return res.status(500).json({ error: 'Failed to cancel booking.' });
  }
});

// POST /api/wellness/ayur-orders (AyurSetu Ayurvedic Medicine Order)
router.post('/ayur-orders', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    const { name, category, form, quantity, unitPrice } = req.body || {};

    const qty = Number(quantity);
    const price = Number(unitPrice);
    if (!name || !Number.isInteger(qty) || qty < 1 || qty > 50 || !Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: 'Valid medicine name, quantity (1-50), and price are required.' });
    }

    const bookingCode = `AYUR-${crypto.randomInt(100000, 999999)}`;
    const created = await WellnessBooking.create({
      bookingCode,
      userId,
      recordType: 'ayursetu_order',
      category: String(category || 'Ayurveda').trim().slice(0, 80),
      title: String(name).trim().slice(0, 140),
      form: String(form || '').trim().slice(0, 100),
      quantity: qty,
      unitPrice: price,
      totalAmount: qty * price,
      date: new Date().toLocaleDateString('en-IN'),
      status: 'Confirmed',
    });

    return res.status(201).json(created);
  } catch (err) {
    console.error('Error placing AyurSetu order:', err);
    return res.status(500).json({ error: 'Failed to place Ayurvedic medicine order.' });
  }
});

module.exports = router;
