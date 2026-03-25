// ──────────────────────────────────────────────────────────────
// OrderSuccessPage.jsx
// ──────────────────────────────────────────────────────────────
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiPackage } from 'react-icons/fi';

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <div className="container-custom py-20 page-enter text-center max-w-lg mx-auto">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.4 }}
      >
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiCheckCircle className="text-green-500 text-5xl" />
        </div>
      </motion.div>
      <h1 className="font-display text-3xl font-bold mb-3">Order Placed! 🎉</h1>
      <p className="text-gray-500 mb-2">Thank you for shopping with ThreadCraft.</p>
      {order && (
        <p className="text-sm text-gray-400 mb-6">
          Order ID: <span className="font-mono text-primary font-medium">#{order._id?.slice(-8)?.toUpperCase()}</span>
        </p>
      )}
      <div className="bg-green-50 rounded-2xl p-5 mb-6 text-left">
        <p className="text-sm text-green-700 font-medium flex items-center gap-2">
          <FiPackage /> Expected delivery in 3–5 business days
        </p>
        <p className="text-xs text-green-600 mt-1">You'll receive tracking updates via email</p>
      </div>
      <div className="flex gap-3 justify-center">
        <Link to="/dashboard" className="btn-primary">Track Order</Link>
        <Link to="/shop" className="btn-outline">Continue Shopping</Link>
      </div>
    </div>
  );
}
