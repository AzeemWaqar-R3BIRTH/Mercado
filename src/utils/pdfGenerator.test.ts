import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProposalPdfDocument } from './pdfGenerator';
import { AGENCY, CLIENT, formatPkr, HERO_HOOK, TOTAL_MONTHLY_RETAINER_PKR } from '../data/proposalData';

test('branded PDF outputs 9 balanced pages with embedded logo, links, and exact pricing', () => {
  const { doc, pageCount, tocTargets } = buildProposalPdfDocument();
  assert.equal(pageCount, 9);
  assert.deepEqual(tocTargets, [2, 3, 4, 5, 6, 7, 8, 9]);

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
  // Synced Chapter 01 hook, Chapter 03 benchmarks, Chapter 06 production specs & Chapter 08 pricing
  assert.ok(binary.includes('9,392 followers'), 'expected Ch 01 hook text');
  assert.ok(binary.includes('LA Lounge'), 'expected LA Lounge rival on Page 4');
  assert.ok(binary.includes('Casa Bistro'), 'expected Casa Bistro rival on Page 4');
  assert.ok(binary.includes('Terraza'), 'expected Terraza rival on Page 4');
  assert.ok(binary.includes('Klay'), 'expected Klay rival on Page 4');
  assert.ok(binary.includes('Pre Production'), 'expected Pre Production stage');
  assert.ok(binary.includes('Video Production'), 'expected Video Production stage');
  assert.ok(binary.includes('Product Photography'), 'expected Product Photography stage');
  assert.ok(binary.includes('Post Production'), 'expected Post Production stage');
  assert.ok(/Four Stage Production Workflow/i.test(binary), 'expected 4 stage workflow on Page 7');
  assert.equal(/Monthly Video Reels Breakdown|Technical Production Specs|Cinema Video Specs|Master Delivery Formats/i.test(binary), false, 'expected breakdown table and technical specs removed from PDF');
  assert.equal(/meta ads|ad spend|sales funnel|influencer|google business profile/i.test(binary), false, 'expected zero extra marketing services in PDF');
  assert.equal(TOTAL_MONTHLY_RETAINER_PKR, 150000);
  assert.ok(binary.includes(formatPkr(TOTAL_MONTHLY_RETAINER_PKR)), 'expected exact Ch 08 retainer total');
  assert.ok(binary.includes(HERO_HOOK.eyebrow.slice(0, 10).toUpperCase()), 'expected Ch 01 eyebrow');
});
