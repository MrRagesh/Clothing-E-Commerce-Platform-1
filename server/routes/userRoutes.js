const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');

// Get user profile
router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist', 'name price images');
  res.json({ success: true, user });
});

// Update address
router.put('/address', protect, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { address: req.body }, { new: true });
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

module.exports = router;
