import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiMinus, FiPlus, FiArrowRight, FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, loading } = useCart();
  const items = cart?.items || [];

  const subtotal    = items.reduce((a,i) => a + i.price * i.quantity, 0);
  const shipping    = subtotal >= 999 ? 0 : 99;
  const tax         = Math.round(subtotal * 0.18);
  const total       = subtotal + shipping + tax;

  if (loading) return (
    <div className="container-custom py-20 text-center">
      <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
    </div>
  );

  if (items.length === 0) return (
    <div className="container-custom py-24 text-center page-enter">
      <FiShoppingBag className="text-6xl text-gray-200 mx-auto mb-4" />
      <h2 className="text-2xl font-display font-bold mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-6">Looks like you haven't added anything yet.</p>
      <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
        <FiShoppingBag /> Start Shopping
      </Link>
    </div>
  );

  return (
    <div className="container-custom py-8 page-enter">
      <h1 className="section-title mb-6">Shopping Cart <span className="text-gray-400 text-xl">({items.length})</span></h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {items.map(item => (
              <motion.div
                key={item._id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                className="card p-4 flex gap-4"
              >
                <Link to={`/product/${item.product?._id || item.product}`}>
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=150'}
                    alt={item.name}
                    className="w-24 h-28 object-cover rounded-xl"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.product?._id || item.product}`}>
                    <h3 className="font-semibold text-primary hover:text-accent transition-colors line-clamp-1">{item.name}</h3>
                  </Link>
                  {item.size && <p className="text-xs text-gray-500 mt-0.5">Size: {item.size}</p>}
                  <p className="text-accent font-bold mt-1">₹{item.price.toLocaleString()}</p>
                  <div className="flex items-center justify-between mt-3">
                    {/* Qty */}
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => item.quantity > 1 ? updateQuantity(item._id, item.quantity - 1) : removeItem(item._id)}
                        className="px-3 py-1.5 hover:bg-gray-50 text-sm"
                      >
                        <FiMinus />
                      </button>
                      <span className="px-3 py-1.5 text-sm font-semibold min-w-[2rem] text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="px-3 py-1.5 hover:bg-gray-50 text-sm"
                      >
                        <FiPlus />
                      </button>
                    </div>
                    {/* Subtotal + Delete */}
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm">₹{(item.price * item.quantity).toLocaleString()}</span>
                      <button
                        onClick={() => removeItem(item._id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h3 className="font-display text-xl font-bold mb-5">Order Summary</h3>
            <div className="space-y-3 text-sm mb-5">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({items.reduce((a,i)=>a+i.quantity,0)} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span>₹{tax.toLocaleString()}</span>
              </div>
              {subtotal < 999 && (
                <p className="text-xs text-green-600 bg-green-50 rounded-lg p-2">
                  Add ₹{(999 - subtotal).toLocaleString()} more for free shipping!
                </p>
              )}
              <div className="flex justify-between font-bold text-base pt-3 border-t border-gray-100">
                <span>Total</span>
                <span className="text-accent">₹{total.toLocaleString()}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3">
              Proceed to Checkout <FiArrowRight />
            </Link>
            <Link to="/shop" className="block text-center text-sm text-accent hover:underline mt-3">
              Continue Shopping
            </Link>

            {/* Trust badges */}
            <div className="mt-5 pt-5 border-t border-gray-100 flex justify-center gap-4">
              {['🔒 Secure','🚚 Fast Delivery','✅ Easy Returns'].map(b => (
                <span key={b} className="text-xs text-gray-500">{b}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
