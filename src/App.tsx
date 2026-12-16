import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import StorePage from '@/pages/StorePage';
import SignInPage from '@/pages/SignInPage';
import CheckoutPage from '@/pages/CheckoutPage';
import OrderConfirmedPage from '@/pages/OrderConfirmedPage';
import { useState } from 'react';

function StoreRoute() {
  const [view, setView] = useState<'home' | 'orders'>('home');
  const navigate = useNavigate();
  return (
    <StorePage
      view={view}
      onNavigate={setView}
      onCheckout={() => navigate('/checkout')}
    />
  );
}

function SignInRoute() {
  const navigate = useNavigate();
  return (
    <SignInPage
      onSuccess={() => navigate('/checkout')}
      onBack={() => navigate('/')}
    />
  );
}

function CheckoutGuard() {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen bg-stone-50 flex items-center justify-center text-stone-500 text-sm">Loading…</div>;
  }
  if (!user) return <Navigate to="/signin" replace />;
  return <CheckoutPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route path="/" element={<StoreRoute />} />
          <Route path="/orders" element={<StoreRoute />} />
          <Route path="/signin" element={<SignInRoute />} />
          <Route path="/checkout" element={<CheckoutGuard />} />
          <Route path="/order-confirmed" element={<OrderConfirmedPage />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
