const mongoose = require('mongoose');
const AuditLog = require('../models/AuditLog');

/**
 * Safely writes a security/EHR audit record without blocking or crashing the caller.
 */
async function logAuditEvent(req, { action, resourceType, resourceId = '', status = 'success' }) {
  try {
    if (mongoose.connection.readyState !== 1) return;

    let actorId = 'anonymous';
    let actorRole = 'system';
    if (req.session?.user) {
      actorId = String(req.session.user._id || req.session.user.id || 'user');
      actorRole = req.session.user.userType === 'admin' ? 'admin' : 'user';
    } else if (req.session?.doctor) {
      actorId = String(req.session.doctor._id || req.session.doctor.id || 'doctor');
      actorRole = 'doctor';
    }

    await AuditLog.create({
      actorId,
      actorRole,
      action,
      resourceType,
      resourceId: String(resourceId || ''),
      ip: String(req.ip || req.headers?.['x-forwarded-for'] || '').slice(0, 100),
      userAgent: String(req.headers?.['user-agent'] || '').slice(0, 250),
      status,
    });
  } catch (err) {
    console.error('Audit log error:', err.message || err);
  }
}

module.exports = { logAuditEvent };
