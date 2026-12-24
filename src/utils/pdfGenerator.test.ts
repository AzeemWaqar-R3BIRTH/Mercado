import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProposalPdfDocument } from './pdfGenerator';
import { AGENCY, CLIENT, formatPkr, HERO_HOOK, TOTAL_MONTHLY_RETAINER_PKR } from '../data/proposalData';

test('branded PDF outputs 7 balanced pages with embedded logo, links, and exact pricing', () => {
  const { doc, pageCount, tocTargets } = buildProposalPdfDocument();
  assert.equal(pageCount, 7);
  assert.deepEqual(tocTargets, [2, 3, 4, 5, 6, 7]);

  const rawPdf = doc.output('datauristring');
  assert.ok(rawPdf.startsWith('data:application/pdf;filename=generated.pdf;base64,'));

  const binary = doc.output();
  // Embedded PNG image stream marker inside jsPDF output
  assert.ok(binary.includes('/Subtype /Image'), 'expected embedded Rex Media logo image');
  // Clickable contact hyperlinks
  assert.ok(binary.includes(`mailto:${AGENCY.email}`), 'expected clickable mailto link');
  assert.ok(binary.includes(AGENCY.whatsappHref), 'expected clickable WhatsApp link');
  assert.ok(binary.includes(AGENCY.phoneHref), 'expected clickable tel link');
  assert.ok(binary.includes(AGENCY.websiteUrl), 'expected clickable website link');
  assert.ok(binary.includes(CLIENT.instagramUrl), 'expected clickable Instagram link');
  // Synced Chapter 01 hook, 4 stages, 10 product stills, removed chapters & Chapter 06 pricing
  assert.ok(binary.includes('9,392 followers'), 'expected Ch 01 hook text');
  assert.ok(binary.includes('Pre Production'), 'expected Pre Production stage');
  assert.ok(binary.includes('Video Production'), 'expected Video Production stage');
  assert.ok(binary.includes('Product Photography'), 'expected Product Photography stage');
  assert.ok(binary.includes('Post Production'), 'expected Post Production stage');
  assert.ok(/Four Stage Production Workflow/i.test(binary), 'expected 4 stage workflow on Page 5');
  assert.ok(binary.includes('10 polished high resolution product stills'), 'expected 10 product stills wording');
  assert.equal(/Visual Benchmark Landscape|Pre Production Blueprint|Three Pillar Production Quality Control/i.test(binary), false, 'expected removed chapters and QC block absent from PDF');
  assert.equal(/Monthly Video Reels Breakdown|Technical Production Specs|Cinema Video Specs|Master Delivery Formats/i.test(binary), false, 'expected breakdown table and technical specs removed from PDF');
  assert.equal(/meta ads|ad spend|sales funnel|influencer|google business profile/i.test(binary), false, 'expected zero extra marketing services in PDF');
  assert.equal(/Optional Out of Scope Add Ons|Extended Menu & Food Styling Day|Additional On Site Video Production Day|Twilight Exterior & Architectural Film/i.test(binary), false, 'expected optional add ons absent from PDF');
  assert.equal(/PKR 25,000|PKR 55,000|PKR 35,000/.test(binary), false, 'expected itemized per-service prices absent from PDF');
  assert.equal(TOTAL_MONTHLY_RETAINER_PKR, 150000);
  assert.ok(binary.includes(formatPkr(TOTAL_MONTHLY_RETAINER_PKR)), 'expected exact Ch 06 retainer total');
  assert.ok(binary.includes(HERO_HOOK.eyebrow.slice(0, 10).toUpperCase()), 'expected Ch 01 eyebrow');
});
