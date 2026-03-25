const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    { type: String, required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true }
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  discountPrice: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['men', 'women', 'kids', 'accessories', 'footwear']
  },
  subcategory: {
    type: String,
    default: ''
  },
  brand: {
    type: String,
    default: 'ThreadCraft'
  },
  images: [{ url: String, public_id: String }],
  sizes: [{
    size:  { type: String, enum: ['XS','S','M','L','XL','XXL','XXXL'] },
    stock: { type: Number, default: 0 }
  }],
  colors: [String],
  material: String,
  tags: [String],
  isFeatured:  { type: Boolean, default: false },
  isTrending:  { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  reviews:     [reviewSchema],
  numReviews:  { type: Number, default: 0 },
  avgRating:   { type: Number, default: 0 },
  totalStock:  { type: Number, default: 0 },
  sold:        { type: Number, default: 0 }
}, { timestamps: true });

// ── Auto-calculate totalStock & slug before save ───────────────────────────────
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  if (this.isModified('sizes')) {
    this.totalStock = this.sizes.reduce((acc, s) => acc + s.stock, 0);
  }
  next();
});

// ── Recalculate avgRating after review changes ────────────────────────────────
productSchema.methods.calculateRatings = function () {
  if (this.reviews.length === 0) { this.avgRating = 0; this.numReviews = 0; return; }
  const total = this.reviews.reduce((acc, r) => acc + r.rating, 0);
  this.avgRating = (total / this.reviews.length).toFixed(1);
  this.numReviews = this.reviews.length;
};

module.exports = mongoose.model('Product', productSchema);
