import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';
import { useAuthStore } from './useAuthStore';
import { useUiStore } from './useUiStore';

interface WishlistState {
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlistIds: [],

      toggleWishlist: (productId) => {
        const current = get().wishlistIds;
        if (current.includes(productId)) {
          set({ wishlistIds: current.filter((id) => id !== productId) });
        } else {
          set({ wishlistIds: [...current, productId] });
        }
      },

      isInWishlist: (productId) => {
        if (!useAuthStore.getState().isAuthenticated) return false;
        return get().wishlistIds.includes(productId);
      },

      clearWishlist: () => set({ wishlistIds: [] }),
    }),
    {
      name: 'pavitra-wishlist-store-v2',
    }
  )
);

export function toggleWishlistWithAuth(productId: string) {
  if (!useAuthStore.getState().isAuthenticated) {
    toast.error('Sign in to save products to your wishlist.');
    useUiStore.getState().openAuth();
    return;
  }
  const already = useWishlistStore.getState().wishlistIds.includes(productId);
  useWishlistStore.getState().toggleWishlist(productId);
  toast.success(already ? 'Removed from wishlist' : 'Saved to wishlist');
}
