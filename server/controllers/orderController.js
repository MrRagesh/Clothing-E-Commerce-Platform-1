const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// ── Price calculation util ─────────────────────────────────────────────────────
const calcPrices = (items) => {
  const itemsPrice    = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const shippingPrice = itemsPrice >= 999 ? 0 : 99;
  const taxPrice      = Math.round(itemsPrice * 0.18); // 18% GST
  const totalAmount   = itemsPrice + shippingPrice + taxPrice;
  return { itemsPrice, shippingPrice, taxPrice, totalAmount };
};

// @desc   Create order
// @route  POST /api/orders
// @access Private
exports.createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'razorpay', orderItems } = req.body;
    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }
    const { itemsPrice, shippingPrice, taxPrice, totalAmount } = calcPrices(orderItems);
    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalAmount,
      paymentMethod
    });
    // Reduce stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { sold: item.quantity, 'sizes.$[el].stock': -item.quantity }
      }, { arrayFilters: [{ 'el.size': item.size }] });
    }
    res.status(201).json({ success: true, order });
  } catch (err) { next(err); }
};

// @desc   Get user orders
// @route  GET /api/orders
// @access Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt').lean();
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (err) { next(err); }
};

// @desc   Get single order
// @route  GET /api/orders/:id
// @access Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    // Only owner or admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.status(200).json({ success: true, order });
  } catch (err) { next(err); }
};

// @desc   Update order status (admin)
// @route  PUT /api/orders/:id/status
// @access Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, trackingNumber } = req.body;
    const update = { orderStatus };
    if (orderStatus === 'delivered') update.deliveredAt = new Date();
    if (trackingNumber) update.trackingNumber = trackingNumber;
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.status(200).json({ success: true, order });
  } catch (err) { next(err); }
};

// @desc   Get all orders (admin)
// @route  GET /api/orders/admin/all
// @access Admin
exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = status ? { orderStatus: status } : {};
    const total  = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    res.status(200).json({
      success: true,
      orders,
      total,
      pages: Math.ceil(total / limit),
      totalRevenue: revenue[0]?.total || 0
    });
  } catch (err) { next(err); }
};
