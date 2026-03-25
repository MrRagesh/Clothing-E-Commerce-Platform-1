const Product = require('../models/Product');

// Simple rule-based + product-aware chatbot
// Can be swapped with OpenAI API for full AI capabilities

const FAQ = {
  'return':     'We offer 30-day hassle-free returns. Items must be unworn and in original packaging. Visit My Orders to initiate a return.',
  'shipping':   'Free shipping on orders above ₹999! Standard delivery takes 3-5 business days. Express delivery (1-2 days) available for ₹149.',
  'payment':    'We accept all major cards, UPI, net banking, and international cards via Stripe. All transactions are 100% secure.',
  'size':       'We offer sizes XS to XXXL. Check our Size Guide on any product page for exact measurements. When in doubt, size up!',
  'exchange':   'Exchange requests can be raised within 7 days of delivery. Same product, different size or color only.',
  'cancel':     'Orders can be cancelled within 2 hours of placement. After that, initiate a return once delivered.',
  'track':      'Track your order in My Dashboard → My Orders. You\'ll also receive SMS/email updates.',
  'discount':   'Sign up for our newsletter to get 10% off your first order! Follow us on Instagram for flash sales.',
  'contact':    'Email: support@threadcraft.in | Phone: 1800-XXX-XXXX (Mon-Sat, 10AM-6PM IST)',
  'hello':      'Hi there! 👋 I\'m ThreadBot, your personal style assistant. Ask me about products, orders, sizes, or anything else!',
  'help':       'I can help you with: 🛍️ Product recommendations\n📦 Order tracking\n📏 Size guidance\n🔄 Returns & exchanges\n💳 Payment queries\nWhat would you like to know?'
};

const detectIntent = (text) => {
  const t = text.toLowerCase();
  if (/hello|hi|hey|namaste/.test(t))         return 'hello';
  if (/help|what can|assist/.test(t))          return 'help';
  if (/return|refund/.test(t))                 return 'return';
  if (/ship|deliver|delivery/.test(t))         return 'shipping';
  if (/pay|payment|card|upi/.test(t))          return 'payment';
  if (/size|fit|measurement/.test(t))          return 'size';
  if (/exchange|swap/.test(t))                 return 'exchange';
  if (/cancel/.test(t))                        return 'cancel';
  if (/track|where.*order|status/.test(t))     return 'track';
  if (/discount|coupon|offer|sale/.test(t))    return 'discount';
  if (/contact|support|email|phone/.test(t))   return 'contact';
  return null;
};

// @desc   Chat with bot
// @route  POST /api/chatbot
// @access Public
exports.chat = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

    const intent = detectIntent(message);

    // Intent-based FAQ answer
    if (intent && FAQ[intent]) {
      return res.status(200).json({ success: true, reply: FAQ[intent], type: 'faq' });
    }

    // Product search
    const t = message.toLowerCase();
    const isProductSearch = /show|find|search|looking for|recommend|suggest|want|buy|get me/.test(t) ||
                            /men|women|kids|shirt|dress|jacket|trouser|jeans|kurta|saree|footwear|accessory/.test(t);

    if (isProductSearch) {
      const searchTerms = message.replace(/show|find|search|looking for|recommend|suggest|want|buy|get me|some|a|an|the/gi, '').trim();
      const products = await Product.find({
        isActive: true,
        $or: [
          { name:     { $regex: searchTerms, $options: 'i' } },
          { category: { $regex: searchTerms, $options: 'i' } },
          { tags:     { $in: [new RegExp(searchTerms, 'i')] } }
        ]
      }).limit(3).select('name price images category discountPrice').lean();

      if (products.length > 0) {
        return res.status(200).json({
          success:  true,
          reply:    `Here are some products I found for you! 🛍️`,
          type:     'products',
          products
        });
      }
      return res.status(200).json({
        success: true,
        reply:   `I couldn't find products matching "${searchTerms}". Try browsing our Shop page or describe what you're looking for differently!`,
        type:    'text'
      });
    }

    // Default fallback
    res.status(200).json({
      success: true,
      reply:   `I'm not sure I understood that. Type "help" to see what I can assist with, or browse our Shop for our latest collection! 😊`,
      type:    'text'
    });
  } catch (err) { next(err); }
};
