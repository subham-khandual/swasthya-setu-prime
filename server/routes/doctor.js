const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { isAdmin } = require('../middleware/authMiddleware');
const regenerateSession = require('../utils/regenerateSession');
const {
  asCleanString,
  isValidGmail,
  isStrongPassword,
  isValidIndianPhone,
  isValidName,
} = require('../../security/validateInput');

router.post("/doctor-registration", async (req, res) => {
  try {
    const { name, email, password, specialization, contact, experience, currentHospital, address } = req.body;


    if (!name || !email || !password || !specialization || !contact || !experience || !currentHospital || !address) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const cleanName = asCleanString(name, 60);
    const cleanEmail = asCleanString(email, 120);
    if (!cleanName || !isValidName(cleanName)) {
      return res.status(400).json({ message: "Doctor name must be 2 to 60 letters and spaces only" });
    }
    if (!cleanEmail || !isValidGmail(cleanEmail)) {
      return res.status(400).json({ message: "Valid @gmail.com email is required" });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: "Password must be 8-128 chars with uppercase, lowercase, number, and special character (@$!%*?&)",
      });
    }
    if (!isValidIndianPhone(contact)) {
      return res.status(400).json({ message: "Phone number must be 10 digits starting with 6, 7, 8, or 9" });
    }

    const normalizedEmail = cleanEmail.toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: "This email is already used by a User account. Doctors must register with a different email.",
      });
    }
    if (await Doctor.findOne({ email: normalizedEmail })) {
      return res.status(400).json({ message: "Registration failed. Please check your details or sign in." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newDoctor = new Doctor({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      specialization,
      contact,
      experience,
      currenthospital: currentHospital,
      address,
    });

    await newDoctor.save();
    res.status(201).json({ message: "Doctor registered successfully" });
  } catch (err) {
    console.error("Server Error:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/doctor-login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const cleanEmail = asCleanString(email, 120);
    if (!cleanEmail || !isValidGmail(cleanEmail) || typeof password !== 'string' || !password || password.length > 128) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const normalizedEmail = cleanEmail.toLowerCase();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(403).json({
        error: "This email is already registered as a User account and cannot log in as a Doctor.",
      });
    }

    const doctor = await Doctor.findOne({ email: normalizedEmail });
    if (!doctor) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, doctor.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    await regenerateSession(req, 'doctor', {
      id: doctor._id,
      name: doctor.name,
      email: doctor.email,
      specialization: doctor.specialization,
    });

    res.status(200).json({ message: "Login successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/doctors", async (req, res) => {
  try {
    const doctors = await Doctor.find({}, {
      name: 1,
      specialization: 1,
      experience: 1,
      currenthospital: 1,
      address: 1,
      contact: 1,
      email: 1,
      _id: 1
    });
    res.status(200).json(doctors);
  } catch (err) {
    console.error("Server Error:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/doctor-profile", async (req, res) => {
  try {
    if (!req.session.doctor) {
      return res.status(401).json({ error: "Not authorized" });
    }

    const doctor = await Doctor.findById(req.session.doctor.id);
    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }

    res.status(200).json({
      name: doctor.name,
      email: doctor.email,
      specialization: doctor.specialization,
      contact: doctor.contact,
      experience: doctor.experience,
      currentHospital: doctor.currenthospital,
      address: doctor.address,
    });
  } catch (err) {
    console.error("Server Error:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
