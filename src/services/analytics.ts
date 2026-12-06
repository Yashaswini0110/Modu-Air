import type { Product, CartItem, Order } from '../types';
import { AB_EXPERIMENT, isPremium } from '../ab/variant';
import posthog, { isPostHogConfigured } from '../posthog';

const checkoutLogger = posthog.logger;

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

export const GA_MEASUREMENT_ID = 'G-7ZHY9S6YYJ';

// Helper to safely invoke gtag
export const gtag = (...args: any[]) => {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag(...args);
  } else if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(args);
  }
};

// Dispatch event with debug_mode for instant Realtime/DebugView visibility
export const sendEvent = (eventName: string, params: Record<string, any> = {}) => {
  const payload = {
    ...params,
    debug_mode: true,
    ...(isPremium
      ? { ab_experiment: AB_EXPERIMENT, ab_variant: 'premium' }
      : {}),
  };
  gtag('event', eventName, payload);
  if (typeof window !== 'undefined') {
    console.log(
      `%c[GA4 Analytics] 🎯 ${eventName}`,
      'color: #D7FF2F; background: #09090B; font-weight: bold; padding: 3px 8px; border-radius: 4px; border: 1px solid #27272A;',
      payload
    );
  }
};

// 1. Page View tracking (crucial for SPAs)
export const trackPageView = (path: string, title?: string) => {
  sendEvent('page_view', {
    page_path: path,
    page_location: typeof window !== 'undefined' ? window.location.href : '',
    page_title: title || (typeof document !== 'undefined' ? document.title : ''),
  });
};

// 2. View Product Detail (Funnel Step: view_item)
export const trackViewItem = (product: Product) => {
  sendEvent('view_item', {
    currency: 'INR',
    value: product.price,
    items: [
      {
        item_id: product.id,
        item_name: product.name,
        item_category: product.category,
        price: product.price,
        quantity: 1,
      },
    ],
  });
};

// 3. Add To Cart (Funnel Step: add_to_cart)
export const trackAddToCart = (product: Product, quantity: number = 1) => {
  const value = product.price * quantity;

  sendEvent('add_to_cart', {
    currency: 'INR',
    value,
    items: [
      {
        item_id: product.id,
        item_name: product.name,
        item_category: product.category,
        price: product.price,
        quantity,
      },
    ],
  });
  if (isPostHogConfigured) {
    posthog.capture('product_added_to_cart', {
      product_id: product.id,
      product_category: product.category,
      quantity,
      value,
      currency: 'INR',
    });
  }
};

// 4. Begin Checkout (Funnel Step: begin_checkout)
export const trackBeginCheckout = (items: CartItem[], total: number) => {
  sendEvent('begin_checkout', {
    currency: 'INR',
    value: total,
    items: items.map((item) => ({
      item_id: item.product.id,
      item_name: item.product.name,
      item_category: item.product.category,
      price: item.product.price,
      quantity: item.quantity,
    })),
  });
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  if (isPostHogConfigured) {
    posthog.capture('checkout_started', {
      item_count: itemCount,
      value: total,
      currency: 'INR',
    });
    checkoutLogger.info('checkout_started', {
      item_count: itemCount,
      value: total,
      currency: 'INR',
    });
  }
};

// 5. Purchase Confirmation (Funnel Step: purchase)
export const trackPurchase = (order: Order) => {
  sendEvent('purchase', {
    transaction_id: order.id,
    value: order.total,
    currency: 'INR',
    tax: order.tax || 0,
    shipping: order.shippingFee || 0,
    items: order.items.map((item) => ({
      item_id: item.product.id,
      item_name: item.product.name,
      item_category: item.product.category,
      price: item.product.price,
      quantity: item.quantity,
    })),
  });
  const itemCount = order.items.reduce((count, item) => count + item.quantity, 0);

  if (isPostHogConfigured) {
    posthog.capture('purchase_completed', {
      order_id: order.id,
      item_count: itemCount,
      value: order.total,
      currency: 'INR',
      payment_method: order.paymentMethod,
    });
    checkoutLogger.info('checkout_completed', {
      order_id: order.id,
      item_count: itemCount,
      value: order.total,
      currency: 'INR',
      payment_method: order.paymentMethod,
    });
  }
};
