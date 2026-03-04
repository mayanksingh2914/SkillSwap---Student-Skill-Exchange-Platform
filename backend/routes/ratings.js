const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Rating = require('../models/Rating');
const Exchange = require('../models/Exchange');
const User = require('../models/User');

// POST /api/ratings - Submit rating
router.post('/', auth, async (req, res) => {
  try {
    const { exchangeId, score, feedback, categories } = req.body;

    const exchange = await Exchange.findById(exchangeId);
    if (!exchange) return res.status(404).json({ message: 'Exchange not found' });
    if (exchange.status !== 'completed') return res.status(400).json({ message: 'Exchange not completed yet' });

    const isRequester = exchange.requester.toString() === req.user._id.toString();
    const isRecipient = exchange.recipient.toString() === req.user._id.toString();
    if (!isRequester && !isRecipient) return res.status(403).json({ message: 'Unauthorized' });

    // Check if already rated
    if (isRequester && exchange.requesterRated) return res.status(400).json({ message: 'Already rated' });
    if (isRecipient && exchange.recipientRated) return res.status(400).json({ message: 'Already rated' });

    const ratedUserId = isRequester ? exchange.recipient : exchange.requester;

    const rating = new Rating({
      exchange: exchangeId,
      rater: req.user._id,
      rated: ratedUserId,
      score,
      feedback,
      categories
    });
    await rating.save();

    // Update exchange rating flags
    if (isRequester) exchange.requesterRated = true;
    else exchange.recipientRated = true;
    await exchange.save();

    // Update user average rating
    const allRatings = await Rating.find({ rated: ratedUserId });
    const avg = allRatings.reduce((sum, r) => sum + r.score, 0) / allRatings.length;
    await User.findByIdAndUpdate(ratedUserId, {
      averageRating: Math.round(avg * 10) / 10,
      totalRatings: allRatings.length
    });

    res.status(201).json(rating);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ratings/:userId
router.get('/:userId', auth, async (req, res) => {
  try {
    const ratings = await Rating.find({ rated: req.params.userId })
      .populate('rater', 'name profilePhoto')
      .sort({ createdAt: -1 });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
