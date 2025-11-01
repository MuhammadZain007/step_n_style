import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/admin/AdminPage';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { ChatProvider } from './context/ChatContext';
import ProtectedRoute from './components/ProtectedRoute';
import ChatWidget from './components/ChatWidget';

const AppContent: React.FC = () => {
    const location = useLocation();
    const { user } = useAuth();

    React.useEffect(() => {
        // This is a workaround to make sure lucide icons are rendered on route change
        // In a real app with a proper build system, this would be handled differently.
        const timer = setTimeout(() => {
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }, 50);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    return (
        <div className="flex flex-col min-h-screen font-sans bg-brand-primary text-brand-secondary">
            <Header />
            <main className="flex-grow">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/products" element={<ProductListPage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route 
                      path="/admin" 
                      element={
                        <ProtectedRoute>
                          <AdminPage />
                        </ProtectedRoute>
                      } 
                    />
                </Routes>
            </main>
            {user && user.role === 'customer' && <ChatWidget />}
            <Footer />
        </div>
    );
};


const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppProvider>
        <CartProvider>
            <ChatProvider>
              <HashRouter>
                <AppContent />
              </HashRouter>
            </ChatProvider>
        </CartProvider>
      </AppProvider>
    </AuthProvider>
  );
};

export default App;