import React from 'react';
import { POSTHOG_DASHBOARD } from '../data/posthogDashboard';

const rows = [
  ['Genuine website visits', 'data_source = genuine', 'Created when someone uses the live shop.'],
  ['Simulated demonstration', 'data_source = simulated_demonstration', 'Labeled series sim_control_001 and sim_premium_001. Not customers.'],
];

export const AnalysisPage: React.FC = () => {
  return (
    <main className="mx-auto w-full max-w-3xl bg-white px-6 py-16 text-[#1d1d1f]">
      <p className="text-sm text-[#86868b]">premium_ui_v1</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Analysis</h1>
      <p className="mt-4 text-lg text-[#424245]">
        PostHog is the board for this test. This page only names the filter that keeps the demonstration separate from live visits.
      </p>

      <section className="mt-10 rounded-2xl border border-[#d2d2d7] bg-white p-6">
        <h2 className="text-xl font-semibold">PA EXAM</h2>
        <p className="mt-2 text-[#424245]">{POSTHOG_DASHBOARD.summary}</p>
        <a className="mt-4 inline-block text-[#0071e3]" href={POSTHOG_DASHBOARD.url}>
          Open PA EXAM
        </a>
      </section>

      <section className="mt-6 rounded-2xl border border-[#d2d2d7] bg-white p-6">
        <h2 className="text-xl font-semibold">Live shop</h2>
        <p className="mt-2 text-[#424245]">
          Real visits from both sites. In PostHog, open Dashboards, then Live shop. The filter is data_source = genuine. Premium and control are the two rows.
        </p>
        <a className="mt-4 inline-block text-[#0071e3]" href={POSTHOG_DASHBOARD.liveUrl}>
          Open Live shop
        </a>
      </section>

      <section className="mt-6 rounded-2xl border border-[#d2d2d7] bg-white p-6">
        <h2 className="text-xl font-semibold">How to tell the two sets apart</h2>
        <ul className="mt-4 space-y-4">
          {rows.map(([title, filter, note]) => (
            <li key={filter}>
              <p className="font-medium">{title}</p>
              <p className="font-mono text-sm text-[#0071e3]">{filter}</p>
              <p className="text-[#424245]">{note}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
};
