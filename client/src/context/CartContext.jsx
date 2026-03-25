import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart,    setCart]    = useState({ items: [], totalPrice: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) { setCart({ items: [], totalPrice: 0 }); return; }
    try {
      setLoading(true);
      const res = await cartAPI.get();
      setCart(res.data.cart);
    } catch (err) {
      console.error('Cart fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, size, quantity = 1) => {
    if (!user) { toast.error('Please login to add items to cart'); return; }
    try {
      const res = await cartAPI.add({ productId, size, quantity });
      setCart(res.data.cart);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add to cart');
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const res = await cartAPI.update(itemId, quantity);
      setCart(res.data.cart);
    } catch (err) {
      toast.error('Could not update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const res = await cartAPI.remove(itemId);
      setCart(res.data.cart);
      toast.success('Item removed');
    } catch (err) {
      toast.error('Could not remove item');
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clear();
      setCart({ items: [], totalPrice: 0 });
    } catch (err) {
      console.error('Clear cart error:', err);
    }
  };

  const cartCount = cart.items?.reduce((acc, i) => acc + i.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateQuantity, removeItem, clearCart, fetchCart, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
