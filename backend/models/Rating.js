const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  exchange: { type: mongoose.Schema.Types.ObjectId, ref: 'Exchange', required: true },
  rater: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rated: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true, min: 1, max: 5 },
  feedback: { type: String, default: '', maxlength: 500 },
  categories: {
    communication: { type: Number, min: 1, max: 5 },
    skillLevel: { type: Number, min: 1, max: 5 },
    reliability: { type: Number, min: 1, max: 5 }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rating', ratingSchema);
