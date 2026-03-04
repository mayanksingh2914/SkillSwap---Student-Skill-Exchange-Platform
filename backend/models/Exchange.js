const mongoose = require('mongoose');

const exchangeSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillOffered: {
    name: { type: String, required: true },
    description: { type: String, default: '' }
  },
  skillWanted: {
    name: { type: String, required: true },
    description: { type: String, default: '' }
  },
  message: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
    default: 'pending'
  },
  scheduledDate: { type: Date },
  completedAt: { type: Date },
  requesterRated: { type: Boolean, default: false },
  recipientRated: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

exchangeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Exchange', exchangeSchema);
