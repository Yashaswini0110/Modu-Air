export const AB_EXPERIMENT = 'premium_ui_v1';

export const isPremium = import.meta.env.VITE_AB_VARIANT === 'premium';

export const abVariant = isPremium ? 'premium' : 'control';
