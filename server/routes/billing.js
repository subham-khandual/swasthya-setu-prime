const express = require("express");
const mongoose = require("mongoose");
const Bill = require("../models/Bill");
const { isAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

const ALLOWED_BILL_TRANSITIONS = {
  Pending: new Set(["Paid", "Failed", "Cancelled"]),
  Failed: new Set(["Pending", "Paid", "Cancelled"]),
  Paid: new Set(),
  Cancelled: new Set(),
};

const requireStaffOrAdmin = (req, res, next) => {
  if (
    (req.session?.user && req.session.user.userType === "admin") ||
    req.session?.doctor
  ) {
    return next();
  }
  return res.status(403).json({ error: "Access denied. Admin or doctor privileges required." });
};

const requireAuthenticated = (req, res, next) => {
  if (req.session?.user || req.session?.doctor) {
    return next();
  }
  return res.status(401).json({ error: "Authentication required" });
};

// Create a new bill
router.post("/", requireStaffOrAdmin, async (req, res) => {
  try {
    const { patientId, hospital, service, amount, currency, status, paymentMethod, transactionId, notes } = req.body;

    const numericAmount = Number(amount);
    if (
      !patientId ||
      !hospital ||
      !service ||
      amount === undefined ||
      amount === null ||
      !Number.isFinite(numericAmount) ||
      numericAmount < 0
    ) {
      return res.status(400).json({ error: "patientId, hospital, service and a valid non-negative amount are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ error: "Invalid patientId" });
    }

    const bill = new Bill({
      patientId,
      hospital: String(hospital),
      service: String(service),
      amount: numericAmount,
      currency: currency ? String(currency) : "INR",
      status: status || "Pending",
      paymentMethod: paymentMethod ? String(paymentMethod) : undefined,
      transactionId: transactionId ? String(transactionId) : undefined,
      notes: notes ? String(notes) : undefined,
    });

    await bill.save();
    return res.status(201).json(bill);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Get all bills for a patient
router.get("/patient/:patientId", requireAuthenticated, async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ error: "Invalid patientId" });
    }

    const bills = await Bill.find({ patientId }).sort({ date: -1 });
    return res.status(200).json(bills);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Get all bills (Admin)
router.get("/", isAdmin, async (_req, res) => {
  try {
    const bills = await Bill.find().sort({ date: -1 });
    return res.status(200).json(bills);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Update bill status / payment info
router.patch("/:id", requireStaffOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid bill id" });
    }

    const existingBill = await Bill.findById(id);
    if (!existingBill) {
      return res.status(404).json({ error: "Bill not found" });
    }

    const updates = {};
    if (req.body.status !== undefined) {
      const nextStatus = String(req.body.status);
      const allowedNext = ALLOWED_BILL_TRANSITIONS[existingBill.status];
      if (!allowedNext || !allowedNext.has(nextStatus)) {
        return res.status(400).json({
          error: `Invalid bill status transition from ${existingBill.status} to ${nextStatus}`,
        });
      }
      updates.status = nextStatus;
    }

    if (req.body.amount !== undefined) {
      const numericAmount = Number(req.body.amount);
      if (req.body.amount === null || !Number.isFinite(numericAmount) || numericAmount < 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }
      updates.amount = numericAmount;
    }

    if (req.body.paymentMethod !== undefined) updates.paymentMethod = String(req.body.paymentMethod);
    if (req.body.transactionId !== undefined) updates.transactionId = String(req.body.transactionId);
    if (req.body.notes !== undefined) updates.notes = String(req.body.notes);

    const bill = await Bill.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
    return res.status(200).json(bill);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
