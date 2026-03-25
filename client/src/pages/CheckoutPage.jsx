import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLock, FiChevronRight } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, clearCart } = useCart();
  const { user } = useAuth();

  const [step,       setStep]       = useState(1); // 1=shipping, 2=payment
  const [processing, setProcessing] = useState(false);
  const [shipping, setShipping] = useState({
    name:    user?.name    || '',
    phone:   user?.phone   || '',
    street:  user?.address?.street  || '',
    city:    user?.address?.city    || '',
    state:   user?.address?.state   || '',
    pincode: user?.address?.pincode || '',
    country: 'India',
  });

  const items    = cart?.items || [];
  const subtotal = items.reduce((a,i) => a + i.price * i.quantity, 0);
  const shipFee  = subtotal >= 999 ? 0 : 99;
  const tax      = Math.round(subtotal * 0.18);
  const total    = subtotal + shipFee + tax;

  const [paymentMethod, setPaymentMethod] = useState('cod');

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    const fields = ['name','phone','street','city','state','pincode'];
    if (fields.some(f => !shipping[f])) { toast.error('Please fill all shipping fields'); return; }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setProcessing(true);
    try {
      const orderItems = items.map(i => ({
        product:  i.product?._id || i.product,
        name:     i.name,
        image:    i.image,
        price:    i.price,
        size:     i.size,
        quantity: i.quantity
      }));

      const orderRes = await orderAPI.create({ shippingAddress: shipping, orderItems, paymentMethod });
      const order = orderRes.data.order;

      await clearCart();
      toast.success('🎉 Order placed successfully!');
      navigate('/order-success', { state: { order } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart'); return null;
  }

  return (
    <div className="container-custom py-8 page-enter">
      <h1 className="section-title mb-6">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {['Shipping', 'Payment'].map((s,i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              step > i+1 ? 'bg-green-500 text-white' : step === i+1 ? 'bg-accent text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              {step > i+1 ? '✓' : i+1}
            </div>
            <span className={`text-sm font-medium ${step === i+1 ? 'text-accent' : 'text-gray-500'}`}>{s}</span>
            {i < 1 && <FiChevronRight className="text-gray-300" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">

          {/* Step 1: Shipping */}
          {step === 1 && (
            <form onSubmit={handleShippingSubmit} className="card p-6">
              <h3 className="font-display text-xl font-bold mb-5">Shipping Address</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key:'name',    label:'Full Name',    col:'full' },
                  { key:'phone',   label:'Phone Number', col:'full' },
                  { key:'street',  label:'Street Address', col:'full' },
                  { key:'city',    label:'City' },
                  { key:'state',   label:'State' },
                  { key:'pincode', label:'Pincode' },
                ].map(f => (
                  <div key={f.key} className={f.col === 'full' ? 'col-span-full' : ''}>
                    <label className="block text-sm font-medium mb-1.5">{f.label}</label>
                    <input
                      type="text"
                      value={shipping[f.key]}
                      onChange={e => setShipping(p => ({...p, [f.key]: e.target.value}))}
                      className="input-field"
                      required
                    />
                  </div>
                ))}
              </div>
              <button type="submit" className="btn-primary w-full mt-5 flex items-center justify-center gap-2">
                Continue to Payment <FiChevronRight />
              </button>
            </form>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="card p-6">
              <h3 className="font-display text-xl font-bold mb-5">Payment Method</h3>

              {/* Shipping Summary */}
              <div className="bg-gray-50 rounded-xl p-4 mb-5 text-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">Shipping to</span>
                  <button type="button" onClick={() => setStep(1)} className="text-accent text-xs hover:underline">Change</button>
                </div>
                <p className="text-gray-600">{shipping.name} • {shipping.phone}</p>
                <p className="text-gray-500">{shipping.street}, {shipping.city}, {shipping.state} - {shipping.pincode}</p>
              </div>

              <div className="space-y-3 mb-5">
                <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:border-accent transition-colors">
                  <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="accent-indigo-500" />
                  <span className="font-medium">Cash on Delivery</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={processing}
                className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3 disabled:opacity-60"
              >
                {processing ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Placing Order...</>
                ) : (
                  <><FiLock /> Place Order (₹{total.toLocaleString()})</>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="card p-5 h-fit sticky top-24">
          <h3 className="font-semibold mb-4">Order Summary</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
            {items.map(item => (
              <div key={item._id} className="flex gap-3 text-sm">
                <img src={item.image} alt={item.name} className="w-14 h-16 object-cover rounded-lg" />
                <div>
                  <p className="font-medium line-clamp-1">{item.name}</p>
                  {item.size && <p className="text-gray-500 text-xs">Size: {item.size}</p>}
                  <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                  <p className="font-semibold">₹{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
            <div className="flex justify-between text-gray-600"><span>Shipping</span><span className={shipFee===0?'text-green-600':''}>{shipFee===0?'FREE':`₹${shipFee}`}</span></div>
            <div className="flex justify-between text-gray-600"><span>GST</span><span>₹{tax.toLocaleString()}</span></div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100">
              <span>Total</span><span className="text-accent">₹{total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
