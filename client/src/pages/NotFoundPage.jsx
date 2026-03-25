import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFoundPage() {
  return (
    <div className="container-custom py-24 text-center page-enter max-w-md mx-auto">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.4 }}
      >
        <p className="text-8xl font-display font-bold text-gray-100">404</p>
        <h1 className="text-2xl font-display font-bold text-primary mb-3 -mt-4">Page Not Found</h1>
        <p className="text-gray-500 mb-8">Oops! The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex justify-center gap-3">
          <Link to="/"    className="btn-primary">Go Home</Link>
          <Link to="/shop" className="btn-outline">Browse Shop</Link>
        </div>
      </motion.div>
    </div>
  );
}
