const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc   Get cart
// @route  GET /api/cart
// @access Private
exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name images price sizes isActive');
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    res.status(200).json({ success: true, cart });
  } catch (err) { next(err); }
};

// @desc   Add item to cart
// @route  POST /api/cart
// @access Private
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, size, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    // Check stock
    if (size) {
      const sizeObj = product.sizes.find(s => s.size === size);
      if (!sizeObj || sizeObj.stock < quantity) {
        return res.status(400).json({ success: false, message: 'Insufficient stock for selected size' });
      }
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const existingIdx = cart.items.findIndex(
      i => i.product.toString() === productId && i.size === size
    );
    if (existingIdx > -1) {
      cart.items[existingIdx].quantity += Number(quantity);
    } else {
      cart.items.push({
        product:  productId,
        name:     product.name,
        image:    product.images[0]?.url || '',
        price:    product.discountPrice > 0 ? product.discountPrice : product.price,
        size,
        quantity: Number(quantity)
      });
    }
    await cart.save();
    res.status(200).json({ success: true, message: 'Added to cart', cart });
  } catch (err) { next(err); }
};

// @desc   Update cart item quantity
// @route  PUT /api/cart/:itemId
// @access Private
exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (quantity <= 0) {
      item.remove();
    } else {
      item.quantity = Number(quantity);
    }
    await cart.save();
    res.status(200).json({ success: true, cart });
  } catch (err) { next(err); }
};

// @desc   Remove item from cart
// @route  DELETE /api/cart/:itemId
// @access Private
exports.removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
    await cart.save();
    res.status(200).json({ success: true, cart });
  } catch (err) { next(err); }
};

// @desc   Clear entire cart
// @route  DELETE /api/cart
// @access Private
exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], totalPrice: 0 });
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (err) { next(err); }
};
