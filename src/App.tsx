import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { trackPageView } from './services/analytics';
import { AnnouncementBar } from './components/layout/AnnouncementBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CustomCursor } from './components/layout/CustomCursor';
import { ScrollProgress } from './components/layout/ScrollProgress';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { AuthModal } from './components/auth/AuthModal';

import { Home } from './pages/Home';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetail } from './pages/ProductDetail';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { SustainabilityPage } from './pages/SustainabilityPage';
import { FAQPage } from './pages/FAQPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ProfilePage } from './pages/ProfilePage';
import { WishlistPage } from './pages/WishlistPage';
import { StaticPolicyPage } from './pages/StaticPolicyPage';
import { SupportPage } from './pages/SupportPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { NotFoundPage } from './pages/NotFoundPage';
import { AnalysisPage } from './pages/AnalysisPage';

import { Toaster } from 'react-hot-toast';
import { isPremium } from './ab/variant';
import { PremiumAnnouncement, PremiumFooter, PremiumNavbar } from './ab/PremiumChrome';
import { useUiStore } from './store/useUiStore';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  const authOpen = useUiStore((s) => s.authOpen);
  const checkoutOpen = useUiStore((s) => s.checkoutOpen);
  const openAuth = useUiStore((s) => s.openAuth);
  const closeAuth = useUiStore((s) => s.closeAuth);
  const closeCheckout = useUiStore((s) => s.closeCheckout);

  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  return (
    <div className={isPremium ? 'min-h-screen bg-white text-[#1d1d1f] flex flex-col' : 'min-h-screen bg-[#09090B] text-white flex flex-col font-inter'}>
      <ScrollToTop />
      {!isPremium && <CustomCursor />}
      {!isPremium && <ScrollProgress />}
      
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: isPremium
            ? {
                background: '#ffffff',
                color: '#1d1d1f',
                border: '1px solid #d2d2d7',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '500',
              }
            : {
                background: '#121215',
                color: '#FFFFFF',
                border: '1px solid #27272A',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600',
              },
        }}
      />

      {!isAdminPath && (isPremium ? <PremiumAnnouncement /> : <AnnouncementBar />)}
      {!isAdminPath && (isPremium ? <PremiumNavbar onOpenAuthModal={openAuth} /> : <Navbar onOpenAuthModal={openAuth} />)}

      <div className="flex-1">{children}</div>

      {!isAdminPath && (isPremium ? <PremiumFooter /> : <Footer />)}

      {/* Global Drawers & Modals */}
      <CartDrawer />
      <CheckoutModal isOpen={checkoutOpen} onClose={closeCheckout} />
      <AuthModal isOpen={authOpen} onClose={closeAuth} />
    </div>
  );
};

export function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/sustainability" element={<SustainabilityPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/order-tracking/:id" element={<OrderTrackingPage />} />
          <Route path="/orders" element={<ProfilePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/about" element={<StaticPolicyPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/contact" element={<SupportPage />} />
          <Route path="/policy/:type" element={<StaticPolicyPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
