const User    = require('../models/User');
const Product = require('../models/Product');
const Order   = require('../models/Order');

// @desc   Dashboard stats
// @route  GET /api/admin/stats
// @access Admin
exports.getStats = async (req, res, next) => {
  try {
    const [users, products, orders, revenue] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }])
    ]);
    // Monthly revenue for chart
    const monthlyRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    // Top products
    const topProducts = await Product.find({ isActive: true }).sort('-sold').limit(5).select('name sold price category images');

    res.status(200).json({
      success: true,
      stats: {
        totalUsers: users,
        totalProducts: products,
        totalOrders: orders,
        totalRevenue: revenue[0]?.total || 0
      },
      monthlyRevenue,
      topProducts
    });
  } catch (err) { next(err); }
};

// @desc   Get all users
// @route  GET /api/admin/users
// @access Admin
exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = search ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] } : {};
    const total = await User.countDocuments(query);
    const users = await User.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit)).select('-password');
    res.status(200).json({ success: true, users, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

// @desc   Toggle user active status
// @route  PUT /api/admin/users/:id/toggle
// @access Admin
exports.toggleUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) { next(err); }
};

// @desc   Seed demo products (dev only)
// @route  POST /api/admin/seed
// @access Admin
exports.seedProducts = async (req, res, next) => {
  try {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ success: false, message: 'Seed only in development' });
    }
    const demoProducts = [
      { name: 'Classic White Oxford Shirt', description: 'Premium cotton Oxford shirt, perfect for formal and casual wear.', price: 1299, discountPrice: 999, category: 'men', brand: 'ThreadCraft', images: [{ url: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600', public_id: 'demo1' }], sizes: [{size:'S',stock:10},{size:'M',stock:15},{size:'L',stock:8},{size:'XL',stock:5}], isFeatured: true, isTrending: true, tags: ['shirt','formal','cotton'] },
      { name: 'Floral Wrap Dress', description: 'Beautiful floral pattern wrap dress, ideal for summer outings.', price: 1899, discountPrice: 1499, category: 'women', brand: 'ThreadCraft', images: [{ url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600', public_id: 'demo2' }], sizes: [{size:'XS',stock:5},{size:'S',stock:12},{size:'M',stock:10},{size:'L',stock:6}], isFeatured: true, tags: ['dress','floral','summer'] },
      { name: 'Slim Fit Chinos', description: 'Versatile slim-fit chinos that go from office to weekend perfectly.', price: 1599, category: 'men', brand: 'ThreadCraft', images: [{ url: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600', public_id: 'demo3' }], sizes: [{size:'S',stock:8},{size:'M',stock:20},{size:'L',stock:12},{size:'XL',stock:7}], isTrending: true, tags: ['chinos','casual','pants'] },
      { name: 'Kids Denim Jacket', description: 'Sturdy and stylish denim jacket for kids, built to last.', price: 1199, discountPrice: 899, category: 'kids', brand: 'ThreadCraft', images: [{ url: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600', public_id: 'demo4' }], sizes: [{size:'S',stock:15},{size:'M',stock:12},{size:'L',stock:8}], isFeatured: true, tags: ['kids','denim','jacket'] },
      { name: 'Leather Crossbody Bag', description: 'Premium faux leather crossbody bag with multiple compartments.', price: 2499, category: 'accessories', brand: 'ThreadCraft', images: [{ url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600', public_id: 'demo5' }], sizes: [{size:'M',stock:20}], isFeatured: true, isTrending: true, tags: ['bag','leather','accessories'] },
      { name: 'Running Sneakers', description: 'Lightweight performance sneakers for everyday running and training.', price: 2999, discountPrice: 2499, category: 'footwear', brand: 'ThreadCraft', images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', public_id: 'demo6' }], sizes: [{size:'S',stock:6},{size:'M',stock:14},{size:'L',stock:10},{size:'XL',stock:8}], isTrending: true, tags: ['shoes','running','sports'] }
    ];
    await Product.deleteMany({});
    await Product.insertMany(demoProducts);
    res.status(201).json({ success: true, message: `${demoProducts.length} products seeded` });
  } catch (err) { next(err); }
};
