// What the contact form can be about, one list for the form (components/ContactForm.tsx) and the endpoint
// (app/api/contact/route.ts): the free trial of a custom build, a price for one, or early access to Resemblo. Each has
// its label and its next steps in data/site-content.json contact.choice / contact.next (checked in lib/contact.test.mts).
// Pure (no "@/"), so node --test can run it.

export const KINDS = ["trial", "price", "resemblo"] as const;
export type Kind = (typeof KINDS)[number];

export const isKind = (x: unknown): x is Kind => (KINDS as readonly unknown[]).includes(x);

/** What a message is about, from its words: a button's prefill, or a message that came without a choice. Resemblo goes
 * first: it has a free trial too. */
export const kindOf = (text: string): Kind => (/\bresemblo\b/i.test(text) ? "resemblo" : /\btrial\b/i.test(text) ? "trial" : "price");
