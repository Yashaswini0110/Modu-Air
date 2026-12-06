/**
 * Uploads a labeled simulated demonstration to PostHog.
 * Tries a 12-week historical import first. If that is rejected, sends a new
 * short window with timestamps inside the accepted period. Does not restamp
 * the rejected events.
 */
import crypto from 'crypto';
import fs from 'fs';
import https from 'https';

const TOKEN = process.env.VITE_POSTHOG_KEY;
const HOST = 'us.i.posthog.com';
if (!TOKEN) {
  console.error('Set VITE_POSTHOG_KEY');
  process.exit(1);
}

const EXPERIMENT = 'premium_ui_v1';
const SOURCE = 'simulated_demonstration';
const CONTROL = 180;
const PREMIUM = 420;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function uuid() {
  return crypto.randomUUID();
}

function iso(ms) {
  return new Date(ms).toISOString();
}

function buildJourneys(startMs, weekMs, weeks) {
  const events = [];
  const variants = [
    { name: 'control', count: CONTROL, view: 0.72, cart: 0.28, checkout: 0.55, purchase: 0.35, ret: 0.55 },
    { name: 'premium', count: PREMIUM, view: 0.84, cart: 0.46, checkout: 0.7, purchase: 0.48, ret: 0.72 },
  ];
  for (const variant of variants) {
    for (let n = 1; n <= variant.count; n++) {
      const id = String(n).padStart(3, '0');
      const distinctId = `sim_${variant.name}_${id}`;
      const label = `Simulated ${variant.name === 'control' ? 'Control' : 'Premium'} ${id}`;
      const rng = mulberry32(n * 1000 + (variant.name === 'premium' ? 17 : 3));
      const firstWeek = Math.floor(rng() * Math.min(3, weeks));
      const stopEarly = rng() < 0.4;
      const lastWeek = stopEarly ? Math.min(weeks - 1, firstWeek + Math.floor(rng() * Math.max(1, weeks - 3))) : weeks - 1;
      let setSent = false;
      for (let week = firstWeek; week <= lastWeek && week < weeks; week++) {
        if (week > firstWeek && rng() > variant.ret) continue;
        const steps = ['page_view'];
        if (rng() < variant.view) steps.push('view_item');
        if (steps.includes('view_item') && rng() < variant.cart) steps.push('add_to_cart');
        if (steps.includes('add_to_cart') && rng() < variant.checkout) steps.push('begin_checkout');
        if (steps.includes('begin_checkout') && rng() < variant.purchase) steps.push('purchase');
        const duration = Math.round(90 + rng() * 480);
        const begin = startMs + week * weekMs + Math.floor(rng() * (weekMs * 0.7));
        const sessionId = `${distinctId}_w${week}`;
        steps.forEach((event, index) => {
          const at = begin + Math.round((duration * 1000 * index) / steps.length);
          const properties = {
            distinct_id: distinctId,
            $session_id: sessionId,
            $ignore_sent_at: true,
            data_source: SOURCE,
            ab_variant: variant.name,
            ab_experiment: EXPERIMENT,
            session_duration_seconds: duration,
          };
          if (!setSent) {
            properties.$set = {
              demo_label: label,
              ab_variant: variant.name,
              ab_experiment: EXPERIMENT,
              data_source: SOURCE,
            };
            setSent = true;
          }
          events.push({
            event,
            distinct_id: distinctId,
            timestamp: iso(at),
            properties,
          });
        });
      }
    }
  }
  return events;
}

function postBatch(events, historical) {
  const body = JSON.stringify({
    api_key: TOKEN,
    historical_migration: historical,
    batch: events,
  });
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: HOST,
        path: '/batch/',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => resolve({ status: res.statusCode, body: data }));
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function upload(events, historical) {
  const size = 80;
  let ok = 0;
  for (let i = 0; i < events.length; i += size) {
    const slice = events.slice(i, i + size);
    const res = await postBatch(slice, historical);
    if (res.status !== 200) {
      return { ok: false, status: res.status, body: res.body, sent: ok };
    }
    ok += slice.length;
  }
  return { ok: true, sent: ok };
}

const historicalStart = Date.parse('2026-09-10T04:30:00.000Z');
const week = 7 * 24 * 60 * 60 * 1000;
const historical = buildJourneys(historicalStart, week, 12);
const probe = await postBatch(historical.slice(0, 2), true);
let chosen = historical;
let mode = 'historical_12_weeks';
let rangeStart = historical[0].timestamp;
let rangeEnd = historical[historical.length - 1].timestamp;

if (probe.status !== 200) {
  const recentStart = Date.now() - 36 * 60 * 60 * 1000;
  chosen = buildJourneys(recentStart, 12 * 60 * 60 * 1000, 3);
  mode = 'recent_accepted_window';
  rangeStart = chosen[0].timestamp;
  rangeEnd = chosen[chosen.length - 1].timestamp;
  console.log(`Historical probe HTTP ${probe.status}. Using a new recent window. Not restamping the old events.`);
  console.log(probe.body.slice(0, 400));
} else {
  console.log('Historical probe accepted by the capture endpoint.');
}

const result = await upload(probe.status === 200 ? chosen.slice(2) : chosen, probe.status === 200);
const report = {
  mode,
  captureStatus: result.status || 200,
  accepted: result.ok,
  eventsSent: (probe.status === 200 ? 2 : 0) + (result.sent || 0),
  rangeStart,
  rangeEnd,
  body: result.body || probe.body,
};
fs.writeFileSync('scripts/demo-upload-report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (!result.ok) process.exit(1);
