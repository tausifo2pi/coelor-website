import type { ComponentType, CSSProperties } from "react";
import { Camera, PackageCheck, Search, SearchX, TextSearch, type LucideProps } from "lucide-react";
import content from "@/data/site-content.json";
import SectionHead from "@/components/SectionHead";
import { Icon } from "@/components/icons";
import { fill } from "@/components/home/figures";
import { PREFILL, usd } from "@/lib/offer";
import { MOST_PRODUCTS, RESEMBLO, count } from "@/lib/resemblo";

// Resemblo, our own product (not a custom build): what it does, shown on an example store, what it brings the merchant,
// the three plans and early access. Prices and limits come from lib/resemblo.ts; the copy names none of them.
// - The picture: a search with the shopper's photo or words, and what the store shows; next to it a sold-out product with
//   what is in stock instead. Our own drawings (public/resemblo, from shop-ai-plugin/site/art). The products behind each
//   photo, and their order, are what the app's model really returned for these drawings (its site/data/likeness.json):
//   change a picture only together with its results.
// - No browser code: the three searches are radio buttons, and globals.css (.resemblo-demo) shows the chosen one. All
//   three share one grid cell, so the panel keeps its height.

const { resemblo } = content;
type Product = { img: string; name: string };
type SearchDemo = { key: string; pick: string; photo?: string; alt?: string; typed?: string; read?: string; items: Product[] };

const BENEFIT_ICONS: Record<string, ComponentType<LucideProps>> = { words: TextSearch, photo: Camera, stock: PackageCheck, missed: SearchX };

const LABEL = "text-[13px] font-medium leading-[1.4]";
// over the two pictures side by side: on a small phone one label takes two lines, and the pictures stay level
const LABEL_PAIR = `${LABEL} max-[389px]:flex max-[389px]:min-h-[2.8em] max-[389px]:items-end`;

/** One drawn product or photo. `alt` is empty where its name is written beside it. */
function Pic({ img, alt = "", size, className = "" }: { img: string; alt?: string; size: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 1–5 kB WebP at its own size: nothing for next/image to win
    <img src={`/resemblo/${img}.webp`} alt={alt} width={size} height={size} loading="lazy" decoding="async" className={`block h-auto w-full rounded-[12px] bg-[#e9e4d9] ${className}`} />
  );
}

/** What the shopper gives (a photo or words), the closest product, and the others that look like it. */
function SearchView({ s }: { s: SearchDemo }) {
  const { demo } = resemblo;
  const [first, ...rest] = s.items;
  const nth = (i: number) => ({ "--i": i }) as CSSProperties;
  return (
    <div className={`resemblo-view grid content-start gap-3 md:grid-cols-3 md:gap-4 ${s.photo ? "grid-cols-2" : "grid-cols-1 md:content-stretch"}`} data-search={s.key}>
      <figure className="m-0 flex min-w-0 flex-col gap-2">
        <figcaption className={`${s.photo ? LABEL_PAIR : LABEL} text-ink-muted`}>{s.photo ? demo.photo : demo.words}</figcaption>
        {s.photo ? (
          <span className="relative block overflow-hidden rounded-[12px]">
            <Pic img={s.photo} alt={s.alt} size={520} />
            <span className="resemblo-scan" aria-hidden />
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
              <path d="M8 20V12a4 4 0 0 1 4-4h8M80 8h8a4 4 0 0 1 4 4v8M92 80v8a4 4 0 0 1-4 4h-8M20 92h-8a4 4 0 0 1-4-4v-8" />
            </svg>
          </span>
        ) : (
          <span className="flex items-center gap-4 rounded-[12px] border border-rule-strong bg-canvas p-4 md:aspect-square md:flex-col md:items-start md:justify-between">
            <Search size={20} strokeWidth={1.8} className="shrink-0 text-ink-muted" aria-hidden />
            <span className="flex flex-col gap-1.5 md:gap-2">
              <span className="text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">{s.typed}</span>
              <span className="text-[13px] leading-[1.4] text-[#8fe7c2]">{s.read}</span>
            </span>
          </span>
        )}
      </figure>

      {s.photo ? (
        <>
          <div className="resemblo-hit flex min-w-0 flex-col gap-2" style={nth(0)}>
            <span className={`${LABEL_PAIR} text-accent`}>{demo.closest}</span>
            <Pic img={first.img} size={440} />
            <span className="break-words text-[14px] font-medium leading-[1.4] text-ink">{first.name}</span>
          </div>
          <div className="col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1">
            <span className={`${LABEL} text-ink-muted`}>{demo.similar}</span>
            <ul className="grid grid-cols-4 gap-3 md:grid-cols-2">
              {rest.map((p, i) => (
                <li key={p.img} className="resemblo-hit" style={nth(i + 1)}>
                  <Pic img={p.img} alt={p.name} size={240} className="rounded-[10px]" />
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <div className="flex min-w-0 flex-col gap-2 md:col-span-2">
          <span className={`${LABEL} text-accent`}>{demo.found}</span>
          {/* from md on the pictures stand as tall as the search box beside them; at lg every name keeps two lines, so they stay level */}
          <ul className="grid flex-1 grid-cols-3 gap-3 md:gap-4">
            {s.items.map((p, i) => (
              <li key={p.img} className="resemblo-hit flex min-w-0 flex-col gap-2" style={nth(i)}>
                <span className="relative block md:min-h-0 md:flex-1">
                  <Pic img={p.img} size={320} className="md:absolute md:inset-0 md:!h-full object-cover" />
                </span>
                <span className="break-words text-[13px] font-medium leading-[1.4] text-ink lg:min-h-[2.8em] xl:min-h-0 xl:text-[14px]">{p.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function SearchPanel() {
  const { demo } = resemblo;
  const searches: SearchDemo[] = demo.searches;
  return (
    <div className="resemblo-panel resemblo-demo flex flex-col gap-5 p-4 md:p-6">
      <div className="resemblo-pick flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" role="radiogroup" aria-labelledby="resemblo-pick">
        <h3 id="resemblo-pick" className="text-[16px] font-semibold leading-[1.3] text-ink">
          {demo.pick}
        </h3>
        <div className="flex flex-wrap gap-1 rounded-[23px] border border-[#626a78] p-1">
          {searches.map((s, i) => (
            <label key={s.key} className="relative flex-1 cursor-pointer sm:flex-none">
              <input type="radio" name="resemblo-search" value={s.key} defaultChecked={i === 0} className="peer sr-only" />
              <span className="flex min-h-9 items-center justify-center whitespace-nowrap rounded-full px-2 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink peer-checked:bg-ink peer-checked:text-canvas peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent sm:px-4">
                {s.pick}
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="grid">
        {searches.map((s) => (
          <SearchView key={s.key} s={s} />
        ))}
      </div>
      <p className="mt-auto text-[13px] leading-[1.5] text-ink-muted">{demo.note}</p>
    </div>
  );
}

function SoldOutPanel() {
  const { demo } = resemblo;
  return (
    <div className="resemblo-panel flex flex-col gap-5 p-4 md:p-6">
      <h3 className="text-[16px] font-semibold leading-[1.3] text-ink sm:flex sm:min-h-[46px] sm:items-center">{demo.soldTitle}</h3>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,3.2fr)] md:gap-4 lg:grid-cols-1 lg:gap-5">
        <div className="flex items-center gap-4 md:flex-col md:items-start md:gap-2 lg:flex-row lg:items-center lg:gap-4">
          <span className="block w-[88px] shrink-0 md:mt-[26px] md:w-full lg:mt-0 lg:w-[96px]">
            <Pic img={demo.sold.img} size={440} className="opacity-45 grayscale" />
          </span>
          <span className="flex min-w-0 flex-col items-start gap-1.5">
            <span className="text-[15px] font-medium leading-[1.4] text-ink">{demo.sold.name}</span>
            <span className="rounded-full border border-warn/30 bg-warn/10 px-2.5 py-0.5 text-[12px] font-medium text-warn">{demo.soldOut}</span>
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className={`${LABEL} text-[#8fe7c2]`}>{demo.instead}</span>
          <ul className="grid grid-cols-3 gap-3 md:gap-4 lg:gap-3">
            {demo.inStock.map((p) => (
              <li key={p.img} className="flex min-w-0 flex-col gap-2">
                <Pic img={p.img} size={320} />
                <span className="break-words text-[13px] font-medium leading-[1.35] text-ink">{p.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function Resemblo() {
  const { benefits, plans, access } = resemblo;
  return (
    <section id="resemblo" aria-labelledby="resemblo-title" className="relative isolate scroll-mt-16 overflow-hidden border-t border-rule">
      <div className="mx-auto flex max-w-site flex-col gap-10 px-5 py-16 md:px-10 lg:gap-14 lg:px-20 lg:py-[104px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-end lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)] xl:gap-20">
          <div className="flex flex-col gap-5">
            <SectionHead id="resemblo-title" num={resemblo.num} eyebrow={resemblo.eyebrow} headline={resemblo.headline} />
            <p className="max-w-[560px] text-balance text-[21px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink md:text-[26px]">{resemblo.line}</p>
          </div>
          <div className="flex flex-col gap-5">
            <p className="max-w-[560px] text-[15px] leading-[1.6] text-ink-muted md:text-[17px]">{resemblo.body}</p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] leading-[1.5] text-ink-muted">
              <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[13px] font-medium leading-[1.4] text-accent">{resemblo.status}</span>
              {resemblo.platform}
            </p>
          </div>
        </div>

        <div className="relative my-4 grid grid-cols-1 gap-4 lg:my-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
          <div className="resemblo-glow" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element -- a blurred gradient, a few kB */}
            <img src="/resemblo/glow.webp" alt="" width={720} height={360} loading="lazy" decoding="async" className="h-full w-full object-cover object-[78%_50%] lg:object-center" />
          </div>
          <SearchPanel />
          <SoldOutPanel />
        </div>

        <ul className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => {
            const C = BENEFIT_ICONS[b.icon] ?? TextSearch;
            return (
              <li key={b.title} className="grid grid-cols-[36px_1fr] gap-x-4 lg:flex lg:flex-col lg:gap-4">
                <span className="facet-tile h-9 w-9 rounded-[9px]" aria-hidden>
                  <C size={17} strokeWidth={1.8} />
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[16px] font-semibold leading-[1.35] text-ink">{b.title}</h3>
                  <p className="text-[14px] leading-[1.6] text-ink-muted">{b.body}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="panel grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <div className="flex flex-col gap-6 p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h3 className="text-[16px] font-semibold leading-[1.3] text-ink">{plans.title}</h3>
              <span className="text-[14px] font-medium text-[#8fe7c2]">{fill(plans.trial, { trialDays: RESEMBLO.trialDays })}</span>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-3">
              {RESEMBLO.plans.map((p) => (
                <li
                  key={p.key}
                  className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 border-t border-rule py-4 md:flex md:flex-col md:items-start md:gap-3 md:border-l md:border-t-0 md:py-0 md:pl-5 md:pr-3 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
                >
                  <h4 className="text-[15px] font-semibold text-ink-muted">{p.name}</h4>
                  <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                    <span className="display text-[30px] leading-none tabular-nums text-ink md:text-[34px]">{usd(p.perMonth)}</span>
                    <span className="whitespace-nowrap text-[14px] text-ink-muted">{plans.per}</span>
                  </p>
                  <p className="col-span-2 flex flex-col text-balance text-[14px] leading-[1.6] text-ink-muted">
                    <span>{fill(plans.products, { n: count(p.products) })}</span>
                    <span>{fill(plans.photoSearches, { n: count(p.photoSearches) })}</span>
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-auto flex flex-col border-t border-rule pt-5 text-[13px] leading-[1.6] text-ink-muted">
              <span>{fill(plans.more, { n: count(MOST_PRODUCTS) })}</span>
              <span>{plans.apart}</span>
            </p>
          </div>

          <div className="flex flex-col gap-6 border-t border-rule p-6 md:flex-row md:items-end md:justify-between md:gap-10 md:p-8 xl:flex-col xl:items-start xl:border-l xl:border-t-0">
            <div className="flex flex-col gap-2.5">
              <h3 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink">{access.title}</h3>
              <p className="max-w-[560px] text-[15px] leading-[1.6] text-ink-muted">{access.body}</p>
            </div>
            <a href={access.cta.href} data-prefill={PREFILL.resemblo} aria-label={`${access.cta.label} (Resemblo)`} className="btn-primary shrink-0">
              {access.cta.label}
              <Icon name="arrow-right" size={15} strokeWidth={2.4} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
