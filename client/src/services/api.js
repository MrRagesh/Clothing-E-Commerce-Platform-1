import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ────────────────────────────────────────────────────
export const authAPI = {
  register:        (data) => API.post('/auth/register', data),
  login:           (data) => API.post('/auth/login', data),
  getMe:           ()     => API.get('/auth/me'),
  updateProfile:   (data) => API.put('/auth/me', data),
  changePassword:  (data) => API.put('/auth/change-password', data),
  toggleWishlist:  (id)   => API.post(`/auth/wishlist/${id}`),
};

// ── Products ────────────────────────────────────────────────
export const productAPI = {
  getAll:    (params) => API.get('/products', { params }),
  getOne:    (id)     => API.get(`/products/${id}`),
  getRelated:(id)     => API.get(`/products/${id}/related`),
  addReview: (id, data) => API.post(`/products/${id}/review`, data),
  create:    (data)   => API.post('/products', data),
  update:    (id, data) => API.put(`/products/${id}`, data),
  delete:    (id)     => API.delete(`/products/${id}`),
};

// ── Cart ────────────────────────────────────────────────────
export const cartAPI = {
  get:    ()          => API.get('/cart'),
  add:    (data)      => API.post('/cart', data),
  update: (itemId, qty) => API.put(`/cart/${itemId}`, { quantity: qty }),
  remove: (itemId)    => API.delete(`/cart/${itemId}`),
  clear:  ()          => API.delete('/cart/clear'),
};

// ── Orders ──────────────────────────────────────────────────
export const orderAPI = {
  create:     (data)  => API.post('/orders', data),
  getMine:    ()      => API.get('/orders'),
  getOne:     (id)    => API.get(`/orders/${id}`),
  getAll:     (params)=> API.get('/orders/admin/all', { params }),
  updateStatus:(id, data) => API.put(`/orders/${id}/status`, data),
};



// ── Admin ───────────────────────────────────────────────────
export const adminAPI = {
  getStats:   ()          => API.get('/admin/stats'),
  getUsers:   (params)    => API.get('/admin/users', { params }),
  toggleUser: (id)        => API.put(`/admin/users/${id}/toggle`),
  seed:       ()          => API.post('/admin/seed'),
};

// ── Chatbot ─────────────────────────────────────────────────
export const chatbotAPI = {
  chat: (message) => API.post('/chatbot', { message }),
};

export default API;
