import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout
import Navbar    from './components/layout/Navbar';
import Footer    from './components/layout/Footer';
import Chatbot   from './components/chatbot/Chatbot';

// Pages
import HomePage       from './pages/HomePage';
import ShopPage       from './pages/ShopPage';
import ProductPage    from './pages/ProductPage';
import CartPage       from './pages/CartPage';
import CheckoutPage   from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import LoginPage      from './pages/LoginPage';
import SignupPage     from './pages/SignupPage';
import DashboardPage  from './pages/DashboardPage';
import AdminPage      from './pages/AdminPage';
import AboutPage      from './pages/AboutPage';
import ContactPage    from './pages/ContactPage';
import NotFoundPage   from './pages/NotFoundPage';

// Route Guards
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute     from './routes/AdminRoute';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen flex flex-col bg-secondary font-body">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/"          element={<HomePage />} />
                <Route path="/shop"      element={<ShopPage />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/about"     element={<AboutPage />} />
                <Route path="/contact"   element={<ContactPage />} />
                <Route path="/login"     element={<LoginPage />} />
                <Route path="/signup"    element={<SignupPage />} />

                {/* Protected Routes */}
                <Route path="/cart"      element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
                <Route path="/checkout"  element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                <Route path="/order-success" element={<ProtectedRoute><OrderSuccessPage /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

                {/* Admin Routes */}
                <Route path="/admin"     element={<AdminRoute><AdminPage /></AdminRoute>} />

                {/* 404 */}
                <Route path="*"          element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
            <Chatbot />
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { fontFamily: 'DM Sans, sans-serif', fontSize: '14px' }
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
