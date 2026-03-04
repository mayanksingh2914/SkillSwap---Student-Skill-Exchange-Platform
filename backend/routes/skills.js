const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// GET /api/skills/categories - Get skill categories
router.get('/categories', auth, async (req, res) => {
  const categories = [
    'Programming', 'Design', 'Music', 'Languages', 'Mathematics',
    'Science', 'Writing', 'Business', 'Arts & Crafts', 'Sports',
    'Cooking', 'Photography', 'Video Editing', 'Public Speaking', 'General'
  ];
  res.json(categories);
});

// GET /api/skills/popular - Get popular skills
router.get('/popular', auth, async (req, res) => {
  try {
    const users = await User.find({}, 'skillsOffered');
    const skillCount = {};
    users.forEach(user => {
      user.skillsOffered.forEach(skill => {
        skillCount[skill.name] = (skillCount[skill.name] || 0) + 1;
      });
    });
    const popular = Object.entries(skillCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([name, count]) => ({ name, count }));
    res.json(popular);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
