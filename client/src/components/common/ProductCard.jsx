import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiShoppingBag, FiStar } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [wishlisted, setWishlisted] = useState(false);
  const [imgLoaded,  setImgLoaded]  = useState(false);

  const imageUrl = product.images?.[0]?.url ||
    `https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400`;

  const discounted = product.discountPrice > 0;
  const displayPrice = discounted ? product.discountPrice : product.price;
  const discount = discounted
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to save items'); return; }
    try {
      await authAPI.toggleWishlist(product._id);
      setWishlisted(!wishlisted);
      toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    } catch { toast.error('Could not update wishlist'); }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    const defaultSize = product.sizes?.[0]?.size;
    await addToCart(product._id, defaultSize, 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="group card overflow-hidden"
    >
      <Link to={`/product/${product._id}`} className="block">
        {/* Image */}
        <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
          {!imgLoaded && <div className="absolute inset-0 skeleton" />}
          <img
            src={imageUrl}
            alt={product.name}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.isTrending && (
              <span className="badge bg-accent text-white">🔥 Trending</span>
            )}
            {discounted && (
              <span className="badge bg-red-500 text-white">{discount}% OFF</span>
            )}
            {product.totalStock === 0 && (
              <span className="badge bg-gray-800 text-white">Sold Out</span>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all
              ${wishlisted ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-red-500 hover:text-white'}`}
          >
            <FiHeart className={wishlisted ? 'fill-current' : ''} />
          </button>

          {/* Quick Add (hover) */}
          <div className="absolute bottom-0 inset-x-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleQuickAdd}
              disabled={product.totalStock === 0}
              className="w-full bg-primary text-white py-3 text-sm font-medium flex items-center justify-center gap-2 hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiShoppingBag />
              {product.totalStock === 0 ? 'Out of Stock' : 'Quick Add'}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-accent font-medium uppercase tracking-wide mb-1 capitalize">{product.category}</p>
          <h3 className="text-sm font-semibold text-primary line-clamp-1 group-hover:text-accent transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          {product.numReviews > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <FiStar className="text-yellow-400 fill-current text-xs" />
              <span className="text-xs text-gray-600">{product.avgRating} ({product.numReviews})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-base font-bold text-primary">₹{displayPrice.toLocaleString()}</span>
            {discounted && (
              <span className="text-sm text-gray-400 line-through">₹{product.price.toLocaleString()}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
