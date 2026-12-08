const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Notification = require('../models/Notification');
const { isAdmin } = require('../middleware/authMiddleware');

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

// @route   GET api/notifications/:userId
// @desc    Get all notifications for a user
router.get('/:userId', requireAuthenticated, async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }
    if (!req.isAdminActor && req.actorId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const notifications = await Notification.find({ recipient: userId }).sort({ createdAt: -1 });
    return res.json(notifications);
  } catch (err) {
    console.error("Error in GET /api/notifications/:userId:", err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   PUT api/notifications/:id/read
// @desc    Mark a notification as read
router.put('/:id/read', requireAuthenticated, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid notification id' });
    }

    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ msg: 'Notification not found' });
    }
    if (!req.isAdminActor && String(notification.recipient) !== req.actorId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    notification.isRead = true;
    await notification.save();
    return res.json(notification);
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   PUT api/notifications/user/:userId/read-all
// @desc    Mark all notifications as read for a user
router.put('/user/:userId/read-all', requireAuthenticated, async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }
    if (!req.isAdminActor && req.actorId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await Notification.updateMany(
      { recipient: userId, isRead: false },
      { $set: { isRead: true } }
    );
    return res.json({ msg: 'All notifications marked as read' });
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   DELETE api/notifications/:id
// @desc    Delete a notification
router.delete('/:id', requireAuthenticated, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid notification id' });
    }

    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ msg: 'Notification not found' });
    }
    if (!req.isAdminActor && String(notification.recipient) !== req.actorId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await Notification.findByIdAndDelete(req.params.id);
    return res.json({ msg: 'Notification removed' });
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   POST api/notifications
// @desc    Create a notification (Admin only)
router.post('/', isAdmin, async (req, res) => {
  const { recipient, recipientModel, type, title, message, data } = req.body;
  try {
    const newNotification = new Notification({
      recipient,
      recipientModel,
      type,
      title,
      message,
      data,
    });
    const notification = await newNotification.save();
    return res.status(201).json(notification);
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

module.exports = router;
