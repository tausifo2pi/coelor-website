// node --test lib/site-guard.test.mts
// The public pages (homepage, /pricing, nav, footer, legal pages) keep the site's hard rules:
// - no link to the email-only pages (/demo, /case-studies): they are reached from our emails only;
// - no competitor or connector-tool names (compare by category: "monthly apps", "DIY automation tools", "freelancers");
// - our own product is "Resemblo", never "Resemble", and claims only what it does (owner, 2026-12-24): early access, for
//   WooCommerce stores only (no word about Shopify), no sales promises, no numbers but its plans (lib/resemblo.ts), no
//   "exact match";
// - the menu, the nav and the footer lead to sections and pages that exist, and every picture of the section is there;
// - search basics: homepage title ≤ 60 and description ≤ 155 characters, legal pages linked in the footer and indexable,
//   the sitemap lists public pages only.
// New files in components/home and components/pricing are checked automatically.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { PREFILL } from "./offer.ts";

const root = new URL("../", import.meta.url);
const read = (rel: string) => readFileSync(new URL(rel, root), "utf8");
const has = (rel: string) => existsSync(new URL(rel, root));
const dir = (rel: string) => (has(rel) ? readdirSync(new URL(`${rel}/`, root)).filter((f) => /\.(tsx?|json)$/.test(f)).map((f) => `${rel}/${f}`) : []);

const PUBLIC = [
  "data/site-content.json",
  "data/pricing.json",
  "app/page.tsx",
  "app/layout.tsx",
  "app/sitemap.ts",
  "app/pricing/page.tsx",
  "app/privacy/page.tsx",
  "app/terms/page.tsx",
  "app/api/contact/route.ts",
  "app/api/contact/template.ts",
  "components/Navbar.tsx",
  "components/ProductsMenu.tsx",
  "components/Footer.tsx",
  "components/Contact.tsx",
  "components/ContactForm.tsx",
  "components/LegalPage.tsx",
  "components/Hero.tsx",
  "components/Integrations.tsx",
  "components/Process.tsx",
  "components/Faq.tsx",
  "lib/seo.ts",
  "lib/resemblo.ts",
  "lib/contact.ts",
  ...dir("components/home"),
  ...dir("components/pricing"),
].filter(has);

// Names from the rebuild brief (2026-10-11). Words that are also plain English ("Trunk", "Make", "Stock Sync") only
// count in their brand spelling.
const COMPETITORS: [string, RegExp][] = [
  ["ChannelEngine", /channel\s?engine/i],
  ["Sellbrite", /sellbrite/i],
  ["Linnworks", /linnworks/i],
  ["BaseLinker", /base\s?linker/i],
  ["Codisto", /codisto/i],
  ["Lengow", /lengow/i],
  ["Channable", /channable/i],
  ["Veeqo", /veeqo/i],
  ["Sumtracker", /sumtracker/i],
  ["Trunk", /\bTrunk\b/],
  ["Syncio", /syncio/i],
  ["Stock Sync", /\bStock Sync\b/],
  ["Copyt", /\bcopyt\b/i],
  ["ConsignR", /consignr/i],
  ["Zapier", /zapier/i],
  ["Make", /\bMake\.com\b|\bMake \(formerly|\bintegromat\b/i],
  ["Celigo", /celigo/i],
  ["n8n", /\bn8n\b/i],
  ["IFTTT", /\bifttt\b/i],
  ["Workato", /workato/i],
  ["Pabbly", /pabbly/i],
];

test("the public files exist (the guard reads the real pages)", () => {
  for (const f of ["data/site-content.json", "data/pricing.json", "app/page.tsx", "app/pricing/page.tsx", "components/Footer.tsx", "components/ProductsMenu.tsx", "components/home/Resemblo.tsx", "lib/resemblo.ts", "lib/contact.ts"]) {
    assert.ok(PUBLIC.includes(f), `${f} is missing`);
  }
});

test("no links to /demo or /case-studies on public pages", () => {
  // a path in quotes or backticks ("/demo…", '/case-studies…', `/demo…`) or a full coelor.com URL to one
  const link = /["'`]\/(?:demo|case-studies)\b|coelor\.com\/(?:demo|case-studies)\b/;
  for (const f of PUBLIC) {
    const src = read(f);
    const hit = src.split("\n").find((line) => link.test(line));
    assert.equal(hit, undefined, `${f} links to an email-only page: ${hit?.trim()}`);
  }
});

test("no competitor or connector-tool names on public pages", () => {
  for (const f of PUBLIC) {
    const src = read(f);
    for (const [name, re] of COMPETITORS) {
      const hit = src.split("\n").find((line) => re.test(line));
      assert.equal(hit, undefined, `${f} names ${name}: ${hit?.trim()}`);
    }
  }
});

test("our product is called Resemblo, and nothing promises an exact match", () => {
  // "products that resemble each other" is English; the capital, or "resemble AI search", is the wrong name
  const wrong: [string, RegExp][] = [
    ["the wrong name (it is Resemblo)", /\bResemble\b|\bRESEMBLE\b/],
    ["the wrong name (it is Resemblo)", /\bresemble\s+(?:ai|app|search|plugin)\b/i],
    ["\"exact match\"", /\bexact(?:ly)?[\s-]+match/i],
  ];
  for (const f of PUBLIC) {
    for (const [what, re] of wrong) {
      const hit = read(f).split("\n").find((line) => re.test(line));
      assert.equal(hit, undefined, `${f} has ${what}: ${hit?.trim()}`);
    }
  }
});

test("the Resemblo section claims only what Resemblo does", () => {
  const { resemblo, products, contact, faq } = JSON.parse(read("data/site-content.json"));
  const { num, ...block } = resemblo;
  const answers = faq.items.filter((x: { q: string }) => /resemblo/i.test(x.q));
  assert.equal(answers.length, 1, "one question about Resemblo");
  const copy = JSON.stringify([block, products, contact.resemblo, contact.next.resemblo, answers]);

  assert.match(copy, /early access/i);
  assert.match(block.access.body, /not in the WordPress plugin directory yet/i, "said until it is: change this line and the copy together");
  assert.doesNotMatch(copy, /install now|add to (?:your )?(?:store|cart)|download|available (?:on|in|at) the/i, "it cannot be installed yet");

  // for WooCommerce stores only: the menu, the section, the question and the form say so, and no other platform is named
  for (const [where, text] of [["menu", products.items[0].line], ["section", block.platform], ["FAQ", answers[0].a]]) assert.match(text, /for WooCommerce stores/i, where);
  assert.match(contact.resemblo.message, /WooCommerce store/);
  const code = ["components/home/Resemblo.tsx", "components/ProductsMenu.tsx", "lib/resemblo.ts", "lib/contact.ts"].map(read).join("\n");
  assert.doesNotMatch(copy + PREFILL.resemblo + code, /shopify|magento|bigcommerce|squarespace|\bwix\b/i, "Resemblo is for WooCommerce stores only");
  assert.doesNotMatch(copy, /coming soon|\bsoon\b|\bnext (?:up|platform)|is next|later this/i, "nothing announced");
  assert.doesNotMatch(copy, /revenue|uplift|conversion|(?:more|higher|extra|boost your|increase your|grow your) (?:sales|orders|revenue)|sell more/i, "no promise about sales");
  assert.doesNotMatch(copy, /trained (?:on|with) your/i);
  assert.doesNotMatch(copy, /jewel|\brings?\b|necklace|earring/i, "no jewelry as an example of a photo search");
  assert.doesNotMatch(copy, /trusted by|\brated\b|ratings?\b|\breviews?\b|\bcustomers\b|testimonial/i, "no invented customers or ratings");
  assert.doesNotMatch(copy, /\bengine\b|\bsync|—/i, "plain words, no em dash");
  assert.doesNotMatch(JSON.stringify(block), /\d/, "a number in this section comes from lib/resemblo.ts");
});

test("the menu, the nav and the footer lead somewhere", () => {
  const { products, nav, navCta, footer, resemblo } = JSON.parse(read("data/site-content.json"));
  assert.deepEqual(products.items.map((x: { label: string; href: string }) => [x.label, x.href]), [
    ["Resemblo AI search", "#resemblo"],
    ["Custom integrations", "#build"],
  ]);
  assert.ok(footer.links.some((x: { label: string; href: string }) => x.label === "Resemblo AI search" && x.href === "#resemblo"), "without JavaScript the footer is the way to it");
  const page = read("app/page.tsx");
  const ids = new Set(PUBLIC.filter((f) => f.startsWith("components/") && !f.startsWith("components/pricing/")).flatMap((f) => [...read(f).matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])));
  assert.match(page, /<PricingTeaser \/>\s*<Resemblo \/>\s*<Team \/>/, "after the prices of custom builds, before the team");
  for (const { href } of [...products.items, ...nav, navCta, ...footer.links, resemblo.access.cta] as { href: string }[]) {
    if (href.startsWith("#")) assert.ok(ids.has(href.slice(1)), `${href}: no such section on the homepage`);
    else assert.ok(has(`app${href}/page.tsx`), `${href}: no such page`);
  }
});

test("Resemblo's pictures: each one in the copy exists, none is left over", () => {
  const { demo } = JSON.parse(read("data/site-content.json")).resemblo;
  const used = [...JSON.stringify(demo).matchAll(/"(?:img|photo)":"([a-z-]+)"/g)].map((m) => `${m[1]}.webp`);
  assert.ok(used.length > 10);
  assert.deepEqual(readdirSync(new URL("public/resemblo/", root)).filter((f) => !f.startsWith(".")).sort(), [...new Set([...used, "glow.webp"])].sort());
});

test("homepage search basics: title ≤ 60, description ≤ 155", () => {
  const { seo } = JSON.parse(read("data/site-content.json"));
  assert.ok(seo.title.length <= 60, `seo.title is ${seo.title.length} characters`);
  assert.ok(seo.description.length <= 155, `seo.description is ${seo.description.length} characters`);
  assert.match(seo.title, /custom/i, "the title says custom");
});

test("footer: Privacy and Terms, the platform-names note; both pages exist and are indexable", () => {
  const { footer } = JSON.parse(read("data/site-content.json"));
  const hrefs = footer.legal.map((l: { href: string }) => l.href);
  assert.deepEqual(hrefs, ["/privacy", "/terms"]);
  assert.match(footer.note, /belong to their owners/);
  for (const page of ["app/privacy/page.tsx", "app/terms/page.tsx"]) {
    const src = read(page);
    assert.doesNotMatch(src, /index:\s*false/, `${page} must be indexable`);
    assert.match(src, /canonical/, `${page} has a canonical`);
  }
});

test("sitemap: public pages only", () => {
  const src = read("app/sitemap.ts");
  const paths = [...src.matchAll(/path:\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(paths, ["/", "/pricing", "/privacy", "/terms"]);
  assert.match(read("app/robots.ts"), /sitemap\.xml/);
});
