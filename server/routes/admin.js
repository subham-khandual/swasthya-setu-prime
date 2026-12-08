const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const router = express.Router();
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const Doctor = require('../models/Doctor');
const AdminOtp = require('../models/AdminOtp');
const { isAdmin } = require('../middleware/authMiddleware');
const { sendAdminOtpEmail } = require('../utils/mailer');
const regenerateSession = require('../utils/regenerateSession');
const {
  asCleanString,
  isValidGmail,
  isStrongPassword,
  isValidName,
  isValidOtp,
} = require('../../security/validateInput');

const { getAdminEmail } = require('../config/appConfig');
const getAllowedAdminEmail = () => getAdminEmail();

/**
 * @route   GET /api/admin/setup-status
 * @desc    Check whether the single Admin account is already configured
 * @access  Public
 */
router.get('/setup-status', async (_req, res) => {
  try {
    const adminEmail = getAllowedAdminEmail();
    const existingAdmin = await User.findOne({ email: adminEmail, userType: 'admin' }).select('_id');
    return res.status(200).json({
      adminEmail,
      isConfigured: Boolean(existingAdmin),
    });
  } catch (error) {
    console.error('Error checking admin setup status:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * @route   POST /api/admin/request-otp
 * @desc    Send 6-digit OTP to the single authorized Admin email for setup or forgot-password
 * @access  Public (strictly restricted to ADMIN_EMAIL)
 */
router.post('/request-otp', async (req, res) => {
  try {
    const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
    const purpose = req.body?.purpose === 'forgot' ? 'forgot' : 'setup';
    const adminEmail = getAllowedAdminEmail();

    if (!normalizedEmail || normalizedEmail !== adminEmail) {
      return res.status(403).json({ error: `Admin access is restricted to ${adminEmail}` });
    }

    const existingAdmin = await User.findOne({ email: adminEmail, userType: 'admin' });
    if (purpose === 'setup' && existingAdmin) {
      return res.status(409).json({ error: 'Admin is already set up. Use Forgot Password OTP instead.' });
    }
    if (purpose === 'forgot' && !existingAdmin) {
      return res.status(404).json({ error: 'Admin is not set up yet. Complete First-Time Setup first.' });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await AdminOtp.deleteMany({ email: adminEmail, purpose });
    await AdminOtp.create({ email: adminEmail, purpose, otpHash, expiresAt });

    await sendAdminOtpEmail({ to: adminEmail, otp, purpose });

    return res.status(200).json({
      message: `OTP sent to ${adminEmail}`,
      expiresInSeconds: 600,
    });
  } catch (error) {
    console.error('Error sending admin OTP:', error);
    return res.status(500).json({ error: 'Failed to send OTP email' });
  }
});

/**
 * @route   POST /api/admin/verify-otp-set-password
 * @desc    Verify OTP and set/reset Admin password for the single Admin account
 * @access  Public (strictly restricted to ADMIN_EMAIL + valid OTP)
 */
router.post('/verify-otp-set-password', async (req, res) => {
  try {
    const cleanEmail = asCleanString(req.body?.email, 120);
    const otp = asCleanString(req.body?.otp, 6);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawName = asCleanString(req.body?.name, 60);
    const name = rawName && isValidName(rawName) ? rawName : 'Platform Admin';
    const purpose = req.body?.purpose === 'forgot' ? 'forgot' : 'setup';
    const adminEmail = getAllowedAdminEmail();
    const normalizedEmail = cleanEmail ? cleanEmail.toLowerCase() : '';

    if (!normalizedEmail || !isValidGmail(normalizedEmail) || normalizedEmail !== adminEmail) {
      return res.status(403).json({ error: `Admin access is restricted to ${adminEmail}` });
    }
    if (!otp || !isValidOtp(otp)) {
      return res.status(400).json({ error: 'Valid 6-digit OTP is required' });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        error: 'Password must be 8-128 chars with uppercase, lowercase, number, and special character (@$!%*?&)',
      });
    }

    const otpDoc = await AdminOtp.findOne({ email: adminEmail, purpose });
    if (!otpDoc || otpDoc.expiresAt < new Date()) {
      return res.status(400).json({ error: 'OTP expired or not found. Request a new OTP.' });
    }
    if (otpDoc.attempts >= 5) {
      await AdminOtp.deleteOne({ _id: otpDoc._id });
      return res.status(429).json({ error: 'Too many invalid OTP attempts. Request a new OTP.' });
    }

    const isValid = await bcrypt.compare(otp, otpDoc.otpHash);
    if (!isValid) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    if (purpose === 'setup') {
      const existing = await User.findOne({ email: adminEmail });
      if (existing) {
        existing.name = name;
        existing.password = hashedPassword;
        existing.userType = 'admin';
        await existing.save();
      } else {
        await User.create({
          name,
          email: adminEmail,
          password: hashedPassword,
          userType: 'admin',
        });
      }
    } else {
      const adminUser = await User.findOne({ email: adminEmail, userType: 'admin' });
      if (!adminUser) {
        return res.status(404).json({ error: 'Admin account not found' });
      }
      adminUser.password = hashedPassword;
      await adminUser.save();
    }

    await AdminOtp.deleteMany({ email: adminEmail, purpose });
    return res.status(200).json({
      message: purpose === 'setup' ? 'Admin setup complete. You can now log in.' : 'Admin password reset successful.',
    });
  } catch (error) {
    console.error('Error verifying admin OTP:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * @route   POST /api/admin/login
 * @desc    Authenticate the single authorized Admin account via backend session
 * @access  Public (strictly restricted to ADMIN_EMAIL)
 */
router.post('/login', async (req, res) => {
  try {
    const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const adminEmail = getAllowedAdminEmail();

    if (!normalizedEmail || normalizedEmail !== adminEmail) {
      return res.status(403).json({ error: `Admin login is restricted to ${adminEmail}` });
    }

    const adminUser = await User.findOne({ email: adminEmail, userType: 'admin' });
    if (!adminUser) {
      return res.status(404).json({ error: 'Admin is not set up yet. Complete First-Time Setup with OTP.' });
    }

    const isPasswordValid = await bcrypt.compare(password, adminUser.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await regenerateSession(req, 'user', {
      userId: adminUser._id,
      userEmail: adminUser.email,
      userType: 'admin',
      userName: adminUser.name,
    });

    return res.status(200).json({
      message: 'Admin login successful',
      user: {
        userId: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        userType: 'admin',
      },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * @route   GET /api/admin/stats
 * @desc    Get counts of registered users and doctors
 * @access  Private (Admin only)
 */
router.get('/stats', isAdmin, async (_req, res) => {
  try {
    const userCount = await User.countDocuments();
    const doctorCount = await Doctor.countDocuments();

    res.status(200).json({
      success: true,
      stats: {
        totalUsers: userCount,
        totalDoctors: doctorCount,
      },
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

/**
 * @route   GET /api/admin/users
 * @desc    Get all registered users
 * @access  Private (Admin only)
 */
router.get('/users', isAdmin, async (_req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * @route   GET /api/admin/doctors
 * @desc    Get all registered doctors
 * @access  Private (Admin only)
 */
router.get('/doctors', isAdmin, async (_req, res) => {
  try {
    const doctors = await Doctor.find();
    res.status(200).json(doctors);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * @route   GET /api/admin/audit-logs
 * @desc    Get latest EHR & security audit logs
 * @access  Private (Admin only)
 */
router.get('/audit-logs', isAdmin, async (_req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
