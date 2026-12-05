import React, { useState } from 'react';
import { useCartStore } from '../store/useCartStore';
import { Minus, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface PremiumCartProps {
  onProceedCheckout: () => void;
}

export const PremiumCart: React.FC<PremiumCartProps> = ({ onProceedCheckout }) => {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    removeFromCart,
    updateQuantity,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getDiscount,
    getShipping,
    getTax,
    getTotal,
  } = useCartStore();
  const [couponInput, setCouponInput] = useState('');

  if (!isCartOpen) return null;

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const shipping = getShipping();
  const tax = getTax();
  const total = getTotal();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput) return;
    const res = applyCoupon(couponInput);
    if (res.success) {
      toast.success(res.message);
      setCouponInput('');
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      <button aria-label="Close bag" className="absolute inset-0 bg-black/30" onClick={() => setCartOpen(false)} />
      <aside className="absolute top-0 right-0 h-full w-full max-w-md bg-white text-[#1d1d1f] shadow-xl flex flex-col">
        <div className="px-6 h-14 flex items-center justify-between border-b border-[#d2d2d7]">
          <h2 className="text-base font-semibold">Bag</h2>
          <button onClick={() => setCartOpen(false)} aria-label="Close"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <p className="text-sm text-[#86868b] py-16 text-center">Your bag is empty.</p>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="flex gap-4 py-3 border-b border-[#d2d2d7]">
                <img src={item.product.coverImage} alt="" className="w-16 h-16 object-contain bg-[#f5f5f7] rounded-lg" />
                <div className="flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="text-sm font-medium">{item.product.name}</p>
                    <button onClick={() => removeFromCart(item.product.id)} className="text-xs text-[#86868b]">Remove</button>
                  </div>
                  <p className="text-sm text-[#86868b]">₹{item.product.price.toLocaleString('en-IN')}</p>
                  <div className="flex items-center gap-3 mt-2 text-sm">
                    <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} aria-label="Decrease"><Minus className="w-3 h-3" /></button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} aria-label="Increase"><Plus className="w-3 h-3" /></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#d2d2d7] space-y-3 text-sm">
            {appliedCoupon ? (
              <div className="flex justify-between text-[#0071e3]">
                <span>{appliedCoupon.code} applied</span>
                <button onClick={removeCoupon}>Remove</button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon"
                  className="flex-1 border border-[#d2d2d7] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#0071e3]"
                />
                <button type="submit" className="text-sm text-[#0071e3]">Apply</button>
              </form>
            )}
            <div className="flex justify-between text-[#86868b]"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
            {discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−₹{discount.toLocaleString('en-IN')}</span></div>}
            <div className="flex justify-between text-[#86868b]"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
            <div className="flex justify-between text-[#86868b]"><span>GST 18%</span><span>₹{tax.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-base font-semibold"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>
            <button
              onClick={() => {
                setCartOpen(false);
                onProceedCheckout();
              }}
              className="ab-buy w-full"
            >
              Check out
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
