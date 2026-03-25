import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPackage, FiUser, FiHeart, FiSettings, FiChevronRight } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { orderAPI, authAPI } from '../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  processing: 'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
};

export default function DashboardPage() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [profile,   setProfile]   = useState({ name: user?.name||'', phone: user?.phone||'', address: user?.address||{} });
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    orderAPI.getMine()
      .then(res => setOrders(res.data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(profile);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Could not update profile'); }
    finally { setSaving(false); }
  };

  const tabs = [
    { id: 'orders',  icon: FiPackage, label: 'My Orders' },
    { id: 'profile', icon: FiUser,    label: 'Profile' },
    { id: 'wishlist',icon: FiHeart,   label: 'Wishlist' },
  ];

  return (
    <div className="container-custom py-8 page-enter">
      <h1 className="section-title mb-6">My Account</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-1">
          <div className="card p-4">
            {/* Avatar */}
            <div className="text-center pb-4 border-b border-gray-100 mb-4">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-accent text-2xl font-bold">{user?.name?.[0]}</span>
              </div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
              {user?.role === 'admin' && (
                <span className="badge bg-accent/10 text-accent mt-1">Admin</span>
              )}
            </div>
            <nav className="space-y-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                    activeTab === tab.id ? 'bg-accent/10 text-accent font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <tab.icon />
                  {tab.label}
                  {tab.id === 'orders' && orders.length > 0 && (
                    <span className="ml-auto badge bg-accent text-white">{orders.length}</span>
                  )}
                </button>
              ))}
              {user?.role === 'admin' && (
                <Link to="/admin"
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-accent hover:bg-accent/5 transition-colors">
                  <FiSettings />
                  Admin Panel
                  <FiChevronRight className="ml-auto" />
                </Link>
              )}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-3">

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div>
              <h2 className="font-semibold text-lg mb-4">My Orders</h2>
              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_,i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
                </div>
              ) : orders.length === 0 ? (
                <div className="card p-12 text-center">
                  <FiPackage className="text-5xl text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-500">No orders yet.</p>
                  <Link to="/shop" className="btn-primary mt-4 inline-block">Start Shopping</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map(order => (
                    <motion.div key={order._id} initial={{ opacity:0,y:10 }} animate={{ opacity:1,y:0 }} className="card p-4">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <p className="font-semibold text-sm">Order #{order._id.slice(-8).toUpperCase()}</p>
                          <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { year:'numeric', month:'short', day:'numeric' })}</p>
                        </div>
                        <div className="text-right">
                          <span className={`badge ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-600'} capitalize`}>
                            {order.orderStatus}
                          </span>
                          <p className="text-sm font-bold mt-1">₹{order.totalAmount?.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {order.orderItems?.map((item,i) => (
                          <img
                            key={i}
                            src={item.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=80'}
                            alt={item.name}
                            className="w-14 h-16 object-cover rounded-lg shrink-0"
                          />
                        ))}
                      </div>
                      {order.trackingNumber && (
                        <p className="text-xs text-gray-500 mt-2">Tracking: <span className="font-mono">{order.trackingNumber}</span></p>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div>
              <h2 className="font-semibold text-lg mb-4">Edit Profile</h2>
              <form onSubmit={handleProfileSave} className="card p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Full Name</label>
                    <input type="text" value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Phone</label>
                    <input type="text" value={profile.phone} onChange={e=>setProfile(p=>({...p,phone:e.target.value}))} className="input-field" placeholder="+91 98765 43210" />
                  </div>
                </div>
                <h4 className="font-medium text-sm pt-2">Address</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[['street','Street Address'],['city','City'],['state','State'],['pincode','Pincode']].map(([k,l]) => (
                    <div key={k}>
                      <label className="block text-sm font-medium mb-1.5">{l}</label>
                      <input type="text" value={profile.address?.[k]||''} onChange={e=>setProfile(p=>({...p,address:{...p.address,[k]:e.target.value}}))} className="input-field" />
                    </div>
                  ))}
                </div>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {/* Wishlist Tab */}
          {activeTab === 'wishlist' && (
            <div>
              <h2 className="font-semibold text-lg mb-4">My Wishlist</h2>
              <div className="card p-12 text-center">
                <FiHeart className="text-5xl text-gray-200 mx-auto mb-3" />
                <p className="text-gray-500">Your wishlist is empty.</p>
                <Link to="/shop" className="btn-primary mt-4 inline-block">Discover Products</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
