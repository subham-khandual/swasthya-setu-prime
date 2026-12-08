const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
let stripe = null;

if (stripeSecretKey) {
  stripe = require('stripe')(stripeSecretKey);
} else {
  console.warn("WARNING: STRIPE_SECRET_KEY is not defined. Stripe functionality will be disabled.");
}

const Order = require('../models/Order');
const Medicine = require('../models/Medicine');
const { isAdmin } = require('../middleware/authMiddleware');

const ALLOWED_ORDER_TRANSITIONS = {
  Pending: new Set(['Processing', 'Paid', 'Cancelled']),
  Paid: new Set(['Processing', 'Shipped', 'Cancelled']),
  Processing: new Set(['Shipped', 'Cancelled']),
  Shipped: new Set(['Delivered']),
  Delivered: new Set(),
  Cancelled: new Set(),
};

const getSessionActor = (req) => {
  if (req.session?.user?.userId) {
    return {
      userId: String(req.session.user.userId),
      userModel: req.session.user.userType === 'admin' ? 'Admin' : 'patient',
      isAdmin: req.session.user.userType === 'admin',
    };
  }
  if (req.session?.doctor?.id) {
    return {
      userId: String(req.session.doctor.id),
      userModel: 'doctor',
      isAdmin: false,
    };
  }
  return null;
};

const requireAuthenticated = (req, res, next) => {
  const actor = getSessionActor(req);
  if (!actor) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.actor = actor;
  return next();
};

const resolveOrderItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: { status: 400, msg: 'Order must contain at least one item' } };
  }

  let totalAmount = 0;
  const orderItems = [];

  for (const item of items) {
    const medId = String(item?.medicineId || item?.medicine || '').trim();
    const quantity = Number(item?.quantity);

    if (!medId || !Number.isInteger(quantity) || quantity < 1) {
      return { error: { status: 400, msg: 'Each item requires a valid medicine ID and positive integer quantity' } };
    }

    const medicine = await Medicine.findById(medId);
    if (!medicine) {
      if (medId.startsWith('med_')) {
        orderItems.push({
          medicine: medId,
          name: `Mock Medicine ${medId}`,
          quantity,
          price: 100,
        });
        totalAmount += 100 * quantity;
        continue;
      }
      return { error: { status: 404, msg: `Medicine with ID ${medId} not found` } };
    }

    totalAmount += medicine.price * quantity;
    orderItems.push({
      medicine: String(medicine._id),
      name: medicine.name,
      quantity,
      price: medicine.price,
    });
  }

  return { orderItems, totalAmount };
};

const rollbackStock = async (deducted) => {
  for (const entry of deducted) {
    await Medicine.findByIdAndUpdate(entry.medicine, {
      $inc: { stock: entry.quantity },
    });
  }
};

// @route   POST /api/orders/create-payment-intent
// @desc    Create a payment intent for checkout
// @access  Private (Authenticated user or doctor)
router.post('/create-payment-intent', requireAuthenticated, async (req, res) => {
  try {
    const resolved = await resolveOrderItems(req.body?.items);
    if (resolved.error) {
      return res.status(resolved.error.status).json({ msg: resolved.error.msg });
    }

    const { orderItems, totalAmount } = resolved;
    const amountInCents = Math.round(totalAmount * 100);

    if (!stripe) {
      console.error("Stripe is not initialized. Cannot create payment intent.");
      return res.status(500).json({ error: "Payment service is currently unavailable. Please contact support." });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'inr',
      payment_method_types: ['card'],
      metadata: {
        userId: req.actor.userId,
        userModel: req.actor.userModel,
      },
    });

    return res.json({
      clientSecret: paymentIntent.client_secret,
      totalAmount,
      orderItems,
    });
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   POST /api/orders
// @desc    Create an order after verified payment intent or pending COD
// @access  Private (Authenticated user or doctor)
router.post('/', requireAuthenticated, async (req, res) => {
  const { items, paymentIntentId, shippingAddress } = req.body;
  const deductedStock = [];

  try {
    const resolved = await resolveOrderItems(items);
    if (resolved.error) {
      return res.status(resolved.error.status).json({ msg: resolved.error.msg });
    }

    const { orderItems, totalAmount } = resolved;
    const expectedAmountInCents = Math.round(totalAmount * 100);
    let orderStatus = 'Pending';
    let verifiedIntentId;

    if (paymentIntentId) {
      const cleanIntentId = String(paymentIntentId).trim();
      const existingOrder = await Order.findOne({ paymentIntentId: cleanIntentId });
      if (existingOrder) {
        return res.status(409).json({ error: 'PaymentIntent has already been used for an order' });
      }

      if (!stripe) {
        return res.status(500).json({ error: 'Payment service is currently unavailable' });
      }

      const intent = await stripe.paymentIntents.retrieve(cleanIntentId);
      if (
        !intent ||
        intent.status !== 'succeeded' ||
        intent.currency !== 'inr' ||
        intent.amount !== expectedAmountInCents
      ) {
        return res.status(400).json({ error: 'Payment verification failed or amount mismatch' });
      }

      orderStatus = 'Paid';
      verifiedIntentId = cleanIntentId;
    }

    // Atomically decrement stock before saving order; roll back on any failure.
    for (const item of orderItems) {
      if (item.medicine && !item.medicine.startsWith('med_')) {
        const updatedMed = await Medicine.findOneAndUpdate(
          { _id: item.medicine, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );
        if (!updatedMed) {
          await rollbackStock(deductedStock);
          return res.status(400).json({ error: `Insufficient stock for ${item.name}` });
        }
        deductedStock.push({ medicine: item.medicine, quantity: item.quantity });
      }
    }

    const sanitizedAddress = shippingAddress && typeof shippingAddress === 'object'
      ? {
          street: shippingAddress.street ? String(shippingAddress.street) : undefined,
          city: shippingAddress.city ? String(shippingAddress.city) : undefined,
          state: shippingAddress.state ? String(shippingAddress.state) : undefined,
          postalCode: shippingAddress.postalCode ? String(shippingAddress.postalCode) : undefined,
          country: shippingAddress.country ? String(shippingAddress.country) : undefined,
        }
      : undefined;

    const newOrder = new Order({
      userId: req.actor.userId,
      userModel: req.actor.userModel,
      items: orderItems,
      totalAmount,
      status: orderStatus,
      paymentIntentId: verifiedIntentId,
      shippingAddress: sanitizedAddress,
    });

    const order = await newOrder.save();
    return res.status(201).json(order);
  } catch (err) {
    if (deductedStock.length > 0) {
      await rollbackStock(deductedStock).catch((rbErr) => {
        console.error('Stock rollback error:', rbErr.message);
      });
    }
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   GET /api/orders
// @desc    Get all orders (admin view)
// @access  Private (Admin only)
router.get('/', isAdmin, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   GET /api/orders/user/:userId
// @desc    Get orders by a specific user
// @access  Private (Owner or Admin)
router.get('/user/:userId', requireAuthenticated, async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Invalid userId' });
    }
    if (!req.actor.isAdmin && req.actor.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (Admin only)
router.put('/:id/status', isAdmin, async (req, res) => {
  const { status } = req.body;
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid order id' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ msg: 'Order not found' });

    const allowedNext = ALLOWED_ORDER_TRANSITIONS[order.status];
    if (!allowedNext || !allowedNext.has(status)) {
      return res.status(400).json({
        error: `Invalid order status transition from ${order.status} to ${status}`,
      });
    }

    order.status = status;
    await order.save();

    if (status === 'Cancelled' && Array.isArray(order.items)) {
      await rollbackStock(
        order.items
          .filter((item) => item.medicine && !String(item.medicine).startsWith('med_'))
          .map((item) => ({ medicine: item.medicine, quantity: item.quantity }))
      );
    }

    return res.json(order);
  } catch (err) {
    console.error(err.message);
    return res.status(500).send('Server Error');
  }
});

const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return res.status(503).json({ error: 'Stripe webhook is not configured on the server' });
  }
  if (!sig) {
    return res.status(400).json({ error: 'Missing stripe-signature header' });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err.message);
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }

  try {
    const intent = event.data?.object;
    if (event.type === 'payment_intent.succeeded' && intent?.id) {
      await Order.findOneAndUpdate(
        { paymentIntentId: intent.id, status: 'Pending' },
        { $set: { status: 'Paid' } }
      );
    } else if (event.type === 'payment_intent.payment_failed' && intent?.id) {
      await Order.findOneAndUpdate(
        { paymentIntentId: intent.id, status: 'Pending' },
        { $set: { status: 'Cancelled' } }
      );
    }
    return res.json({ received: true });
  } catch (err) {
    console.error('Stripe webhook processing error:', err.message);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
};

router.handleStripeWebhook = handleStripeWebhook;
module.exports = router;
