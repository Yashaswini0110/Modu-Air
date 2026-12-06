import { create } from 'zustand';
import toast from 'react-hot-toast';
import { useAuthStore } from './useAuthStore';

interface UiState {
  authOpen: boolean;
  checkoutOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  authOpen: false,
  checkoutOpen: false,
  openAuth: () => set({ authOpen: true }),
  closeAuth: () => set({ authOpen: false }),
  openCheckout: () => set({ checkoutOpen: true }),
  closeCheckout: () => set({ checkoutOpen: false }),
}));

export function proceedToCheckout(closeCart: () => void) {
  closeCart();
  if (!useAuthStore.getState().isAuthenticated) {
    toast.error('Sign in first. Payment and the UPI QR open only after your details are entered.');
    useUiStore.getState().openAuth();
    return;
  }
  useUiStore.getState().openCheckout();
}
