import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';
import { Heart, Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { FaFacebook, FaInstagram, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import toast from 'react-hot-toast';

const links = [
  { name: 'Products', path: '/products' },
  { name: 'How it works', path: '/how-it-works' },
  { name: 'Sustainability', path: '/sustainability' },
  { name: 'About', path: '/about' },
  { name: 'Support', path: '/support' },
];

export const PremiumAnnouncement: React.FC = () => {
  const { cms } = useProductStore();
  if (!cms.announcementActive || !cms.announcementText) return null;

  return (
    <div className="bg-[#f5f5f7] text-[#1d1d1f] text-xs text-center py-2 px-4">
      <span>{cms.announcementText}</span>
      {cms.announcementLink && (
        <Link to={cms.announcementLink} className="ab-link ml-2 text-xs">
          Shop
        </Link>
      )}
    </div>
  );
};

export const PremiumNavbar: React.FC<{ onOpenAuthModal?: () => void }> = ({ onOpenAuthModal }) => {
  const [open, setOpen] = useState(false);
  const { cart, setCartOpen } = useCartStore();
  const { wishlistIds } = useWishlistStore();
  const { user, isAuthenticated, isAdmin } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const count = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-[#d2d2d7]">
      <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between gap-4">
        <Link to="/" className="text-[#1d1d1f] text-sm font-semibold tracking-tight shrink-0">
          Pavitra
        </Link>

        <nav className="hidden lg:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-xs ${location.pathname === link.path ? 'text-[#1d1d1f]' : 'text-[#86868b] hover:text-[#1d1d1f]'}`}
            >
              {link.name}
            </Link>
          ))}
          {isAdmin && (
            <Link to="/admin" className="text-xs text-[#0071e3]">
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            to="/wishlist"
            className="relative p-2 text-[#1d1d1f] hidden sm:block"
            title="Wishlist"
            onClick={(event) => {
              if (isAuthenticated) return;
              event.preventDefault();
              toast.error('Sign in to use your wishlist.');
              onOpenAuthModal?.();
            }}
          >
            <Heart className="w-4 h-4" />
            {isAuthenticated && wishlistIds.length > 0 && (
              <span className="absolute top-0 right-0 text-[10px] text-[#0071e3]">{wishlistIds.length}</span>
            )}
          </Link>
          {isAuthenticated ? (
            <button onClick={() => navigate('/profile')} className="p-2 text-[#1d1d1f]" title={user?.name || 'Account'}>
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="w-4 h-4 rounded-full object-cover" />
              ) : (
                <UserIcon className="w-4 h-4" />
              )}
            </button>
          ) : (
            <button onClick={onOpenAuthModal} className="text-xs text-[#0071e3] px-2">
              Sign in
            </button>
          )}
          <button onClick={() => setCartOpen(true)} className="relative p-2 text-[#1d1d1f]" title="Bag">
            <ShoppingBag className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#0071e3] text-white text-[10px] flex items-center justify-center">
              {count}
            </span>
          </button>
          <button onClick={() => setOpen(!open)} className="lg:hidden p-2 text-[#1d1d1f]" aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#d2d2d7] bg-white px-6 py-4 space-y-3">
          {links.map((link) => (
            <Link key={link.path} to={link.path} onClick={() => setOpen(false)} className="block text-sm text-[#1d1d1f]">
              {link.name}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
};

export const PremiumFooter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Enter a valid email address');
      return;
    }
    setSubscribed(true);
    toast.success('Subscribed.');
    setEmail('');
  };

  return (
    <footer className="bg-[#f5f5f7] text-[#86868b] text-xs">
      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="space-y-2 col-span-2 md:col-span-1">
          <p className="text-[#1d1d1f] text-sm">Pavitra</p>
          <p>Smart, sustainable products that improve lives without costing the Earth.</p>
          <div className="flex gap-3 pt-2 text-[#1d1d1f]">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebook /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="X"><FaXTwitter /></a>
            <a href="https://youtu.be/U9x9-w-o8iM?si=UD7ywBn7y0J3wXZZ" target="_blank" rel="noreferrer" aria-label="YouTube"><FaYoutube /></a>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[#1d1d1f]">Shop</p>
          <Link to="/products" className="block hover:underline">Products</Link>
          <Link to="/how-it-works" className="block hover:underline">How it works</Link>
          <Link to="/sustainability" className="block hover:underline">Sustainability</Link>
          <Link to="/orders" className="block hover:underline">Track order</Link>
        </div>
        <div className="space-y-2">
          <p className="text-[#1d1d1f]">Help</p>
          <Link to="/faq" className="block hover:underline">FAQs</Link>
          <Link to="/policy/shipping" className="block hover:underline">Shipping</Link>
          <Link to="/policy/refund" className="block hover:underline">Returns</Link>
          <Link to="/policy/warranty" className="block hover:underline">Warranty</Link>
          <Link to="/contact" className="block hover:underline">Contact</Link>
        </div>
        <div className="space-y-2">
          <p className="text-[#1d1d1f]">Updates</p>
          {subscribed ? (
            <p className="text-[#1d1d1f]">You are subscribed.</p>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full bg-white border border-[#d2d2d7] rounded-lg px-3 py-2 text-[#1d1d1f] outline-none focus:border-[#0071e3]"
              />
              <button type="submit" className="ab-buy text-xs py-2">Subscribe</button>
            </form>
          )}
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-6 pb-8 flex flex-wrap gap-4 justify-between">
        <p>Copyright 2026 Pavitra Innovations.</p>
        <div className="flex gap-4">
          <Link to="/policy/privacy" className="hover:underline">Privacy</Link>
          <Link to="/policy/terms" className="hover:underline">Terms</Link>
        </div>
      </div>
    </footer>
  );
};
