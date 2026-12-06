import posthog from 'posthog-js';
import { AB_EXPERIMENT, abVariant } from '../ab/variant';

const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const host = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com';

export function initPostHog() {
  if (!key || typeof window === 'undefined') return;
  posthog.init(key, {
    api_host: host,
    capture_pageview: false,
    autocapture: false,
    capture_pageleave: true,
    persistence: 'localStorage',
  });
  posthog.register({
    ab_experiment: AB_EXPERIMENT,
    ab_variant: abVariant,
    data_source: 'genuine',
  });
}

export function captureGenuine(event: string, properties: Record<string, unknown> = {}) {
  if (!key || typeof window === 'undefined') return;
  posthog.capture(event, {
    ...properties,
    ab_experiment: AB_EXPERIMENT,
    ab_variant: abVariant,
    data_source: 'genuine',
  });
}
