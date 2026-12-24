import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  ACCOUNTABILITY_PILLARS,
  AD_CAMPAIGN_TIERS,
  AGENCY,
  AUDIT_LEAKS,
  AUDIT_STRENGTHS,
  BUZZ_PILLARS,
  CHAPTER_NAV,
  CLIENT,
  CLIENT_RESPONSIBILITIES,
  COMPETITORS,
  CONTENT_DISTRIBUTION,
  FOOTER_REPLAY_LABEL,
  formatPkr,
  GROWTH_SERVICES,
  HERO_HOOK,
  IMMEDIATE_GAINS,
  KPI_MATRIX,
  OPTIONAL_ADDONS,
  ROADMAP_PHASES,
  SALES_FUNNEL,
  SEARCH_CONVERSION_PILLARS,
  TOTAL_MONTHLY_RETAINER_PKR,
  WAITING_COSTS,
} from './data/proposalData';
import { Preloader } from './components/Preloader';
import { AdaptiveCursor } from './components/AdaptiveCursor';
import { IntroPortal } from './components/IntroPortal';
import { Header } from './components/Header';
import { GrowthExplorer } from './components/GrowthExplorer';
import { BookingModal } from './components/BookingModal';
import { shouldSkipIntro } from './utils/divePose';
import { rexAudio } from './utils/audioEngine';
import { downloadProposalPdfSync } from './utils/pdfGenerator';

import mercadoStorefrontImg from './assets/images/mercado_gmb_storefront.jpg';
import cafeAmbienceImg from './assets/images/mercado_cafe_ambience_1798043112500.jpg';
import signaturePairingImg from './assets/images/mercado_signature_pairing_1798043111198.jpg';

function getInitialSkip(): boolean {
  if (typeof window === 'undefined') return true;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return shouldSkipIntro(window.location.search, reduced);
}

export default function App() {
  const [skipOnBoot] = useState<boolean>(getInitialSkip);
  const [preloaderDone, setPreloaderDone] = useState<boolean>(skipOnBoot);
  const [introActive, setIntroActive] = useState<boolean>(!skipOnBoot);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [bookingOpen, setBookingOpen] = useState<boolean>(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('chapter-01');

  useEffect(() => {
    return () => {
      rexAudio.dispose();
    };
  }, []);

  // Track active chapter section while scrolling
  useEffect(() => {
    if (introActive) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    CHAPTER_NAV.forEach((chapter) => {
      const el = document.getElementById(chapter.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [introActive]);

  const handlePreloaderDone = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroActive(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      rexAudio.setEnabled(next);
      return next;
    });
  }, []);

  const handleStartDiveAudio = useCallback(() => {
    if (soundEnabled) {
      rexAudio.playDiveSequence();
    }
  }, [soundEnabled]);

  const handleNodeChime = useCallback(
    (freqs: number[]) => {
      if (soundEnabled) {
        rexAudio.playNodeSelect(freqs);
      }
    },
    [soundEnabled],
  );

  const handleDownloadPdf = useCallback(() => {
    // Strictly synchronous call inside click handler so mobile browsers allow download
    downloadProposalPdfSync();
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroActive(true);
  }, []);

  return (
    <div
      data-app-state={introActive ? 'intro' : 'proposal'}
      className="min-h-screen bg-[#FAF8F4] text-[#093B32]"
    >
      <AdaptiveCursor />

      {!preloaderDone && (
        <Preloader skip={skipOnBoot} onDone={handlePreloaderDone} />
      )}

      <IntroPortal
        active={introActive}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onStartDiveAudio={handleStartDiveAudio}
        onComplete={handleIntroComplete}
      />

      <Header
        activeSectionId={activeSectionId}
        onDownloadPdf={handleDownloadPdf}
        onOpenBooking={() => setBookingOpen(true)}
      />

      <main>
        {/* CHAPTER 01 · THE URGENT WAKE UP (Ivory Paper) */}
        <section
          id="chapter-01"
          data-cursor-theme="light"
          className="section-band-ivory py-14 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                    {HERO_HOOK.eyebrow}
                  </p>
                  <h1 className="mt-4 font-display text-[clamp(2.1rem,4.1vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#093B32]">
                    {HERO_HOOK.headline}
                  </h1>
                  <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#093B32]/82 sm:text-lg">
                    {HERO_HOOK.subhead}
                  </p>
                </div>

                {/* Verified Client & Branch Card */}
                <div className="mt-10 rounded-sm border border-[#093B32]/15 bg-[#F2EFE9] p-5 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#093B32]/12 pb-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                      Verified Client Profile
                    </span>
                    <span className="font-mono text-[11px] text-[#093B32]/75 tabular-nums">
                      {CLIENT.foundedLabel} · {CLIENT.followersLabel}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="font-display text-lg font-semibold text-[#093B32]">
                        {CLIENT.name}
                      </p>
                      <p className="mt-1 text-sm text-[#093B32]/80">{CLIENT.address}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#7A522C]">{CLIENT.hours}</p>
                    </div>
                    <div className="flex flex-col justify-end gap-2 sm:items-end">
                      <a
                        href={CLIENT.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#093B32] underline decoration-[#7A522C]/50 underline-offset-4 hover:text-[#7A522C]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#7A522C]" />
                        <span>View Gulistan e Johar on Maps</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                      <a
                        href={CLIENT.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#093B32] underline decoration-[#7A522C]/50 underline-offset-4 hover:text-[#7A522C]"
                      >
                        <Instagram className="h-3.5 w-3.5 text-[#7A522C]" />
                        <span>Instagram {CLIENT.handle}</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Editorial Photography Anchor */}
              <div className="flex flex-col lg:col-span-5">
                <div className="relative flex-1 overflow-hidden rounded-sm border border-[#093B32]/15 bg-[#093B32]">
                  <img
                    src={mercadoStorefrontImg}
                    alt="Mercado Coffee Bar storefront and glass cafe facade at Plot 141, Block 14, Gulistan e Johar, Karachi"
                    referrerPolicy="no-referrer"
                    className="h-72 w-full object-cover sm:h-96 lg:h-full"
                  />
                </div>
                <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A522C]">
                  Mercado Coffee Bar · Gulistan e Johar Storefront (Google Business Profile)
                </p>
              </div>
            </div>

            {/* 4 Waiting Costs Cards (Terracotta on warm tinted ivory) */}
            <div className="mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#9A3412]/25 pb-3">
                <h2 className="font-display text-2xl font-medium text-[#093B32] sm:text-3xl">
                  What Waiting Costs You Every Day
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9A3412]">
                  Four Quiet Revenue Leaks
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {WAITING_COSTS.map((card) => (
                  <article
                    key={card.index}
                    className="flex flex-col justify-between rounded-sm border border-[#9A3412]/20 bg-[#FBF6F1] p-5"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#9A3412] tabular-nums">
                        {card.index}
                      </span>
                      <h3 className="mt-2 font-display text-xl font-medium leading-snug text-[#093B32]">
                        {card.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#093B32]/82">
                        {card.detail}
                      </p>
                    </div>
                    <p className="mt-4 border-t border-[#9A3412]/15 pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9A3412]">
                      {card.impact}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* 4 Immediate Business Gains Cards */}
            <div className="mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#093B32]/15 pb-3">
                <h2 className="font-display text-2xl font-medium text-[#093B32] sm:text-3xl">
                  Immediate Business Gains
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                  From Day One Execution
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {IMMEDIATE_GAINS.map((card) => (
                  <article
                    key={card.index}
                    className="flex flex-col justify-between rounded-sm border border-[#093B32]/15 bg-[#F2EFE9] p-5"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#7A522C] tabular-nums">
                        {card.index}
                      </span>
                      <h3 className="mt-2 font-display text-xl font-medium leading-snug text-[#093B32]">
                        {card.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#093B32]/82">
                        {card.detail}
                      </p>
                    </div>
                    <p className="mt-4 border-t border-[#093B32]/12 pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#093B32]">
                      {card.impact}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 02 · BRAND AUDIT & THE REVENUE LEAK (Warm Stone Paper) */}
        <section
          id="chapter-02"
          data-cursor-theme="light"
          className="section-band-stone py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                Chapter 02 · Brand Audit & The Revenue Leak
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-[1.12] text-[#093B32]">
                Protect what Mercado already built while fixing six clear growth leaks
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#093B32]/80">
                These observations draw on Mercado’s visible digital footprint as of today. A complete Meta Business Suite and Instagram insights audit in Month 1 establishes verified baselines before scaling budgets.
              </p>
            </div>

            <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Assets Already Paid For */}
              <div className="space-y-6 lg:col-span-5">
                <div className="rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6 sm:p-7">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                    Assets Already Paid For
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-medium text-[#093B32]">
                    Strengths to Protect
                  </h3>
                  <ul className="mt-5 divide-y divide-[#093B32]/10 text-sm leading-relaxed text-[#093B32]/85">
                    {AUDIT_STRENGTHS.map((item, idx) => (
                      <li key={item} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                        <span className="font-mono text-xs text-[#7A522C] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <figure className="overflow-hidden rounded-sm border border-[#093B32]/15 bg-[#093B32]">
                  <img
                    src={cafeAmbienceImg}
                    alt="Warm dusk interior of a specialty coffee bar with deep forest cabinetry and brass counter"
                    referrerPolicy="no-referrer"
                    className="h-56 w-full object-cover"
                  />
                  <figcaption className="bg-[#FAF8F4] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A522C]">
                    Ambience Direction · Destination Atmosphere Over Single Cup Takeaway
                  </figcaption>
                </figure>
              </div>

              {/* Right Column: Specific Strategic Leaks Fixed */}
              <div className="rounded-sm border border-[#9A3412]/20 bg-[#FBF6F1] p-6 sm:p-7 lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9A3412]">
                  Preliminary Audit Matrix
                </p>
                <h3 className="mt-2 font-display text-2xl font-medium text-[#093B32]">
                  Specific Strategic Leaks Fixed
                </h3>

                <div className="mt-5 divide-y divide-[#9A3412]/15">
                  {AUDIT_LEAKS.map((row) => (
                    <div
                      key={row.area}
                      className="grid gap-2 py-4 first:pt-1 last:pb-1 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="sm:col-span-3">
                        <p className="font-display text-base font-semibold text-[#093B32]">
                          {row.area}
                        </p>
                      </div>
                      <div className="sm:col-span-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A3412]">
                          Current Observation
                        </p>
                        <p className="mt-1 text-sm text-[#093B32]/80">{row.assetOrObservation}</p>
                      </div>
                      <div className="sm:col-span-5">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#093B32]">
                          Proposed Improvement
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#093B32]">{row.leakFixed}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 03 · THE COMPETITIVE LANDSCAPE (Ivory Paper) */}
        <section
          id="chapter-03"
          data-cursor-theme="light"
          className="section-band-ivory py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#093B32]/15 pb-6">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                  Chapter 03 · The Competitive Landscape
                </p>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-[1.12] text-[#093B32]">
                  Six Karachi coffee and lounge rivals competing for attention
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[#093B32]/75">
                The objective is never imitation. We isolate why rivals steal orders and sharpen Mercado’s own visual, product, and experience edge.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {COMPETITORS.map((rival, idx) => (
                <article
                  key={rival.id}
                  className="flex flex-col justify-between rounded-sm border border-[#093B32]/15 bg-[#F2EFE9] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#093B32]/12 pb-3">
                      <span className="font-mono text-xs text-[#7A522C] tabular-nums">
                        Rival 0{idx + 1}
                      </span>
                      <span className="text-xs font-medium text-[#7A522C]">Karachi Market</span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-medium text-[#093B32]">
                      {rival.name}
                    </h3>
                    <p className="mt-1.5 text-sm italic text-[#7A522C]">{rival.positioning}</p>

                    <div className="mt-5 space-y-4 text-sm leading-relaxed">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A3412]">
                          Why They Steal Orders
                        </p>
                        <p className="mt-1 text-[#093B32]/82">{rival.whyTheySteal}</p>
                      </div>
                      <div className="border-t border-[#093B32]/10 pt-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#093B32]">
                          Mercado Counter Strategy
                        </p>
                        <p className="mt-1 font-medium text-[#093B32]">{rival.counterStrategy}</p>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Fifth summary showcase highlighting 3 Differentiation Rules */}
            <div
              data-cursor-theme="dark"
              className="mt-5 rounded-sm bg-[#093B32] p-6 sm:p-8 text-[#FAF8F4]"
            >
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FAF8F4]/15 pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFCA28]">
                    Differentiation Thesis
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-medium leading-snug">
                    Three lanes where Mercado pulls permanently ahead
                  </h3>
                </div>
              </div>
              <ul className="mt-5 grid gap-5 md:grid-cols-3 text-sm leading-relaxed text-[#FAF8F4]/88">
                <li>
                  <strong className="block text-[#FFCA28]">Visual Differentiation</strong>
                  <span className="mt-1 block">A signature visual rhythm recognizable before the caption loads.</span>
                </li>
                <li>
                  <strong className="block text-[#FFCA28]">Product Differentiation</strong>
                  <span className="mt-1 block">Hero drink and food pairings built for repeat orders and shares.</span>
                </li>
                <li>
                  <strong className="block text-[#FFCA28]">Experience Marketing</strong>
                  <span className="mt-1 block">Reasons to visit Mercado beyond buying one cup of coffee.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* CHAPTER 04 · CORE GROWTH ARCHITECTURE (Warm Stone Paper + Interactive 2D Map) */}
        <section
          id="chapter-04"
          data-cursor-theme="light"
          className="section-band-stone py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                Chapter 04 · Core Growth Architecture
              </p>
              <h2 className="mt-2.5 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-medium leading-[1.12] text-[#093B32]">
                Eight connected growth stations mapped around Mercado’s brand core
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#093B32]/80 sm:text-base">
                Explore how content production, creative direction, creator collaborations, Meta ads, sales funnels, and KPI reporting connect in an interactive 2D blueprint. Select any station or filter lens below.
              </p>
            </div>

            <div className="mt-7">
              <GrowthExplorer
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                onNodeChime={handleNodeChime}
              />
            </div>
          </div>
        </section>

        {/* CHAPTER 05 · SEARCH, REVIEWS & DIRECT CONVERSION (Ivory Paper) */}
        <section
          id="chapter-05"
          data-cursor-theme="light"
          className="section-band-ivory py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                Chapter 05 · Search, Reviews & Direct Conversion
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-[1.12] text-[#093B32]">
                Win high intent searches before guests ever open a delivery app
              </h2>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {SEARCH_CONVERSION_PILLARS.map((pillar) => (
                <article
                  key={pillar.number}
                  className="flex flex-col rounded-sm border border-[#093B32]/15 bg-[#F2EFE9] p-6 sm:p-7"
                >
                  <span className="font-mono text-xs font-semibold tracking-[0.16em] text-[#7A522C]">
                    Pillar {pillar.number}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-medium leading-snug text-[#093B32]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#093B32]/82">
                    {pillar.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-[#093B32]/12 pt-4 text-sm leading-relaxed text-[#093B32]/88">
                    {pillar.points.map((pt) => (
                      <li key={pt} className="flex gap-2.5">
                        <span className="text-[#7A522C]" aria-hidden="true">·</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER 06 · LOCAL BUZZ, CAMPAIGNS & REPEAT LOYALTY (Warm Stone Paper) */}
        <section
          id="chapter-06"
          data-cursor-theme="light"
          className="section-band-stone py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                  Chapter 06 · Local Buzz, Campaigns & Repeat Loyalty
                </p>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-[1.12] text-[#093B32]">
                  Every reel has a commercial purpose beyond filling the grid
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#093B32]/80">
                  We stop deep, margin eroding discount blasts and replace them with structured content storytelling paired with a four stage performance funnel across Gulistan e Johar.
                </p>
              </div>
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-sm border border-[#093B32]/15 bg-[#093B32]">
                  <img
                    src={signaturePairingImg}
                    alt="Iced Spanish latte in ribbed glass beside an almond croissant on warm ceramic plate"
                    referrerPolicy="no-referrer"
                    className="h-52 w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* 3 Content & Loyalty Pillars */}
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {BUZZ_PILLARS.map((pillar) => (
                <article
                  key={pillar.number}
                  className="rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6"
                >
                  <span className="font-mono text-xs text-[#7A522C]">{pillar.number}</span>
                  <h3 className="mt-2 font-display text-xl font-medium text-[#093B32]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#093B32]/82">{pillar.summary}</p>
                  <ul className="mt-4 space-y-2 border-t border-[#093B32]/10 pt-3 text-xs leading-relaxed text-[#093B32]/82">
                    {pillar.points.map((pt) => (
                      <li key={pt} className="flex gap-2">
                        <span className="text-[#7A522C]" aria-hidden="true">·</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* 4 Stage Performance Funnel */}
            <div className="mt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#093B32]/15 pb-3">
                <h3 className="font-display text-2xl font-medium text-[#093B32]">
                  Mercado’s Four Stage Performance Funnel
                </h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                  Discover · Consider · Visit / Enquire · Measure & Optimise
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SALES_FUNNEL.map((step) => (
                  <article
                    key={step.step}
                    className="flex flex-col justify-between rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-5"
                  >
                    <div>
                      <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#7A522C]">
                        {step.step} · {step.stage}
                      </span>
                      <h4 className="mt-2 font-display text-xl font-medium text-[#093B32]">
                        {step.headline}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-[#093B32]/80">
                        {step.description}
                      </p>
                    </div>
                    <p className="mt-4 border-t border-[#093B32]/10 pt-3 text-xs italic text-[#7A522C]">
                      {step.example}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Content Mix Table & Ad Campaign Structure */}
            <div className="mt-12 grid gap-6 lg:grid-cols-12">
              <div className="rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6 lg:col-span-7">
                <div className="flex items-baseline justify-between border-b border-[#093B32]/12 pb-3">
                  <h3 className="font-display text-xl font-medium text-[#093B32]">
                    Monthly Original Reels Distribution
                  </h3>
                  <span className="font-mono text-xs font-semibold text-[#7A522C] tabular-nums">
                    12 Reels + 8 Statics
                  </span>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#093B32]/12 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A522C]">
                        <th className="py-2.5 pr-3">Content Category</th>
                        <th className="py-2.5 pr-3">Strategic Purpose</th>
                        <th className="py-2.5 text-right">Monthly Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#093B32]/10">
                      {CONTENT_DISTRIBUTION.map((row) => (
                        <tr key={row.category}>
                          <td className="py-3 pr-3 font-medium text-[#093B32]">{row.category}</td>
                          <td className="py-3 pr-3 text-[#093B32]/78">{row.purpose}</td>
                          <td className="py-3 text-right font-mono font-semibold text-[#093B32] tabular-nums">
                            {row.quantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-sm border border-[#093B32]/15 bg-[#093B32] p-6 text-[#FAF8F4] lg:col-span-5" data-cursor-theme="dark">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFCA28]">
                  Meta Advertising Structure
                </p>
                <h3 className="mt-2 font-display text-xl font-medium">
                  Three Campaign Categories Focused on Gulistan e Johar
                </h3>
                <div className="mt-5 space-y-4">
                  {AD_CAMPAIGN_TIERS.map((tier) => (
                    <div key={tier.type} className="border-t border-[#FAF8F4]/15 pt-3.5">
                      <p className="font-display text-base font-semibold text-[#FFCA28]">
                        {tier.type}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#FAF8F4]/88">
                        {tier.objective}
                      </p>
                      <p className="mt-1 text-xs text-[#E5C6A0]">{tier.focus}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 07 · 6 MONTH ROADMAP & 3 PILLAR ACCOUNTABILITY (Ivory Paper) */}
        <section
          id="chapter-07"
          data-cursor-theme="light"
          className="section-band-ivory py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                Chapter 07 · 6 Month Roadmap & Commercial Accountability
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-medium leading-[1.12] text-[#093B32]">
                A phased six month execution blueprint measured against real sales
              </h2>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {ROADMAP_PHASES.map((phase) => (
                <article
                  key={phase.phase}
                  className="flex flex-col rounded-sm border border-[#093B32]/15 bg-[#F2EFE9] p-6 sm:p-7"
                >
                  <div className="flex items-center justify-between border-b border-[#093B32]/12 pb-3">
                    <span className="font-mono text-xs font-semibold text-[#7A522C]">
                      {phase.phase}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#093B32]/75">
                      {phase.window}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-medium leading-snug text-[#093B32]">
                    {phase.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#093B32]/82">
                    {phase.objective}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-[#093B32]/12 pt-4 text-sm leading-relaxed text-[#093B32]/88">
                    {phase.actions.map((action) => (
                      <li key={action} className="flex gap-2.5">
                        <span className="text-[#7A522C]" aria-hidden="true">·</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* 3 Pillar Commercial Accountability */}
            <div className="mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#093B32]/15 pb-3">
                <h3 className="font-display text-2xl font-medium text-[#093B32]">
                  Three Pillar Commercial Accountability
                </h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                  Reporting Beyond Likes & Views
                </span>
              </div>

              <div className="mt-6 grid gap-5 lg:grid-cols-3">
                {ACCOUNTABILITY_PILLARS.map((pillar) => (
                  <article
                    key={pillar.number}
                    className="rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6"
                  >
                    <span className="font-mono text-xs text-[#7A522C]">{pillar.number}</span>
                    <h4 className="mt-2 font-display text-xl font-medium text-[#093B32]">
                      {pillar.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#093B32]/82">
                      {pillar.summary}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-[#093B32]/10 pt-3 text-xs leading-relaxed text-[#093B32]/85">
                      {pillar.points.map((pt) => (
                        <li key={pt} className="flex gap-2">
                          <span className="text-[#7A522C]" aria-hidden="true">·</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            {/* KPI Reporting Matrix */}
            <div className="mt-10 rounded-sm border border-[#093B32]/15 bg-[#F2EFE9] p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                Monthly Performance Scorecard
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {KPI_MATRIX.map((row) => (
                  <div
                    key={row.category}
                    className="border-t border-[#093B32]/15 pt-3"
                  >
                    <p className="font-display text-base font-semibold text-[#093B32]">
                      {row.category}
                    </p>
                    <p className="mt-1 text-sm text-[#093B32]/80">{row.indicators}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 08 · INVESTMENT, SINGLE COLUMN DELIVERABLES & ORDER YOUR GROWTH (ONLY PRICE SECTION) */}
        <section
          id="chapter-08"
          data-cursor-theme="light"
          className="section-band-stone py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                Chapter 08 · Investment, Monthly Deliverables & Booking
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.1] text-[#093B32]">
                We do not just want Mercado to be seen. We want Mercado to grow.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#093B32]/80">
                Below is the complete monthly investment combining production, creative direction, creator restructuring, Meta performance marketing, funnel architecture, and executive reporting.
              </p>
            </div>

            {/* Dark Forest Confirmed Retainer Banner */}
            <div
              data-cursor-theme="dark"
              className="mt-10 rounded-sm bg-[#093B32] p-7 text-[#FAF8F4] sm:p-10"
            >
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFCA28]">
                    Confirmed Monthly Retainer · Ad Spend Separate
                  </p>
                  <p className="mt-3 font-mono text-4xl font-semibold tracking-tight text-[#FAF8F4] tabular-nums sm:text-5xl">
                    {formatPkr(TOTAL_MONTHLY_RETAINER_PKR)}
                  </p>
                  <p className="mt-2 text-sm text-[#E5C6A0]">
                    Per month · Proposed full scope investment covering all 8 core services below
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 sm:items-end">
                  <button
                    type="button"
                    onClick={() => setBookingOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#FFCA28] px-6 py-3.5 text-sm font-semibold text-[#093B32] transition-transform hover:scale-[1.02]"
                  >
                    <span>Order Your Growth</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-[11px] text-[#FAF8F4]/70">
                    Media budget billed directly on Meta
                  </span>
                </div>
              </div>
            </div>

            {/* MANDATORY Single Column Deliverables List (01..08 stacked vertically on desktop, mobile & PDF) */}
            <div className="mt-10 rounded-sm border border-[#093B32]/15 bg-[#FAF8F4]">
              <div className="border-b border-[#093B32]/14 px-6 py-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                  Itemized Monthly Scope · Single Column Deliverables List
                </p>
              </div>
              <ol className="divide-y divide-[#093B32]/12">
                {GROWTH_SERVICES.map((service) => (
                  <li
                    key={service.id}
                    className="flex flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 font-mono text-sm font-semibold text-[#7A522C] tabular-nums">
                        {service.number}
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-medium text-[#093B32]">
                          {service.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#093B32]/78">
                          {service.deliverableSummary}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 pl-9 font-mono text-base font-semibold text-[#093B32] tabular-nums sm:pl-0">
                      {formatPkr(service.monthlyPricePkr)}
                    </p>
                  </li>
                ))}
              </ol>
              <div className="flex flex-col gap-1 border-t border-[#093B32]/20 bg-[#F2EFE9] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#7A522C]">
                  Total Monthly Retainer (Ad Spend Separate)
                </span>
                <span className="font-mono text-xl font-semibold text-[#093B32] tabular-nums">
                  {formatPkr(TOTAL_MONTHLY_RETAINER_PKR)}
                </span>
              </div>
            </div>

            {/* Optional Add Ons & Client Responsibilities */}
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                  Optional Out of Scope Add Ons
                </p>
                <div className="mt-4 divide-y divide-[#093B32]/10">
                  {OPTIONAL_ADDONS.map((addon) => (
                    <div key={addon.title} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-lg font-medium text-[#093B32]">
                          {addon.title}
                        </h4>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9A3412]">
                          {addon.scope}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#093B32]/78">{addon.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                  What We Need From Mercado
                </p>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#093B32]/84">
                  {CLIENT_RESPONSIBILITIES.map((item, idx) => (
                    <li key={item} className="flex gap-3">
                      <span className="font-mono text-xs text-[#7A522C] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Order Your Growth Booking Summary + Direct Actions */}
            <div className="mt-8 rounded-sm border border-[#093B32]/20 bg-[#FAF8F4] p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7A522C]">
                    Order Your Growth Booking Summary
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-medium text-[#093B32]">
                    Confirm onboarding with Rex Media
                  </h3>
                  <p className="mt-1.5 text-sm text-[#093B32]/78">
                    {AGENCY.email} · {AGENCY.phoneDisplay} · {AGENCY.websiteLabel}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBookingOpen(true)}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#093B32] px-5 py-3 text-xs font-semibold text-[#FAF8F4] hover:bg-[#062822]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email / Book Proposal</span>
                  </button>

                  <a
                    href={AGENCY.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#FFCA28] px-5 py-3 text-xs font-semibold text-[#093B32] hover:brightness-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={AGENCY.phoneHref}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#093B32]/25 px-4 py-3 text-xs font-semibold text-[#093B32] hover:bg-[#F2EFE9]"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Direct</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#093B32]/25 px-4 py-3 text-xs font-semibold text-[#093B32] hover:bg-[#F2EFE9]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Full Proposal PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Forest Editorial Footer */}
      <footer
        data-cursor-theme="dark"
        className="bg-[#093B32] py-12 text-[#FAF8F4]"
      >
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center">
          <div className="space-y-3">
            <img
              src="./assets/brand/rex-media-logo-light.png"
              alt="Rex Media"
              className="h-8 w-auto object-contain"
            />
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5C6A0]">
              {AGENCY.tagline}
            </p>
            <p className="text-xs text-[#FAF8F4]/75">
              Prepared exclusively for {CLIENT.name} · {CLIENT.address}
            </p>
          </div>

          <div className="flex flex-col gap-3 md:items-end">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#FAF8F4]/85">
              <a
                href={AGENCY.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#E5C6A0]/50 underline-offset-4 hover:text-[#FFCA28]"
              >
                {AGENCY.websiteLabel}
              </a>
              <a
                href={`mailto:${AGENCY.email}`}
                className="underline decoration-[#E5C6A0]/50 underline-offset-4 hover:text-[#FFCA28]"
              >
                {AGENCY.email}
              </a>
              <a
                href={AGENCY.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#E5C6A0]/50 underline-offset-4 hover:text-[#FFCA28]"
              >
                {AGENCY.phoneDisplay}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleReplayIntro}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5C6A0]/40 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{FOOTER_REPLAY_LABEL}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[#FFCA28] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#093B32] hover:brightness-95"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
    </div>
  );
}
