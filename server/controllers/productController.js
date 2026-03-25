const Product = require('../models/Product');

// @desc   Get all products with filters, sort, pagination
// @route  GET /api/products
// @access Public
exports.getProducts = async (req, res, next) => {
  try {
    const { category, minPrice, maxPrice, size, search, sort, page = 1, limit = 12, featured, trending } = req.query;

    const query = { isActive: true };

    if (category)   query.category = category;
    if (featured)   query.isFeatured = true;
    if (trending)   query.isTrending = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name:        { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags:        { $in: [new RegExp(search, 'i')] } }
      ];
    }
    if (size) {
      query['sizes.size'] = size;
      query['sizes.stock'] = { $gt: 0 };
    }

    // Sorting
    const sortMap = {
      'newest':     '-createdAt',
      'oldest':     'createdAt',
      'price-asc':  'price',
      'price-desc': '-price',
      'rating':     '-avgRating',
      'popular':    '-sold'
    };
    const sortBy = sortMap[sort] || '-createdAt';

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query).sort(sortBy).skip(skip).limit(Number(limit)).lean();

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page),
      products
    });
  } catch (err) { next(err); }
};

// @desc   Get single product
// @route  GET /api/products/:id
// @access Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('reviews.user', 'name avatar');
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (err) { next(err); }
};

// @desc   Create product (admin)
// @route  POST /api/products
// @access Admin
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (err) { next(err); }
};

// @desc   Update product (admin)
// @route  PUT /api/products/:id
// @access Admin
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, product });
  } catch (err) { next(err); }
};

// @desc   Delete product (admin)
// @route  DELETE /api/products/:id
// @access Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, message: 'Product removed' });
  } catch (err) { next(err); }
};

// @desc   Add review
// @route  POST /api/products/:id/review
// @access Private
exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'Product already reviewed' });
    }
    product.reviews.push({ user: req.user._id, name: req.user.name, rating: Number(rating), comment });
    product.calculateRatings();
    await product.save();
    res.status(201).json({ success: true, message: 'Review added' });
  } catch (err) { next(err); }
};

// @desc   Get related products
// @route  GET /api/products/:id/related
// @access Public
exports.getRelated = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const related = await Product.find({
      category: product.category,
      _id:      { $ne: product._id },
      isActive: true
    }).limit(4).lean();
    res.status(200).json({ success: true, products: related });
  } catch (err) { next(err); }
};
