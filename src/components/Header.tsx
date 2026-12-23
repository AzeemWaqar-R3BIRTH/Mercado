import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { CHAPTER_NAV, CLIENT, HEADER_NAV_IDS } from '../data/proposalData';

interface HeaderProps {
  activeSectionId: string;
  onDownloadPdf: () => void;
  onOpenBooking: () => void;
}

export function Header({ activeSectionId, onDownloadPdf, onOpenBooking }: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = CHAPTER_NAV.filter((c) => HEADER_NAV_IDS.includes(c.id));

  const scrollTo = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      data-cursor-theme="light"
      className="sticky top-0 z-30 border-b border-[#093B32]/14 bg-[#FAF8F4]/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Zone 1: Rex Media Dark Logo + Vertical Hairline + Client Brand Name */}
        <a
          href="#chapter-01"
          onClick={(e) => {
            e.preventDefault();
            scrollTo('chapter-01');
          }}
          className="flex shrink-0 items-center gap-3 whitespace-nowrap"
          aria-label="Rex Media and Mercado Coffee Bar top"
        >
          <img
            src="./assets/brand/rex-media-logo-dark.png"
            alt="Rex Media"
            className="h-6 w-auto object-contain sm:h-7"
          />
          <span className="h-4 w-px bg-[#093B32]/25" aria-hidden="true" />
          <span className="font-display text-sm font-semibold tracking-tight text-[#093B32] sm:text-base">
            {CLIENT.name}
          </span>
        </a>

        {/* Zone 2: Single Line Chapter Nav Links */}
        <nav
          aria-label="Proposal chapters"
          className="hidden items-center gap-6 lg:flex"
        >
          {navItems.map((item) => {
            const active = activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(item.id);
                }}
                className={`whitespace-nowrap shrink-0 border-b py-1 text-xs font-medium tracking-wide transition-colors ${
                  active
                    ? 'border-[#093B32] text-[#093B32]'
                    : 'border-transparent text-[#093B32]/70 hover:border-[#7A522C]/50 hover:text-[#093B32]'
                }`}
              >
                <span className="mr-1 font-mono text-[11px] text-[#7A522C]">{item.number}</span>
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: PDF button + Order Your Growth CTA + Mobile Drawer Toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onDownloadPdf}
            aria-label="Download full proposal PDF"
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#093B32]/25 px-3 py-2 text-xs font-semibold text-[#093B32] transition-colors hover:border-[#093B32] hover:bg-[#F2EFE9] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden items-center rounded-sm bg-[#093B32] px-4 py-2 text-xs font-semibold tracking-wide text-[#FAF8F4] transition-colors hover:bg-[#062822] sm:inline-flex whitespace-nowrap shrink-0"
          >
            Order Your Growth
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? 'Close chapter menu' : 'Open chapter menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#093B32]/25 text-[#093B32] lg:hidden"
          >
            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Slide Down Chapter Drawer */}
      {drawerOpen && (
        <div
          data-testid="mobile-chapter-drawer"
          className="border-t border-[#093B32]/12 bg-[#FAF8F4] px-5 py-4 lg:hidden"
        >
          <nav aria-label="Mobile chapter directory" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {CHAPTER_NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(item.id);
                }}
                className="flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-[#093B32] hover:bg-[#F2EFE9]"
              >
                <span className="font-mono text-xs text-[#7A522C]">{item.number}</span>
                <span className="font-medium">{item.title}</span>
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#093B32]/12 pt-4 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onOpenBooking();
              }}
              className="w-full rounded-sm bg-[#093B32] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#FAF8F4]"
            >
              Order Your Growth
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
