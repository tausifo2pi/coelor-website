import content from "@/data/site-content.json";
import Logo from "@/components/Logo";
import ProductsMenu from "@/components/ProductsMenu";
import { Icon } from "@/components/icons";
import { PREFILL } from "@/lib/offer";
import { IDS } from "./ids";

// The /pricing header: logo home, the Products menu (its links lead to the homepage's sections: base "/"), the free trial
// and "Get a quote" (both to the form below; the trial fills it in). It says "Get a quote", not "Book a call": it opens a
// form, not a booking. No live demo link: email readers only.
// Not the homepage Navbar: its other links are homepage anchors. On a phone the menu opens as wide as the page, and the
// quote button drops its arrow so that the three fit from 360 px on; below that the menu's links are in the footer.
export default function PricingHeader() {
  return (
    <header className="sticky top-0 z-[60] border-b border-rule bg-[rgba(10,12,16,0.82)] backdrop-blur-[14px]">
      <div className="mx-auto flex h-[68px] max-w-site items-center justify-between px-5 md:h-[76px] md:px-10 lg:px-20">
        <a href="/" aria-label="Coelor home" data-track="off" className="flex items-center py-2">
          <Logo height={26} priority className="md:hidden" />
          <Logo height={32} priority className="hidden md:block" />
        </a>
        <div className="flex items-center gap-3 sm:gap-6">
          <ProductsMenu
            products={content.products}
            base="/"
            className="hidden min-[360px]:block sm:relative"
            buttonClassName="h-10 px-1 text-ink-muted hover:text-ink"
            panelClassName="inset-x-5 sm:left-auto sm:right-0 sm:w-[308px]"
          />
          <a href={`#${IDS.contact}`} data-prefill={PREFILL.trial} className="hidden text-[15px] font-medium text-ink-muted transition-colors hover:text-ink sm:inline">
            Free trial
          </a>
          <a
            href={`#${IDS.contact}`}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-rule-strong bg-white/10 px-3.5 text-[15px] font-medium text-ink transition-colors hover:bg-white/15 sm:px-[18px]"
          >
            Get a quote
            <Icon name="arrow-right" size={14} strokeWidth={2.4} className="hidden sm:block" />
          </a>
        </div>
      </div>
    </header>
  );
}
