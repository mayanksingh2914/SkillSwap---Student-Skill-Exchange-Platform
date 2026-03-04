const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Rating = require('../models/Rating');

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/users - Get all users (marketplace)
router.get('/', auth, async (req, res) => {
  try {
    const { search, category, skill, page = 1, limit = 12 } = req.query;
    let query = { _id: { $ne: req.user._id } };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { university: { $regex: search, $options: 'i' } },
        { 'skillsOffered.name': { $regex: search, $options: 'i' } }
      ];
    }
    if (skill) {
      query['skillsOffered.name'] = { $regex: skill, $options: 'i' };
    }
    if (category) {
      query['skillsOffered.category'] = category;
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ averageRating: -1, completedExchanges: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ users, total, pages: Math.ceil(total / limit), page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/me - Get current user profile
router.get('/me', auth, async (req, res) => {
  res.json(req.user);
});

// GET /api/users/:id - Get user by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const ratings = await Rating.find({ rated: req.params.id })
      .populate('rater', 'name profilePhoto')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ user, ratings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/me - Update profile
router.put('/me', auth, async (req, res) => {
  try {
    const { name, bio, university, year, skillsOffered, skillsWanted } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (university !== undefined) updates.university = university;
    if (year !== undefined) updates.year = year;
    if (skillsOffered) updates.skillsOffered = skillsOffered;
    if (skillsWanted) updates.skillsWanted = skillsWanted;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users/upload-photo - Upload profile photo
router.post('/upload-photo', auth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    
    // In production, upload to Cloudinary. For now, use local path.
    const photoUrl = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(req.user._id, { profilePhoto: photoUrl }, { new: true }).select('-password');
    res.json({ photoUrl, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;