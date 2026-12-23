import content from "@/data/site-content.json";
import SectionHead from "@/components/SectionHead";
import ContactForm, { type ContactCopy } from "@/components/ContactForm";
import type { Kind } from "@/lib/contact";

/** Optional overrides let a landing page (/pricing, the email-only case studies) reuse the form with its own heading;
 * the form's own copy (choice, fields, errors, next steps) is the same everywhere: data/site-content.json contact.*.
 * `kinds`: what one can ask for on this page. Early access to Resemblo is a choice on the homepage only, where the
 * product is; the other pages are about custom builds. */
export default function Contact({ num, headline, body, kinds = ["trial", "price"] }: { num?: string; headline?: string; body?: string; kinds?: Kind[] } = {}) {
  const contact = { ...content.contact, ...(num && { num }), ...(headline && { headline }), ...(body && { body }) };
  const { choice, fields, placeholders, resemblo, buttonIdle, buttonSending, buttonError, orEmail, errors, next, success } = contact;
  const copy: ContactCopy = { choice, fields, placeholders, resemblo, buttonIdle, buttonSending, buttonError, orEmail, errors, next, success, email: content.brand.email };
  const steps = (items: string[], className: string) => (
    <ol className={`flex-col gap-4 ${className}`}>
      {items.map((it, i) => (
        <li key={it} className="flex items-start gap-3 text-[14px] leading-[1.5] text-ink-muted">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-rule-strong font-mono text-[11px] text-ink">{i + 1}</span>
          <span className="pt-0.5">{it}</span>
        </li>
      ))}
    </ol>
  );
  return (
    <section id="contact" aria-labelledby="contact-title" className="group/contact scroll-mt-16 bg-canvas2">
      <div className="mx-auto grid max-w-site grid-cols-1 gap-10 px-5 py-16 md:px-10 lg:grid-cols-[1fr_380px] lg:gap-24 lg:px-20 lg:py-[104px]">
        <div className="flex flex-col gap-8">
          <SectionHead id="contact-title" num={contact.num} eyebrow={contact.eyebrow} headline={contact.headline} body={contact.body} className="max-w-[640px]" />

          <ContactForm copy={copy} kinds={kinds} />
        </div>

        <div className="panel flex flex-col gap-5 self-start p-7 lg:mt-[104px]">
          <span className="text-[14px] font-semibold text-ink">{contact.aside.title}</span>
          {/* the form says what it is about (data-kind): with Resemblo chosen or sent, the steps here are Resemblo's */}
          {steps(contact.aside.items, "flex group-has-[[data-kind=resemblo]]/contact:hidden")}
          {kinds.includes("resemblo") && steps(next.resemblo, "hidden group-has-[[data-kind=resemblo]]/contact:flex")}
        </div>
      </div>
    </section>
  );
}
