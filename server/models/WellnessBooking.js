const mongoose = require('mongoose');

const wellnessBookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    recordType: {
      type: String,
      enum: ['therapy_booking', 'ayursetu_order'],
      required: true,
      index: true,
    },
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    specialistName: { type: String, default: '', trim: true },
    mode: { type: String, default: '', trim: true },
    date: { type: String, default: '', trim: true },
    timeSlot: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true, maxlength: 500 },
    form: { type: String, default: '', trim: true },
    quantity: { type: Number, default: 1, min: 1, max: 50 },
    unitPrice: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['Confirmed', 'Cancelled'],
      default: 'Confirmed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WellnessBooking', wellnessBookingSchema);
