import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiShoppingBag, FiStar, FiTruck, FiRefreshCw, FiShield, FiHeadphones } from 'react-icons/fi';
import { productAPI } from '../services/api';
import ProductCard from '../components/common/ProductCard';

const categories = [
  { label: "Men's",       slug: 'men',        img: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400', color: 'from-blue-900/70' },
  { label: "Women's",     slug: 'women',      img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400', color: 'from-rose-900/70' },
  { label: "Kids'",       slug: 'kids',       img: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400', color: 'from-amber-900/70' },
  { label: 'Accessories', slug: 'accessories',img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400', color: 'from-purple-900/70' },
];

const features = [
  { icon: FiTruck,      title: 'Free Shipping',     desc: 'On orders above ₹999' },
  { icon: FiRefreshCw,  title: 'Easy Returns',       desc: '30-day return policy' },
  { icon: FiShield,     title: 'Secure Payment',     desc: '100% secure checkout' },
  { icon: FiHeadphones, title: '24/7 Support',        desc: 'Always here for you' },
];

const testimonials = [
  { name: 'Priya S.', city: 'Chennai', rating: 5, text: 'Amazing quality! The fabric is so soft and the fit is perfect. Will definitely order more.' },
  { name: 'Rahul M.', city: 'Bengaluru', rating: 5, text: 'Super fast delivery and the clothes are exactly as shown. Highly recommended!' },
  { name: 'Ananya K.', city: 'Mumbai', rating: 5, text: "Best online clothing store I've used. ThreadCraft quality is unbeatable for the price." },
];

export default function HomePage() {
  const [featured,  setFeatured]  = useState([]);
  const [trending,  setTrending]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [email,     setEmail]     = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [f, t] = await Promise.all([
          productAPI.getAll({ featured: true, limit: 4 }),
          productAPI.getAll({ trending: true, limit: 4 }),
        ]);
        setFeatured(f.data.products);
        setTrending(t.data.products);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <div className="page-enter">

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-primary">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1400"
            alt="Hero"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-transparent" />
        </div>

        <div className="container-custom relative z-10 py-20">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-xl"
          >
            <span className="badge bg-accent/20 text-accent border border-accent/30 mb-4">
              ✨ New Season Collection
            </span>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
              Dress for
              <br />
              <span className="text-accent">Every</span> Moment
            </h1>
            <p className="text-gray-300 text-lg mb-8 leading-relaxed">
              Discover premium fashion crafted for comfort, style, and confidence.
              From casual everyday wear to statement pieces for special occasions.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary flex items-center gap-2 text-base px-7 py-3">
                <FiShoppingBag />
                Shop Now
                <FiArrowRight />
              </Link>
              <Link to="/shop?featured=true" className="btn-outline border-white text-white hover:bg-white hover:text-primary flex items-center gap-2 text-base px-7 py-3">
                Featured Collection
              </Link>
            </div>
            {/* Stats */}
            <div className="flex gap-8 mt-10">
              {[['50K+','Happy Customers'],['2K+','Products'],['4.9★','Rating']].map(([n,l]) => (
                <div key={l}>
                  <p className="text-2xl font-bold text-white">{n}</p>
                  <p className="text-xs text-gray-400">{l}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center pt-2"
        >
          <div className="w-1 h-2 bg-white/50 rounded-full" />
        </motion.div>
      </section>

      {/* ── Features bar ──────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100">
        <div className="container-custom py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3 py-2">
                <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center shrink-0">
                  <Icon className="text-accent text-lg" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────────────── */}
      <section className="container-custom py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-accent text-sm font-medium mb-1">Browse by Category</p>
            <h2 className="section-title">Shop the Collection</h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-accent hover:underline hidden md:flex items-center gap-1">
            View All <FiArrowRight />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Link to={`/shop?category=${cat.slug}`}
                className="group relative aspect-[3/4] rounded-2xl overflow-hidden block">
                <img src={cat.img} alt={cat.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className={`absolute inset-0 bg-gradient-to-t ${cat.color} to-transparent`} />
                <div className="absolute bottom-4 left-4">
                  <h3 className="font-display text-xl font-bold text-white">{cat.label}</h3>
                  <p className="text-white/70 text-xs flex items-center gap-1 mt-1 group-hover:text-white transition-colors">
                    Shop Now <FiArrowRight />
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Featured Products ─────────────────────────────────────── */}
      <section className="bg-white py-16">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-accent text-sm font-medium mb-1">Hand-picked for you</p>
              <h2 className="section-title">Featured Products</h2>
            </div>
            <Link to="/shop?featured=true" className="text-sm font-medium text-accent hover:underline hidden md:flex items-center gap-1">
              See All <FiArrowRight />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="card overflow-hidden">
                  <div className="skeleton aspect-[3/4]" />
                  <div className="p-4 space-y-2">
                    <div className="skeleton h-3 w-1/3" />
                    <div className="skeleton h-4 w-2/3" />
                    <div className="skeleton h-4 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No featured products yet.</p>
              <Link to="/shop" className="btn-primary mt-4 inline-block">Browse All</Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Promo Banner ─────────────────────────────────────────── */}
      <section className="container-custom py-8">
        <div className="bg-gradient-to-r from-accent to-accent-dark rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">Summer Sale is Live! 🎉</h2>
            <p className="text-white/80">Up to 50% off on selected styles. Limited time offer.</p>
          </div>
          <Link to="/shop" className="bg-white text-accent font-semibold px-8 py-3 rounded-xl hover:bg-gray-50 transition-colors whitespace-nowrap">
            Shop the Sale
          </Link>
        </div>
      </section>

      {/* ── Trending Products ─────────────────────────────────────── */}
      <section className="container-custom py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-accent text-sm font-medium mb-1">🔥 What's Hot</p>
            <h2 className="section-title">Trending Now</h2>
          </div>
          <Link to="/shop?trending=true" className="text-sm font-medium text-accent hover:underline hidden md:flex items-center gap-1">
            View All <FiArrowRight />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton aspect-[3/4] rounded-2xl" />)}
          </div>
        ) : trending.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trending.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : null}
      </section>

      {/* ── Testimonials ─────────────────────────────────────────── */}
      <section className="bg-white py-16">
        <div className="container-custom">
          <div className="text-center mb-10">
            <p className="text-accent text-sm font-medium mb-1">Customer Reviews</p>
            <h2 className="section-title">What Our Customers Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6"
              >
                <div className="flex gap-0.5 mb-3">
                  {[...Array(t.rating)].map((_, j) => (
                    <FiStar key={j} className="text-yellow-400 fill-current text-sm" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-accent/10 rounded-full flex items-center justify-center">
                    <span className="text-accent text-sm font-semibold">{t.name[0]}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.city}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ───────────────────────────────────────────── */}
      <section className="container-custom py-16">
        <div className="bg-primary rounded-3xl p-8 md:p-14 text-center">
          <p className="text-accent text-sm font-medium mb-2">Stay in the Loop</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">Join the ThreadCraft Community</h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">Get exclusive offers, early access to new collections, and style tips straight to your inbox.</p>
          <form onSubmit={(e) => { e.preventDefault(); setEmail(''); alert('Thanks for subscribing!'); }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Your email address"
              required
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
            <button type="submit" className="btn-primary px-6">Subscribe</button>
          </form>
          <p className="text-xs text-gray-500 mt-3">No spam. Unsubscribe anytime.</p>
        </div>
      </section>
    </div>
  );
}
