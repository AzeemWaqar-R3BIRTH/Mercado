import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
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
} from '../data/proposalData';
import { buildBookingBody, buildBookingSubject, buildWhatsAppUrl } from './bookingTemplates';

const DASH_PATTERN = /[-–—]/;

function assertNoDashes(label: string, text: string) {
  assert.equal(
    DASH_PATTERN.test(text),
    false,
    `Found forbidden hyphen or dash in "${label}": ${text}`,
  );
}

test('proposal structure contains exactly 8 chapters, 6 rivals, 6 audit rows, and exact monthly sum', () => {
  assert.equal(CHAPTER_NAV.length, 8);
  assert.equal(COMPETITORS.length, 6);
  assert.deepEqual(
    COMPETITORS.map((r) => r.id),
    ['drop', 'loop', 'lalounge', 'casabistro', 'terraza', 'klay'],
  );
  assert.equal(COMPETITORS.some((r) => /mamasako|sugarlatte|coffeewagera/i.test(`${r.id} ${r.name}`)), false);

  assert.equal(AUDIT_LEAKS.length, 6);
  assert.equal(AUDIT_LEAKS.some((row) => /brand identity/i.test(row.area)), false);
  assert.equal(WAITING_COSTS.some((card) => /inconsistent visual identity/i.test(card.title)), false);

  assert.equal(GROWTH_SERVICES.length, 8);
  const computedSum = GROWTH_SERVICES.reduce((sum, s) => sum + s.monthlyPricePkr, 0);
  assert.equal(computedSum, TOTAL_MONTHLY_RETAINER_PKR);
  assert.equal(TOTAL_MONTHLY_RETAINER_PKR, 365000);

  const reelTotal = CONTENT_DISTRIBUTION.reduce((sum, item) => sum + item.quantity, 0);
  assert.equal(reelTotal, 12);
});

test('agency contact details and CNAME match exact requirements', () => {
  assert.equal(AGENCY.email, 'contact@rexmedia.ae');
  assert.equal(AGENCY.phoneDisplay, '+923102908090');
  assert.equal(AGENCY.phoneHref, 'tel:+923102908090');
  assert.equal(AGENCY.whatsappHref, 'https://wa.me/923102908090');
  assert.equal(AGENCY.websiteUrl, 'https://www.rexmedia.ae');

  const cname = fs.readFileSync('public/CNAME', 'utf8').trim();
  assert.equal(cname, CLIENT.subdomain);
  assert.equal(cname, 'mercadocoffeebar.rexmedia.ae');
});

test('strict zero hyphen and zero dash rule holds across all user facing copy and templates', () => {
  assertNoDashes('HERO_HOOK.eyebrow', HERO_HOOK.eyebrow);
  assertNoDashes('HERO_HOOK.headline', HERO_HOOK.headline);
  assertNoDashes('HERO_HOOK.subhead', HERO_HOOK.subhead);
  assertNoDashes('HERO_HOOK.strategicObjective', HERO_HOOK.strategicObjective);
  assertNoDashes('CLIENT.name', CLIENT.name);
  assertNoDashes('CLIENT.address', CLIENT.address);
  assertNoDashes('CLIENT.hours', CLIENT.hours);

  CHAPTER_NAV.forEach((c) => {
    assertNoDashes(`CHAPTER_NAV.label ${c.number}`, c.label);
    assertNoDashes(`CHAPTER_NAV.title ${c.number}`, c.title);
  });

  [...WAITING_COSTS, ...IMMEDIATE_GAINS].forEach((c) => {
    assertNoDashes('card.title', c.title);
    assertNoDashes('card.detail', c.detail);
    assertNoDashes('card.impact', c.impact);
  });

  AUDIT_STRENGTHS.forEach((s) => assertNoDashes('AUDIT_STRENGTHS', s));
  AUDIT_LEAKS.forEach((r) => {
    assertNoDashes('AUDIT_LEAKS.area', r.area);
    assertNoDashes('AUDIT_LEAKS.obs', r.assetOrObservation);
    assertNoDashes('AUDIT_LEAKS.fix', r.leakFixed);
  });

  COMPETITORS.forEach((r) => {
    assertNoDashes('rival.name', r.name);
    assertNoDashes('rival.pos', r.positioning);
    assertNoDashes('rival.steal', r.whyTheySteal);
    assertNoDashes('rival.counter', r.counterStrategy);
  });

  GROWTH_SERVICES.forEach((s) => {
    assertNoDashes('service.title', s.title);
    assertNoDashes('service.shortLabel', s.shortLabel);
    assertNoDashes('service.classification', s.classification);
    assertNoDashes('service.problem', s.problemSolved);
    assertNoDashes('service.execution', s.execution);
    assertNoDashes('service.outcome', s.commercialOutcome);
    assertNoDashes('service.deliverable', s.deliverableSummary);
  });

  [...SEARCH_CONVERSION_PILLARS, ...BUZZ_PILLARS, ...ACCOUNTABILITY_PILLARS].forEach((p) => {
    assertNoDashes('pillar.title', p.title);
    assertNoDashes('pillar.summary', p.summary);
    p.points.forEach((pt) => assertNoDashes('pillar.point', pt));
  });

  SALES_FUNNEL.forEach((s) => {
    assertNoDashes('funnel.headline', s.headline);
    assertNoDashes('funnel.description', s.description);
    assertNoDashes('funnel.example', s.example);
  });

  AD_CAMPAIGN_TIERS.forEach((t) => {
    assertNoDashes('ad.type', t.type);
    assertNoDashes('ad.objective', t.objective);
    assertNoDashes('ad.focus', t.focus);
  });

  ROADMAP_PHASES.forEach((ph) => {
    assertNoDashes('roadmap.window', ph.window);
    assertNoDashes('roadmap.title', ph.title);
    assertNoDashes('roadmap.objective', ph.objective);
    ph.actions.forEach((a) => assertNoDashes('roadmap.action', a));
  });

  KPI_MATRIX.forEach((k) => {
    assertNoDashes('kpi.category', k.category);
    assertNoDashes('kpi.indicators', k.indicators);
  });

  OPTIONAL_ADDONS.forEach((a) => {
    assertNoDashes('addon.title', a.title);
    assertNoDashes('addon.note', a.note);
    assertNoDashes('addon.scope', a.scope);
  });

  CLIENT_RESPONSIBILITIES.forEach((r) => assertNoDashes('resp', r));

  // Verify email / WhatsApp templates (excluding URL line with possible punctuation)
  const subject = buildBookingSubject('Full 8 Service Monthly Growth Retainer');
  assertNoDashes('booking.subject', subject);
  const body = buildBookingBody({
    selectedScope: 'Full 8 Service Monthly Growth Retainer',
    contactName: 'Mercado Owner',
    contactPhone: '+923001234567',
    notes: 'Ready for month one shoot.',
  });
  assertNoDashes('booking.body', body);
  assert.ok(buildWhatsAppUrl({
    selectedScope: 'Full 8 Service Monthly Growth Retainer',
    contactName: 'Mercado',
    contactPhone: '',
    notes: '',
  }).startsWith('https://wa.me/923102908090?text='));

  // Verify index.html title & description have zero dashes
  const html = fs.readFileSync('index.html', 'utf8');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  assert.ok(titleMatch, 'index.html must contain <title>');
  assertNoDashes('index.html title', titleMatch[1]);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/);
  assert.ok(descMatch, 'index.html must contain meta description');
  assertNoDashes('index.html meta description', descMatch[1]);
});

test('no window.print workflow exists in application source', () => {
  const appSource = fs.readFileSync('src/App.tsx', 'utf8');
  const headerSource = fs.readFileSync('src/components/Header.tsx', 'utf8');
  assert.equal(/window\.print/i.test(appSource), false);
  assert.equal(/window\.print/i.test(headerSource), false);
  assert.equal(/Print Page/i.test(appSource), false);
});
