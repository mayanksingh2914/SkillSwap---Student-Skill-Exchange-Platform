const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');

const getRoomId = (id1, id2) => [id1, id2].sort().join('_');

// GET /api/messages/:userId - Get conversation
router.get('/:userId', auth, async (req, res) => {
  try {
    const roomId = getRoomId(req.user._id.toString(), req.params.userId);
    const messages = await Message.find({ roomId })
      .populate('sender', 'name profilePhoto')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { roomId, receiver: req.user._id, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/messages - Send message (stored in DB)
router.post('/', auth, async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const roomId = getRoomId(req.user._id.toString(), receiverId);

    const message = new Message({
      roomId,
      sender: req.user._id,
      receiver: receiverId,
      content
    });
    await message.save();
    await message.populate('sender', 'name profilePhoto');
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/messages - Get all conversations
router.get('/', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    }).sort({ createdAt: -1 });

    // Group by conversation
    const conversations = {};
    messages.forEach(msg => {
      const otherId = msg.sender.toString() === req.user._id.toString()
        ? msg.receiver.toString() : msg.sender.toString();
      if (!conversations[otherId]) {
        conversations[otherId] = { lastMessage: msg, unread: 0 };
      }
      if (msg.receiver.toString() === req.user._id.toString() && !msg.read) {
        conversations[otherId].unread++;
      }
    });

    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
