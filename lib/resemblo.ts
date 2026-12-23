// Resemblo, Coelor's own product (AI search for WooCommerce stores): its prices and limits, one place (owner, 2026-12-24).
// Per store and per month, in US dollars, with a free trial first. This is not the custom builds' offer ($500 per
// connection, paid once: lib/offer.ts); the two are never mixed. The app applies the same numbers itself
// (shop-ai-plugin, packages/core/src: plans.ts, and manual-billing.ts for the 7 days): change
// them there first, then here. The homepage section (components/home/Resemblo.tsx) shows them from here, and the copy in
// data/site-content.json names no amount: lib/offer.test.mts checks both. Pure (no "@/"), so node --test can run it.

export const RESEMBLO = {
  name: "Resemblo",
  currency: "USD",
  trialDays: 7,
  plans: [
    { key: "starter", name: "Starter", perMonth: 35, products: 1_000, photoSearches: 2_000 },
    { key: "growth", name: "Growth", perMonth: 129, products: 10_000, photoSearches: 10_000 },
    { key: "pro", name: "Pro", perMonth: 250, products: 50_000, photoSearches: 50_000 },
  ],
} as const;

/** The most products a plan covers; above it we agree on a price per store. */
export const MOST_PRODUCTS = Math.max(...RESEMBLO.plans.map((p) => p.products));

/** 10000 → "10,000" */
export const count = (n: number) => n.toLocaleString("en-US");
