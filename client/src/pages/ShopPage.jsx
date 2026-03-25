import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi';
import { productAPI } from '../services/api';
import ProductCard from '../components/common/ProductCard';
import { PageLoader } from '../components/common/Spinner';

const CATEGORIES = ['men','women','kids','accessories','footwear'];
const SIZES      = ['XS','S','M','L','XL','XXL'];
const SORTS      = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'popular',    label: 'Most Popular' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [total,      setTotal]      = useState(0);
  const [pages,      setPages]      = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  // Filter state — read from URL
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    size:     searchParams.get('size')     || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort:     searchParams.get('sort')     || 'newest',
    search:   searchParams.get('search')  || '',
    featured: searchParams.get('featured')|| '',
    trending: searchParams.get('trending')|| '',
    page:     Number(searchParams.get('page') || 1),
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 12, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await productAPI.getAll(params);
      setProducts(res.data.products);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // Sync filters → URL
  useEffect(() => {
    const p = {};
    Object.entries(filters).forEach(([k,v]) => { if (v) p[k] = v; });
    setSearchParams(p, { replace: true });
  }, [filters]);

  const setFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => setFilters({ category:'',size:'',minPrice:'',maxPrice:'',sort:'newest',search:'',featured:'',trending:'',page:1 });

  const activeFiltersCount = [filters.category, filters.size, filters.minPrice, filters.maxPrice]
    .filter(Boolean).length;

  return (
    <div className="container-custom py-8 page-enter">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="section-title">
            {filters.category ? `${filters.category.charAt(0).toUpperCase() + filters.category.slice(1)}'s` : 'All Products'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">{total} products found</p>
        </div>
        <div className="flex gap-2">
          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={e => setFilter('sort', e.target.value)}
              className="input-field pr-8 text-sm cursor-pointer appearance-none w-auto"
            >
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          {/* Filter Button (mobile) */}
          <button
            onClick={() => setFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors relative"
          >
            <FiFilter />
            Filters
            {activeFiltersCount > 0 && (
              <span className="w-5 h-5 bg-accent text-white text-xs rounded-full flex items-center justify-center">{activeFiltersCount}</span>
            )}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* ── Sidebar Filters (desktop) ─────────────────────── */}
        <aside className="hidden lg:block w-60 shrink-0">
          <FilterPanel filters={filters} setFilter={setFilter} clearFilters={clearFilters} activeFiltersCount={activeFiltersCount} />
        </aside>

        {/* ── Products Grid ─────────────────────────────────── */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_,i) => (
                <div key={i} className="card overflow-hidden">
                  <div className="skeleton aspect-[3/4]" />
                  <div className="p-4 space-y-2">
                    <div className="skeleton h-3 w-1/3" />
                    <div className="skeleton h-4 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-gray-500 text-sm mb-4">Try adjusting your filters</p>
              <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products.map(p => <div key={p._id}>{p.name}</div>)}
              </div>
              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {[...Array(pages)].map((_,i) => (
                    <button
                      key={i}
                      onClick={() => setFilter('page', i+1)}
                      className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                        filters.page === i+1 ? 'bg-accent text-white' : 'bg-white border border-gray-200 hover:border-accent'
                      }`}
                    >
                      {i+1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {filterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setFilterOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-white z-50 overflow-y-auto shadow-xl"
            >
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-semibold">Filters</h3>
                <button onClick={() => setFilterOpen(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <FiX />
                </button>
              </div>
              <div className="p-4">
                <FilterPanel filters={filters} setFilter={setFilter} clearFilters={clearFilters} activeFiltersCount={activeFiltersCount} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterPanel({ filters, setFilter, clearFilters, activeFiltersCount }) {
  return (
    <div className="space-y-6">
      {activeFiltersCount > 0 && (
        <button onClick={clearFilters} className="text-sm text-accent hover:underline flex items-center gap-1">
          <FiX /> Clear all filters ({activeFiltersCount})
        </button>
      )}

      {/* Search */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Search</h4>
        <input
          type="text"
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
          placeholder="Search products..."
          className="input-field text-sm"
        />
      </div>

      {/* Category */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Category</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input type="radio" name="cat" checked={!filters.category} onChange={() => setFilter('category','')} className="accent-indigo-500" />
            All Categories
          </label>
          {CATEGORIES.map(c => (
            <label key={c} className="flex items-center gap-2 cursor-pointer text-sm capitalize">
              <input type="radio" name="cat" checked={filters.category===c} onChange={() => setFilter('category',c)} className="accent-indigo-500" />
              {c}
            </label>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Size</h4>
        <div className="flex flex-wrap gap-2">
          {SIZES.map(s => (
            <button
              key={s}
              onClick={() => setFilter('size', filters.size === s ? '' : s)}
              className={`w-10 h-10 rounded-lg text-xs font-medium border transition-colors ${
                filters.size === s ? 'bg-accent text-white border-accent' : 'border-gray-200 hover:border-accent'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Price Range (₹)</h4>
        <div className="flex gap-2">
          <input
            type="number"
            value={filters.minPrice}
            onChange={e => setFilter('minPrice', e.target.value)}
            placeholder="Min"
            className="input-field text-sm w-full"
          />
          <input
            type="number"
            value={filters.maxPrice}
            onChange={e => setFilter('maxPrice', e.target.value)}
            placeholder="Max"
            className="input-field text-sm w-full"
          />
        </div>
      </div>

      {/* Quick filters */}
      <div>
        <h4 className="font-semibold text-sm mb-3">Quick Filters</h4>
        <div className="space-y-2">
          {[
            { key: 'featured', label: '⭐ Featured' },
            { key: 'trending', label: '🔥 Trending' },
          ].map(f => (
            <label key={f.key} className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={!!filters[f.key]}
                onChange={e => setFilter(f.key, e.target.checked ? 'true' : '')}
                className="accent-indigo-500"
              />
              {f.label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
