// node --test lib/contact.test.mts
// The contact form's choices (lib/contact.ts): the free trial, a price, early access to Resemblo. Each button's prefill
// picks its own choice, each choice has its label and its next steps, and the real endpoint (app/api/contact/route.ts)
// mails us the choice and the sender the right steps. No mail leaves: nodemailer is replaced by a list.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { KINDS, isKind, kindOf, type Kind } from "./contact.ts";
import { PREFILL } from "./offer.ts";

const root = new URL("../", import.meta.url);
const { contact } = JSON.parse(readFileSync(new URL("data/site-content.json", root), "utf8"));

type Mail = { to: string; subject: string; html: string; text: string };
const sent: Mail[] = [];

/** The endpoint as Next runs it, in plain Node: "@/…" is the project folder, .json is a module, nodemailer is `sent`. */
async function endpoint() {
  (globalThis as { mails?: Mail[] }).mails = sent;
  const nodemailer = "data:text/javascript,export default { createTransport: () => ({ sendMail: async (m) => { globalThis.mails.push(m); } }) }";
  registerHooks({
    resolve(spec, ctx, next) {
      if (spec === "nodemailer") return { url: nodemailer, format: "module", shortCircuit: true };
      if (spec === "next/server") return next("next/server.js", ctx);
      const s = spec.startsWith("@/") ? new URL(spec.slice(2), root).href : spec;
      try {
        return next(s, ctx);
      } catch (err) {
        if (/^(\.|file:)/.test(s)) return next(`${s}.ts`, ctx); // "./template" → "./template.ts"
        throw err;
      }
    },
    load(url, ctx, next) {
      if (!url.endsWith(".json")) return next(url, ctx);
      return { format: "module", source: `export default ${readFileSync(new URL(url), "utf8")}`, shortCircuit: true };
    },
  });
  process.env.EMAIL = "us@coelor.test";
  process.env.EMAIL_PASSWORD = "not-a-password";
  const { POST } = (await import("../app/api/contact/route.ts")) as { POST: (r: unknown) => Promise<Response> };
  const { NextRequest } = await import("next/server.js");
  let n = 0;
  return async (body: Record<string, unknown>) => {
    sent.length = 0;
    // its own network each time: the endpoint takes 5 submits per network in 10 minutes
    const headers = { "x-real-ip": `203.0.${n++}.5` };
    const res = await POST(new NextRequest("http://localhost/api/contact", { method: "POST", headers, body: JSON.stringify({ name: "Anna de Vries", email: `anna${n}@shop.test`, ...body }) }));
    return { status: res.status, ...((await res.json()) as { ok?: boolean; receipt?: boolean }) };
  };
}

test("a button's prefill picks its own choice", () => {
  assert.deepEqual([...KINDS], ["trial", "price", "resemblo"]);
  assert.equal(kindOf(PREFILL.trial), "trial");
  assert.equal(kindOf(PREFILL.quote(3)), "price");
  assert.equal(kindOf(contact.choice.pricePrefill), "price");
  assert.equal(PREFILL.resemblo, "Early access to Resemblo for my store: ");
  assert.equal(kindOf(PREFILL.resemblo), "resemblo");
  assert.equal(kindOf("Can we start the Resemblo trial this week?"), "resemblo", "Resemblo has a trial too");
  assert.ok(PREFILL.resemblo.trim().length >= 12, "passes the form's 'a sentence' check");
  assert.ok(isKind("resemblo") && !isKind("Resemblo") && !isKind(undefined) && !isKind("constructor"));
});

test("each choice has a label and three next steps; the message field asks a Resemblo question", () => {
  for (const k of KINDS) {
    assert.ok(contact.choice[k]?.length > 0 && contact.choice[k].length <= 24, `contact.choice.${k}`);
    assert.equal(contact.next[k]?.length, 3, `contact.next.${k}`);
    assert.equal(contact.next[k][0], "We reply within one business day");
  }
  assert.match(contact.resemblo.message, /store/);
  assert.match(contact.resemblo.message, /how many products/, "the plan depends on it");
});

test("the endpoint mails the choice, and its steps to the sender", async () => {
  const post = await endpoint();
  const expect = (kind: Kind, message: string) => {
    const label = contact.choice[kind];
    const [us, them] = sent;
    assert.equal(sent.length, 2, `${kind}: one mail to us, one receipt`);
    assert.equal(us.to, "us@coelor.test");
    assert.match(us.subject, new RegExp(`^New inquiry from Anna de Vries · ${label} · COE-`));
    for (const part of [us.html, us.text, them.html, them.text]) assert.ok(part.includes(label), `${kind}: the mail says "${label}"`);
    assert.ok(us.text.includes(message));
    contact.next[kind].forEach((step: string, i: number) => assert.ok(them.text.includes(`${i + 1}. ${step}`), `${kind}: step ${i + 1}`));
    assert.ok(!them.text.includes(message) && !them.html.includes(message), "the receipt never repeats the message");
  };

  for (const kind of KINDS) {
    const message = `About ${kind === "resemblo" ? "our store, 800 products" : "our two platforms"}.`;
    assert.deepEqual(await post({ kind, message }).then(({ status, ok, receipt }) => ({ status, ok, receipt })), { status: 200, ok: true, receipt: true });
    expect(kind, message);
  }

  // without a choice, or with one we do not know, the words decide
  await post({ message: `${PREFILL.resemblo}shop.test` });
  expect("resemblo", "shop.test");
  await post({ kind: "constructor", message: "What does it cost for us?" });
  expect("price", "What does it cost for us?");
});
