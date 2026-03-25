const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct, addReview, getRelated
} = require('../controllers/productController');

router.get('/',                          getProducts);
router.get('/:id',                       getProduct);
router.get('/:id/related',               getRelated);
router.post('/:id/review', protect,      addReview);
router.post('/',  protect, adminOnly,    createProduct);
router.put('/:id', protect, adminOnly,   updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
