const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const regenerateSession = require('../utils/regenerateSession');
const { getAdminEmail } = require('../config/appConfig');
const {
  asCleanString,
  isValidGmail,
  isStrongPassword,
  isValidName,
} = require('../../security/validateInput');

router.post("/userAuth", async (req, res) => {
  const { name, email, password, userType } = req.body;
  try {
    if (!['donor', 'recipient', 'other'].includes(userType)) {
      return res.status(400).json({ error: 'Invalid user role' });
    }

    const cleanName = asCleanString(name, 60);
    const cleanEmail = asCleanString(email, 120);
    if (!cleanName || !isValidName(cleanName)) {
      return res.status(400).json({ error: 'Name must be 2 to 60 letters and spaces only' });
    }
    if (!cleanEmail || !isValidGmail(cleanEmail)) {
      return res.status(400).json({ error: 'Valid @gmail.com email is required' });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        error: 'Password must be 8-128 chars with uppercase, lowercase, number, and special character (@$!%*?&)',
      });
    }
    const normalizedEmail = cleanEmail.toLowerCase();

    if (await Doctor.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ error: "This email is already registered as a Doctor account." });
    }
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(400).json({ error: "Registration failed. Please check your details or sign in." });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      userType,
    });
    await newUser.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const cleanEmail = asCleanString(email, 120);
    if (!cleanEmail || !isValidGmail(cleanEmail) || typeof password !== 'string' || !password || password.length > 128) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const normalizedEmail = cleanEmail.toLowerCase();

    if (await Doctor.findOne({ email: normalizedEmail })) {
      return res.status(403).json({ error: "This email is registered as a Doctor account. Please use Doctor Login." });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const adminEmail = getAdminEmail();
    if (user.userType === 'admin' && user.email !== adminEmail) {
      return res.status(403).json({ error: `Admin access is restricted to ${adminEmail}` });
    }
    await regenerateSession(req, 'user', {
      userId: user._id,
      userEmail: user.email,
      userType: user.userType,
      userName: user.name,
    });
    res.status(200).json({ message: "Login successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/google-sync", async (req, res) => {
  const { idToken } = req.body;
  try {
    if (!idToken) {
      return res.status(400).json({ error: "ID Token is required for synchronization" });
    }

    const axios = require("axios");
    const firebaseApiKey = process.env.FIREBASE_API_KEY;
    if (!firebaseApiKey) {
      return res.status(500).json({ error: "Authentication service is not configured" });
    }

    // Verify token with Firebase Auth REST API
    const verifyResponse = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
      { idToken }
    );

    const firebaseUser = verifyResponse.data?.users?.[0];
    if (!firebaseUser) {
      return res.status(401).json({ error: "Invalid Firebase ID Token" });
    }

    const email = String(firebaseUser.email || '').trim().toLowerCase();
    const name = firebaseUser.displayName || email.split("@")[0];

    if (await Doctor.findOne({ email })) {
      return res.status(403).json({ error: "This email is registered as a Doctor account and cannot be used for User login." });
    }

    let user = await User.findOne({ email });
    let isNewUser = false;

    if (!user) {
      // Auto-register the user if they don't exist
      const placeholderPassword = await bcrypt.hash(Math.random().toString(36).slice(-10), 10);
      user = new User({
        name: name,
        email,
        password: placeholderPassword,
        userType: "donor", // Default userType
      });
      await user.save();
      isNewUser = true;
      console.log("Auto-registered new Google user:", email);
    } else if (!user.userType) {
      // Ensure existing users have a role
      user.userType = "donor";
      await user.save();
    }

    await regenerateSession(req, 'user', {
      userId: user._id,
      userEmail: user.email,
      userType: user.userType,
      userName: user.name,
    });
    res.status(200).json({ success: true, message: "Session synchronized", isNewUser });
  } catch (err) {
    console.error("Firebase ID Token verification error:", err.response?.data || err.message);
    res.status(401).json({ error: "Authentication failed: Invalid token" });
  }
});

router.post("/update-role", async (req, res) => {
  const { userType } = req.body;
  try {
    if (!['donor', 'recipient', 'other'].includes(userType)) {
      return res.status(400).json({ error: 'Invalid user role' });
    }

    if (!req.session.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const user = await User.findByIdAndUpdate(
      req.session.user.userId,
      { userType },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update and persist session before responding
    req.session.user.userType = user.userType;
    await new Promise((resolve, reject) => {
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });

    res.status(200).json({ success: true, userType: user.userType });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/logout", (req, res) => {
  const cookieName = process.env.NODE_ENV === 'production' ? '__Host-swasthya.sid' : 'swasthya.sid';
  if (!req.session) {
    res.clearCookie(cookieName, { path: '/' });
    return res.status(200).json({ message: "Logged out" });
  }
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to log out" });
    }
    res.clearCookie(cookieName, { path: '/' });
    return res.status(200).json({ message: "Logged out" });
  });
});

router.get("/user", async (req, res) => {
  try {
    if (!req.session.user)
      return res.status(200).json({ authenticated: false, error: "User not authenticated" });
    const user = await User.findById(req.session.user.userId).select(
      "-password"
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.status(200).json({
      userName: user.name,
      userId: user._id,
      userEmail: user.email,
      userType: user.userType,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
