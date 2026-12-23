"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Link2, ScanSearch } from "lucide-react";

// "Products" in the header: a disclosure button and a small panel with one link per product (data/site-content.json
// products). Used by the homepage nav (components/Navbar.tsx) and the /pricing header, whose links need `base` "/".
// - A click, a tap, Enter or Space opens and closes it. A mouse over it opens it too; a click then keeps it open.
// - Escape closes it and gives the focus back to the button. A click elsewhere, or leaving it with Tab, closes it.
// - The button is data-track="off" (every tracked click is a push on the owner's phone); a link's label says where it
//   sits: "Resemblo AI search (nav)".

export type Products = { label: string; items: { icon: string; label: string; line: string; href: string }[] };

const ICONS = { search: ScanSearch, link: Link2 };
const LEAVE_MS = 160; // the mouse may cut a corner on its way to the panel

/** "#build" → "/#build" on a page other than home; a page link ("/pricing") stays as it is. */
const from = (base: string, href: string) => (href.startsWith("#") ? base + href : href);

export default function ProductsMenu({
  products,
  base = "",
  className = "",
  buttonClassName = "",
  panelClassName = "",
}: {
  products: Products;
  base?: string;
  className?: string;
  buttonClassName?: string;
  panelClassName?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const kept = useRef(false); // opened with a click or a key: the mouse leaving does not close it
  const leaving = useRef(0);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const show = (v: boolean, keep = false) => {
    window.clearTimeout(leaving.current);
    kept.current = v && keep;
    setOpen(v);
  };
  const close = useCallback(() => {
    window.clearTimeout(leaving.current);
    kept.current = false;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // the focus goes back to the button, unless only the mouse had opened it while the reader was somewhere else
      if (kept.current || wrap.current?.contains(document.activeElement)) button.current?.focus({ preventScroll: true });
      close();
    };
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, close]);

  useEffect(() => () => window.clearTimeout(leaving.current), []);

  return (
    <div
      ref={wrap}
      className={className}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(leaving.current);
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse" && !kept.current) leaving.current = window.setTimeout(close, LEAVE_MS);
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <button
        ref={button}
        type="button"
        data-track="off"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open && !kept.current ? show(true, true) : show(!open, true))}
        className={`inline-flex items-center gap-1.5 text-[15px] font-medium transition-colors ${buttonClassName}`}
      >
        {products.label}
        <ChevronDown size={14} strokeWidth={2.4} aria-hidden className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <div id={id} hidden={!open} className={`absolute top-full z-10 pt-2 ${panelClassName}`}>
        <ul className="flex flex-col gap-1 rounded-[16px] border border-rule-strong bg-panel p-2 shadow-[0_28px_70px_-12px_rgba(0,0,0,0.75)]">
          {products.items.map((it, i) => {
            const C = ICONS[it.icon as keyof typeof ICONS] ?? Link2;
            return (
              // the whole row is the link (after:inset-0); the line under the name is its description, not its name
              <li key={it.href} className="relative flex items-center gap-3.5 rounded-[10px] p-2.5 pr-4 transition-colors hover:bg-white/[0.06]">
                <span className="facet-tile h-10 w-10 rounded-[10px]" aria-hidden>
                  <C size={18} strokeWidth={1.8} />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <a
                    href={from(base, it.href)}
                    onClick={close}
                    aria-label={`${it.label} (nav)`}
                    aria-describedby={`${id}-${i}`}
                    className="text-[15px] font-semibold leading-[1.35] text-ink after:absolute after:inset-0 after:rounded-[10px] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
                  >
                    {it.label}
                  </a>
                  <span id={`${id}-${i}`} className="text-[13px] leading-[1.45] text-ink-muted">
                    {it.line}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
