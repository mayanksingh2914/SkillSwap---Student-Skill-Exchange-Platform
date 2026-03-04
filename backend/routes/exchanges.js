const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Exchange = require('../models/Exchange');
const User = require('../models/User');

// POST /api/exchanges - Send exchange request
router.post('/', auth, async (req, res) => {
  try {
    const { recipientId, skillOffered, skillWanted, message, scheduledDate } = req.body;
    
    if (recipientId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot exchange with yourself' });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) return res.status(404).json({ message: 'User not found' });

    // Check for existing pending exchange
    const existing = await Exchange.findOne({
      requester: req.user._id,
      recipient: recipientId,
      status: 'pending'
    });
    if (existing) return res.status(400).json({ message: 'You already have a pending request with this user' });

    const exchange = new Exchange({
      requester: req.user._id,
      recipient: recipientId,
      skillOffered,
      skillWanted,
      message,
      scheduledDate
    });
    await exchange.save();
    
    await exchange.populate(['requester', 'recipient'], 'name profilePhoto email');
    res.status(201).json(exchange);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/exchanges - Get all exchanges for current user
router.get('/', auth, async (req, res) => {
  try {
    const { status, type } = req.query;
    let query = {};

    if (type === 'sent') query.requester = req.user._id;
    else if (type === 'received') query.recipient = req.user._id;
    else query.$or = [{ requester: req.user._id }, { recipient: req.user._id }];

    if (status) query.status = status;

    const exchanges = await Exchange.find(query)
      .populate('requester', 'name profilePhoto email university')
      .populate('recipient', 'name profilePhoto email university')
      .sort({ createdAt: -1 });

    res.json(exchanges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/exchanges/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const exchange = await Exchange.findById(req.params.id)
      .populate('requester', 'name profilePhoto email university skillsOffered')
      .populate('recipient', 'name profilePhoto email university skillsOffered');
    if (!exchange) return res.status(404).json({ message: 'Exchange not found' });
    res.json(exchange);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/exchanges/:id/status - Accept/Reject/Complete/Cancel
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const exchange = await Exchange.findById(req.params.id);
    if (!exchange) return res.status(404).json({ message: 'Exchange not found' });

    const isRequester = exchange.requester.toString() === req.user._id.toString();
    const isRecipient = exchange.recipient.toString() === req.user._id.toString();

    // Validate permissions
    if ((status === 'accepted' || status === 'rejected') && !isRecipient) {
      return res.status(403).json({ message: 'Only the recipient can accept/reject' });
    }
    if (status === 'cancelled' && !isRequester) {
      return res.status(403).json({ message: 'Only the requester can cancel' });
    }
    if (status === 'completed' && !(isRequester || isRecipient)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    exchange.status = status;
    if (status === 'completed') {
      exchange.completedAt = new Date();
      // Increment completed exchanges count for both users
      await User.updateMany(
        { _id: { $in: [exchange.requester, exchange.recipient] } },
        { $inc: { completedExchanges: 1 } }
      );
    }
    await exchange.save();

    await exchange.populate(['requester', 'recipient'], 'name profilePhoto email');
    res.json(exchange);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
