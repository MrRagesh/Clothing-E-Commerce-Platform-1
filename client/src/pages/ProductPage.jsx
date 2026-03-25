import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiShoppingBag, FiHeart, FiShare2, FiTruck, FiRefreshCw, FiShield } from 'react-icons/fi';
import { productAPI, authAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/common/ProductCard';
import { PageLoader } from '../components/common/Spinner';
import toast from 'react-hot-toast';

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product,     setProduct]     = useState(null);
  const [related,     setRelated]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [activeImg,   setActiveImg]   = useState(0);
  const [selectedSize,setSelectedSize]= useState('');
  const [qty,         setQty]         = useState(1);
  const [wishlisted,  setWishlisted]  = useState(false);
  const [reviewForm,  setReviewForm]  = useState({ rating: 5, comment: '' });
  const [submitting,  setSubmitting]  = useState(false);
  const [addingToCart,setAddingToCart]= useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    (async () => {
      setLoading(true);
      try {
        const [pRes, rRes] = await Promise.all([
          productAPI.getOne(id),
          productAPI.getRelated(id),
        ]);
        setProduct(pRes.data.product);
        setRelated(rRes.data.products);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [id]);

  if (loading) return <PageLoader />;
  if (!product) return (
    <div className="container-custom py-20 text-center">
      <p className="text-5xl mb-4">😕</p>
      <h2 className="text-2xl font-semibold mb-2">Product Not Found</h2>
      <Link to="/shop" className="btn-primary mt-4 inline-block">Back to Shop</Link>
    </div>
  );

  const images = product.images?.length > 0
    ? product.images
    : [{ url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600' }];

  const displayPrice   = product.discountPrice > 0 ? product.discountPrice : product.price;
  const discountPct    = product.discountPrice > 0
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;
  const availableSizes = product.sizes?.filter(s => s.stock > 0) || [];

  const handleAddToCart = async () => {
    if (availableSizes.length > 0 && !selectedSize) {
      toast.error('Please select a size'); return;
    }
    setAddingToCart(true);
    await addToCart(product._id, selectedSize, qty);
    setAddingToCart(false);
  };

  const handleWishlist = async () => {
    if (!user) { toast.error('Please login'); return; }
    await authAPI.toggleWishlist(product._id);
    setWishlisted(!wishlisted);
    toast.success(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist ❤️');
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to leave a review'); return; }
    setSubmitting(true);
    try {
      await productAPI.addReview(id, reviewForm);
      toast.success('Review submitted!');
      const res = await productAPI.getOne(id);
      setProduct(res.data.product);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="page-enter">
      <div className="container-custom py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-accent">Home</Link> /
          <Link to="/shop" className="hover:text-accent">Shop</Link> /
          <Link to={`/shop?category=${product.category}`} className="hover:text-accent capitalize">{product.category}</Link> /
          <span className="text-primary line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* ── Image Gallery ─────────────────────────────────── */}
          <div className="space-y-3">
            <motion.div
              key={activeImg}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="aspect-square rounded-2xl overflow-hidden bg-gray-100"
            >
              <img src={images[activeImg]?.url} alt={product.name} className="w-full h-full object-cover" />
            </motion.div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      activeImg === i ? 'border-accent' : 'border-transparent'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ──────────────────────────────────── */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <span className="badge bg-accent/10 text-accent capitalize">{product.category}</span>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-primary mt-2">{product.name}</h1>
              </div>
              <div className="flex gap-2">
                <button onClick={handleWishlist}
                  className={`p-2.5 rounded-xl border transition-colors ${wishlisted ? 'bg-red-50 border-red-200 text-red-500' : 'border-gray-200 hover:border-red-200'}`}>
                  <FiHeart className={wishlisted ? 'fill-current' : ''} />
                </button>
                <button onClick={() => navigator.share?.({ title: product.name, url: window.location.href })}
                  className="p-2.5 rounded-xl border border-gray-200 hover:border-accent transition-colors">
                  <FiShare2 />
                </button>
              </div>
            </div>

            {/* Rating */}
            {product.numReviews > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_,i) => (
                    <FiStar key={i} className={`text-sm ${i < Math.round(product.avgRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                  ))}
                </div>
                <span className="text-sm text-gray-500">{product.avgRating} ({product.numReviews} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-center gap-3 mb-5">
              <span className="text-3xl font-bold text-primary">₹{displayPrice.toLocaleString()}</span>
              {discountPct > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">₹{product.price.toLocaleString()}</span>
                  <span className="badge bg-green-100 text-green-700">{discountPct}% off</span>
                </>
              )}
            </div>

            <p className="text-gray-600 text-sm leading-relaxed mb-6">{product.description}</p>

            {/* Size Selector */}
            {availableSizes.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm">Select Size</h4>
                  <button className="text-xs text-accent hover:underline">Size Guide</button>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes?.map(s => (
                    <button
                      key={s.size}
                      disabled={s.stock === 0}
                      onClick={() => setSelectedSize(s.size)}
                      className={`w-12 h-12 rounded-xl text-sm font-medium border-2 transition-all ${
                        selectedSize === s.size
                          ? 'bg-accent text-white border-accent'
                          : s.stock === 0
                          ? 'border-gray-100 text-gray-300 cursor-not-allowed line-through'
                          : 'border-gray-200 hover:border-accent'
                      }`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty + Add to cart */}
            <div className="flex gap-3 mb-6">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQty(Math.max(1,qty-1))} className="px-4 py-3 hover:bg-gray-50 text-lg">−</button>
                <span className="px-4 py-3 text-sm font-semibold min-w-[3rem] text-center">{qty}</span>
                <button onClick={() => setQty(qty+1)} className="px-4 py-3 hover:bg-gray-50 text-lg">+</button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.totalStock === 0}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {addingToCart ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : <FiShoppingBag />}
                {product.totalStock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>

            {/* Info Pills */}
            <div className="grid grid-cols-3 gap-3 py-4 border-t border-gray-100">
              {[
                { icon: FiTruck,    text: 'Free delivery above ₹999' },
                { icon: FiRefreshCw,text: '30-day returns' },
                { icon: FiShield,   text: 'Secure checkout' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="text-center">
                  <Icon className="text-accent mx-auto mb-1" />
                  <p className="text-xs text-gray-500">{text}</p>
                </div>
              ))}
            </div>

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {product.tags.map(tag => (
                  <span key={tag} className="badge bg-gray-100 text-gray-600">#{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Reviews ───────────────────────────────────────────── */}
        <section className="mt-16">
          <h2 className="section-title mb-8">Customer Reviews</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Review Summary */}
            <div className="card p-6 text-center">
              <p className="text-6xl font-bold text-primary">{product.avgRating || '—'}</p>
              <div className="flex justify-center gap-0.5 my-2">
                {[...Array(5)].map((_,i) => (
                  <FiStar key={i} className={`${i < Math.round(product.avgRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                ))}
              </div>
              <p className="text-gray-500 text-sm">{product.numReviews} reviews</p>
            </div>

            {/* Review List */}
            <div className="lg:col-span-2 space-y-4">
              {product.reviews?.length === 0 && (
                <div className="card p-8 text-center text-gray-500">
                  <p>No reviews yet. Be the first!</p>
                </div>
              )}
              {product.reviews?.map((r, i) => (
                <div key={i} className="card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 bg-accent/10 rounded-full flex items-center justify-center">
                      <span className="text-accent text-sm font-semibold">{r.name?.[0]}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{r.name}</p>
                      <div className="flex gap-0.5">
                        {[...Array(r.rating)].map((_,j) => (
                          <FiStar key={j} className="text-yellow-400 fill-current text-xs" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{r.comment}</p>
                </div>
              ))}

              {/* Write Review */}
              {user && (
                <div className="card p-5">
                  <h4 className="font-semibold mb-4">Write a Review</h4>
                  <form onSubmit={handleReview} className="space-y-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Rating</label>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(r => (
                          <button key={r} type="button" onClick={() => setReviewForm(p => ({...p, rating: r}))}>
                            <FiStar className={`text-xl ${r <= reviewForm.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(p => ({...p, comment: e.target.value}))}
                      placeholder="Share your experience..."
                      required
                      className="input-field resize-none"
                    />
                    <button type="submit" disabled={submitting} className="btn-primary">
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Related Products ──────────────────────────────────── */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
