"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/icons";
import Logo from "@/components/Logo";
import ProductsMenu, { type Products } from "@/components/ProductsMenu";
import { PREFILL } from "@/lib/offer";

// `prefill: "trial"` on the CTA: a click fills in the contact form's message with the trial (ContactForm listens for
// [data-prefill]), like the trial buttons on the page.
type NavLink = { label: string; href: string; prefill?: string };
const prefillFor = (p?: string) => (p === "trial" ? PREFILL.trial : undefined);

const Arrow = () => <Icon name="arrow-right" size={14} strokeWidth={2.4} />;

/** Copy comes in as props from the page (a server component), so the content file never ships to the browser.
 * "Products" comes first: a menu of its own on wide screens (ProductsMenu), two plain links at the top of the phone menu.
 * Tracking (components/Tracker.tsx sends every link/button click as cta_click, which pushes the owner's phone): the logo
 * and the menu button are data-track="off"; the CTA and the phone-menu links carry a short aria-label with where they
 * sit ("(nav)", "(menu)"), so the same visible text can be told apart. */
export default function Navbar({ brand, products, links, cta }: { brand: string; products: Products; links: NavLink[]; cta: NavLink }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Phone menu: Escape closes it; Tab stays inside it (menu button + menu links) while it is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const items = [toggleRef.current, ...Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? [])].filter(Boolean) as HTMLElement[];
      const i = items.indexOf(document.activeElement as HTMLElement);
      const to = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === -1 || i === items.length - 1 ? 0 : i + 1;
      e.preventDefault();
      items[to]?.focus();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Opening moves focus to the first menu link; closing gives it back to the menu button.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      menuRef.current?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      toggleRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  // "#id" scrolls smoothly on this page; any other href ("/pricing") is a normal link.
  const go = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    if (!href.startsWith("#")) return;
    e.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[60]">
      <div
        className="transition-[background-color,border-color] duration-300"
        style={{
          backgroundColor: scrolled || open ? "rgba(10,12,16,0.82)" : "transparent",
          backdropFilter: scrolled && !open ? "blur(14px)" : "none",
          WebkitBackdropFilter: scrolled && !open ? "blur(14px)" : "none",
          borderBottom: `1px solid ${scrolled ? "var(--rule)" : "transparent"}`,
        }}
      >
      <div className="mx-auto flex h-[68px] max-w-site items-center justify-between px-5 md:h-[76px] md:px-10 lg:px-20">
        <a href="#hero" onClick={go("#hero")} aria-label={`${brand} home`} data-track="off" className="flex items-center py-2">
          <Logo height={26} priority className="md:hidden" />
          <Logo height={32} priority className="hidden md:block" />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-8">
          <ProductsMenu products={products} className="relative" buttonClassName="py-1.5 text-ink/85 hover:text-ink" panelClassName="-left-5 w-[308px]" />
          {links.map((n) => (
            <a key={n.href} href={n.href} onClick={go(n.href)} className="py-1.5 text-[15px] font-medium text-ink/85 transition-colors hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>

        <a
          href={cta.href}
          onClick={go(cta.href)}
          aria-label={`${cta.label} (nav)`}
          data-prefill={prefillFor(cta.prefill)}
          className="hidden h-10 items-center gap-2 rounded-full border border-rule-strong bg-white/10 px-[18px] text-[15px] font-medium text-ink transition-colors hover:bg-white/15 lg:inline-flex"
        >
          {cta.label}
          <Arrow />
        </a>

        <button
          ref={toggleRef}
          type="button"
          data-track="off"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="relative z-[70] -mr-2 flex h-11 w-11 items-center justify-center text-ink lg:hidden"
        >
          {open ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          )}
        </button>
      </div>
      </div>

      {/* Mobile overlay */}
      <div
        id="mobile-menu"
        ref={menuRef}
        inert={!open}
        aria-hidden={!open}
        className={`fixed inset-x-0 top-0 z-50 flex h-[100dvh] flex-col bg-canvas transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="h-[68px] shrink-0" />
        {/* scrolls when it does not fit (a small phone, a phone on its side); my-auto centers it when it does */}
        <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-8">
          <div className="flex min-h-full flex-col">
            <div className="my-auto flex flex-col gap-5 py-4">
              <div role="group" aria-labelledby="menu-products" className="flex flex-col gap-3 border-b border-rule pb-5">
                <span id="menu-products" className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">
                  {products.label}
                </span>
                {products.items.map((p) => (
                  <a key={p.href} href={p.href} onClick={go(p.href)} aria-label={`${p.label} (menu)`} className="py-0.5 text-[22px] font-semibold leading-[1.3] tracking-tight text-ink">
                    {p.label}
                  </a>
                ))}
              </div>
              {links.map((n) => (
                <a key={n.href} href={n.href} onClick={go(n.href)} aria-label={`${n.label} (menu)`} className="text-[28px] font-semibold leading-[1.3] tracking-tight text-ink">
                  {n.label}
                </a>
              ))}
            </div>
          </div>
        </nav>
        <div className="shrink-0 border-t border-rule px-8 py-8">
          <a href={cta.href} onClick={go(cta.href)} aria-label={`${cta.label} (menu)`} data-prefill={prefillFor(cta.prefill)} className="btn-primary w-full">
            {cta.label}
            <Arrow />
          </a>
        </div>
      </div>
    </header>
  );
}
