import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiPackage, FiUsers, FiShoppingBag, FiDollarSign,
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiCheck
} from 'react-icons/fi';
import { adminAPI, productAPI, orderAPI } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  processing:'bg-yellow-100 text-yellow-700',confirmed:'bg-blue-100 text-blue-700',
  shipped:'bg-indigo-100 text-indigo-700',delivered:'bg-green-100 text-green-700',
  cancelled:'bg-red-100 text-red-700',
};
const STATUS_FLOW = ['processing','confirmed','shipped','delivered','cancelled'];

const EMPTY_PRODUCT = {
  name:'',description:'',price:'',discountPrice:'',category:'men',
  images:[{url:'',public_id:''}],sizes:[{size:'M',stock:10}],
  isFeatured:false,isTrending:false,tags:''
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats,     setStats]     = useState(null);
  const [products,  setProducts]  = useState([]);
  const [orders,    setOrders]    = useState([]);
  const [users,     setUsers]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(null); // 'add' | 'edit'
  const [editProd,  setEditProd]  = useState(EMPTY_PRODUCT);
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [s,p,o,u] = await Promise.all([
          adminAPI.getStats(),
          productAPI.getAll({ limit: 50 }),
          orderAPI.getAll(),
          adminAPI.getUsers(),
        ]);
        setStats(s.data);
        setProducts(p.data.products);
        setOrders(o.data.orders);
        setUsers(u.data.users);
      } catch(e) { toast.error('Failed to load admin data'); console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleSeedProducts = async () => {
    try {
      await adminAPI.seed();
      toast.success('Demo products seeded!');
      const res = await productAPI.getAll({ limit: 50 });
      setProducts(res.data.products);
    } catch (e) { toast.error('Seed failed — only works in dev mode'); }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    await productAPI.delete(id);
    setProducts(prev => prev.filter(p => p._id !== id));
    toast.success('Product removed');
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...editProd, tags: editProd.tags?.split(',').map(t=>t.trim()).filter(Boolean), price: Number(editProd.price), discountPrice: Number(editProd.discountPrice)||0 };
      if (editProd._id) {
        await productAPI.update(editProd._id, payload);
        toast.success('Product updated');
      } else {
        await productAPI.create(payload);
        toast.success('Product created');
      }
      const res = await productAPI.getAll({ limit: 50 });
      setProducts(res.data.products);
      setModal(null);
      setEditProd(EMPTY_PRODUCT);
    } catch (e) { toast.error(e.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleStatusUpdate = async (orderId, orderStatus) => {
    await orderAPI.updateStatus(orderId, { orderStatus });
    setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus } : o));
    toast.success('Order status updated');
  };

  const tabs = [
    { id:'overview',  icon:FiDollarSign, label:'Overview' },
    { id:'products',  icon:FiShoppingBag,label:'Products' },
    { id:'orders',    icon:FiPackage,    label:'Orders' },
    { id:'users',     icon:FiUsers,      label:'Users' },
  ];

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="container-custom py-8 page-enter">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">Admin Dashboard</h1>
        <button onClick={handleSeedProducts} className="btn-outline text-sm flex items-center gap-2">
          <FiRefreshCw /> Seed Demo Data
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 mb-6 overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab===tab.id ? 'bg-white shadow-sm text-accent' : 'text-gray-600 hover:text-gray-800'
            }`}>
            <tab.icon className="text-base" />{tab.label}
          </button>
        ))}
      </div>

      {/* ── Overview ──────────────────────────────────────────── */}
      {activeTab === 'overview' && stats && (
        <div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label:'Total Revenue',   value:`₹${stats.stats.totalRevenue.toLocaleString()}`, icon:FiDollarSign, color:'bg-green-100 text-green-600' },
              { label:'Total Orders',    value:stats.stats.totalOrders,                         icon:FiPackage,    color:'bg-blue-100 text-blue-600' },
              { label:'Total Products',  value:stats.stats.totalProducts,                       icon:FiShoppingBag,color:'bg-purple-100 text-purple-600' },
              { label:'Total Customers', value:stats.stats.totalUsers,                          icon:FiUsers,      color:'bg-orange-100 text-orange-600' },
            ].map(s => (
              <motion.div key={s.label} whileHover={{ y:-2 }} className="card p-5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} mb-3`}>
                  <s.icon />
                </div>
                <p className="text-2xl font-bold text-primary">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Top Products */}
          {stats.topProducts?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold mb-4">Top Selling Products</h3>
              <div className="space-y-3">
                {stats.topProducts.map((p,i) => (
                  <div key={p._id} className="flex items-center gap-3 text-sm">
                    <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500">{i+1}</span>
                    <img src={p.images?.[0]?.url} alt={p.name} className="w-10 h-11 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium line-clamp-1">{p.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{p.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{p.price.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{p.sold} sold</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Products ──────────────────────────────────────────── */}
      {activeTab === 'products' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">{products.length} products</p>
            <button onClick={() => { setEditProd(EMPTY_PRODUCT); setModal('add'); }}
              className="btn-primary flex items-center gap-2 text-sm">
              <FiPlus /> Add Product
            </button>
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>{['Product','Category','Price','Stock','Featured','Actions'].map(h=>(
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {products.map(p => (
                    <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.images?.[0]?.url} alt={p.name} className="w-10 h-11 object-cover rounded-lg" />
                          <span className="font-medium line-clamp-1 max-w-[200px]">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 capitalize text-gray-500">{p.category}</td>
                      <td className="px-4 py-3 font-semibold">₹{p.price.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${p.totalStock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {p.totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${p.isFeatured ? 'bg-accent/10 text-accent' : 'bg-gray-100 text-gray-500'}`}>
                          {p.isFeatured ? '★ Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => { setEditProd({...p, tags:p.tags?.join(',')||''}); setModal('edit'); }}
                            className="p-1.5 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors">
                            <FiEdit2 />
                          </button>
                          <button onClick={() => handleDeleteProduct(p._id)}
                            className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors">
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Orders ────────────────────────────────────────────── */}
      {activeTab === 'orders' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['Order','Customer','Amount','Payment','Status','Update'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map(o => (
                  <tr key={o._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">#{o._id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.user?.name}</p>
                      <p className="text-xs text-gray-500">{o.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">₹{o.totalAmount?.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${o.paymentStatus==='paid'?'bg-green-100 text-green-700':'bg-gray-100 text-gray-500'} capitalize`}>
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${STATUS_COLORS[o.orderStatus]||'bg-gray-100'} capitalize`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.orderStatus}
                        onChange={e => handleStatusUpdate(o._id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-accent"
                      >
                        {STATUS_FLOW.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Users ─────────────────────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['User','Email','Role','Status','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
                          <span className="text-accent text-xs font-bold">{u.name?.[0]}</span>
                        </div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`badge capitalize ${u.role==='admin'?'bg-accent/10 text-accent':'bg-gray-100 text-gray-600'}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.isActive?'bg-green-100 text-green-700':'bg-red-100 text-red-600'}`}>
                        {u.isActive?'Active':'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={async()=>{ await adminAPI.toggleUser(u._id); setUsers(p=>p.map(x=>x._id===u._id?{...x,isActive:!x.isActive}:x)); }}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${u.isActive?'border-red-200 text-red-600 hover:bg-red-50':'border-green-200 text-green-600 hover:bg-green-50'}`}>
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Product Modal ──────────────────────────────────────── */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity:0, scale:0.95 }}
            animate={{ opacity:1, scale:1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-display text-xl font-bold mb-5">{modal==='add'?'Add Product':'Edit Product'}</h3>
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Name *</label>
                <input type="text" value={editProd.name} onChange={e=>setEditProd(p=>({...p,name:e.target.value}))} required className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Description *</label>
                <textarea rows={3} value={editProd.description} onChange={e=>setEditProd(p=>({...p,description:e.target.value}))} required className="input-field resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Price (₹) *</label>
                  <input type="number" value={editProd.price} onChange={e=>setEditProd(p=>({...p,price:e.target.value}))} required className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Discount Price</label>
                  <input type="number" value={editProd.discountPrice} onChange={e=>setEditProd(p=>({...p,discountPrice:e.target.value}))} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Category *</label>
                <select value={editProd.category} onChange={e=>setEditProd(p=>({...p,category:e.target.value}))} className="input-field">
                  {['men','women','kids','accessories','footwear'].map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Image URL</label>
                <input type="url" value={editProd.images?.[0]?.url||''} onChange={e=>setEditProd(p=>({...p,images:[{url:e.target.value,public_id:''}]}))} placeholder="https://..." className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Tags (comma separated)</label>
                <input type="text" value={editProd.tags} onChange={e=>setEditProd(p=>({...p,tags:e.target.value}))} placeholder="shirt, casual, cotton" className="input-field" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={editProd.isFeatured} onChange={e=>setEditProd(p=>({...p,isFeatured:e.target.checked}))} className="accent-indigo-500" />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={editProd.isTrending} onChange={e=>setEditProd(p=>({...p,isTrending:e.target.checked}))} className="accent-indigo-500" />
                  Trending
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={()=>{setModal(null);setEditProd(EMPTY_PRODUCT);}} className="btn-outline flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <FiCheck />}
                  {modal==='add'?'Add Product':'Save Changes'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
