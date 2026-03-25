const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getStats, getUsers, toggleUser, seedProducts } = require('../controllers/adminController');

router.use(protect, adminOnly); // All admin routes protected
router.get('/stats',            getStats);
router.get('/users',            getUsers);
router.put('/users/:id/toggle', toggleUser);
router.post('/seed',            seedProducts);

module.exports = router;
