import { jsPDF } from 'jspdf';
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
} from '../data/proposalData';
import { REX_LOGO_ASPECT, REX_LOGO_DARK_DATA_URI, REX_LOGO_LIGHT_DATA_URI } from '../data/brandLogos';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;
const HEADER_RULE_Y = 21;
const FOOTER_RULE_Y = PAGE_H - 15;
const CONTENT_TOP_Y = 28;
const CONTENT_BOTTOM_Y = FOOTER_RULE_Y - 5; // strict safety clearance above footer line

const TOTAL_PAGES_LABEL = '9';

const COLOR_FOREST: [number, number, number] = [9, 59, 50];
const COLOR_IVORY: [number, number, number] = [250, 248, 244];
const COLOR_STONE: [number, number, number] = [242, 239, 233];
const COLOR_GOLD: [number, number, number] = [255, 202, 40];
const COLOR_SAND: [number, number, number] = [229, 198, 160];
const COLOR_BRONZE: [number, number, number] = [122, 82, 44];
const COLOR_TERRACOTTA: [number, number, number] = [154, 52, 18];
const COLOR_WARM_LEAK: [number, number, number] = [251, 246, 241];
const COLOR_BODY: [number, number, number] = [32, 48, 44];

// Normalize curly glyphs to clean WinAnsi safe equivalents (strictly zero hyphens/dashes preserved)
function pdfSafe(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resetTextSpacing(doc: jsPDF) {
  doc.setCharSpace(0);
}

function setFontStyle(
  doc: jsPDF,
  family: 'helvetica' | 'times' | 'courier',
  style: 'normal' | 'bold' | 'italic' | 'bolditalic',
  sizePt: number,
  color: [number, number, number],
) {
  doc.setFont(family, style);
  doc.setFontSize(sizePt);
  doc.setTextColor(color[0], color[1], color[2]);
  resetTextSpacing(doc);
}

// Convert font size in pt to balanced line height in mm
function ptToLineMm(sizePt: number, multiplier = 1.38): number {
  return sizePt * 0.35278 * multiplier;
}

// Exact text wrapping wrapper using current active font state and explicit width clamp
function wrapLines(doc: jsPDF, text: string, maxWidth: number): string[] {
  resetTextSpacing(doc);
  const safe = pdfSafe(text);
  if (!safe) return [];
  return doc.splitTextToSize(safe, Math.max(maxWidth, 10)) as string[];
}

function drawLines(
  doc: jsPDF,
  lines: string[],
  x: number,
  y: number,
  lineHeightMm: number,
): number {
  if (lines.length === 0) return y;
  resetTextSpacing(doc);
  lines.forEach((line, idx) => {
    doc.text(line, x, y + idx * lineHeightMm);
  });
  return y + lines.length * lineHeightMm;
}

function drawWrapped(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeightMm: number,
): number {
  const lines = wrapLines(doc, text, maxWidth);
  return drawLines(doc, lines, x, y, lineHeightMm);
}

function drawBulletDot(doc: jsPDF, x: number, baselineY: number, color: [number, number, number], r = 0.65) {
  doc.setFillColor(color[0], color[1], color[2]);
  doc.circle(x, baselineY - 1.0, r, 'F');
}

function fillLightPage(doc: jsPDF, tint: 'ivory' | 'stone' = 'ivory') {
  const bg = tint === 'ivory' ? COLOR_IVORY : COLOR_STONE;
  doc.setFillColor(bg[0], bg[1], bg[2]);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
}

function addPageHeader(doc: jsPDF, chapterLabel: string) {
  const logoW = 26;
  const logoH = logoW / REX_LOGO_ASPECT;
  doc.addImage(REX_LOGO_DARK_DATA_URI, 'PNG', MARGIN, 8.5, logoW, logoH);

  setFontStyle(doc, 'helvetica', 'bold', 7.2, COLOR_BRONZE);
  const labelText = `${pdfSafe(CLIENT.name.toUpperCase())}   |   ${pdfSafe(chapterLabel.toUpperCase())}`;
  doc.text(labelText, PAGE_W - MARGIN, 14.5, { align: 'right' });

  doc.setDrawColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.setLineWidth(0.2);
  doc.line(MARGIN, HEADER_RULE_Y, PAGE_W - MARGIN, HEADER_RULE_Y);
}

function addPageFooter(doc: jsPDF, pageNum: number, totalLabel: string = TOTAL_PAGES_LABEL) {
  doc.setDrawColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.setLineWidth(0.2);
  doc.line(MARGIN, FOOTER_RULE_Y, PAGE_W - MARGIN, FOOTER_RULE_Y);

  const footerY = PAGE_H - 9.2;
  setFontStyle(doc, 'helvetica', 'normal', 7.5, COLOR_BRONZE);

  let cursorX = MARGIN;
  doc.textWithLink(AGENCY.websiteLabel, cursorX, footerY, { url: AGENCY.websiteUrl });
  cursorX += doc.getTextWidth(AGENCY.websiteLabel) + 3.2;

  const sep = '|';
  doc.text(sep, cursorX, footerY);
  cursorX += doc.getTextWidth(sep) + 3.2;

  doc.textWithLink(AGENCY.email, cursorX, footerY, { url: `mailto:${AGENCY.email}` });
  cursorX += doc.getTextWidth(AGENCY.email) + 3.2;

  doc.text(sep, cursorX, footerY);
  cursorX += doc.getTextWidth(sep) + 3.2;

  doc.textWithLink(AGENCY.phoneDisplay, cursorX, footerY, { url: AGENCY.phoneHref });

  doc.text(`Page ${pageNum} of ${totalLabel}`, PAGE_W - MARGIN, footerY, {
    align: 'right',
  });
}

function drawSectionHeading(doc: jsPDF, eyebrow: string, title: string, startY: number): number {
  setFontStyle(doc, 'helvetica', 'bold', 7.6, COLOR_BRONZE);
  doc.text(pdfSafe(eyebrow).toUpperCase(), MARGIN, startY);

  setFontStyle(doc, 'times', 'bold', 18, COLOR_FOREST);
  const lines = wrapLines(doc, title, CONTENT_W);
  const lineH = ptToLineMm(18, 1.18);
  drawLines(doc, lines, MARGIN, startY + 7.2, lineH);
  return startY + 7.2 + lines.length * lineH + 2.2;
}

function drawBandLabel(
  doc: jsPDF,
  text: string,
  y: number,
  color: [number, number, number],
): number {
  setFontStyle(doc, 'helvetica', 'bold', 7.8, color);
  doc.text(pdfSafe(text).toUpperCase(), MARGIN, y);
  return y + 4.4;
}

export interface GeneratedPdfSummary {
  doc: jsPDF;
  pageCount: number;
  tocTargets: number[];
}

export function buildProposalPdfDocument(): GeneratedPdfSummary {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const tocTargets: number[] = [];

  // =========================================================================
  // PAGE 1: Dark Forest Editorial Cover + Clickable Table of Contents
  // =========================================================================
  doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  // Subtle gold left architectural accent bar
  doc.setFillColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.rect(MARGIN, 22, 1.1, 13, 'F');

  doc.addImage(REX_LOGO_LIGHT_DATA_URI, 'PNG', MARGIN + 5, 22, 42, 42 / REX_LOGO_ASPECT);

  setFontStyle(doc, 'helvetica', 'bold', 8, COLOR_GOLD);
  doc.text('COMMERCIAL GROWTH PROPOSAL', MARGIN, 52);

  setFontStyle(doc, 'times', 'bold', 30, COLOR_IVORY);
  const titleLines = wrapLines(doc, CLIENT.name, CONTENT_W);
  let cy = drawLines(doc, titleLines, MARGIN, 66, 12.2);

  setFontStyle(doc, 'helvetica', 'normal', 10.2, COLOR_SAND);
  cy = drawWrapped(doc, `${CLIENT.address}  |  ${CLIENT.hours}`, MARGIN, cy + 1, CONTENT_W, 5.2);

  doc.setDrawColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.setLineWidth(0.55);
  doc.line(MARGIN, cy + 6, MARGIN + 46, cy + 6);

  setFontStyle(doc, 'times', 'normal', 13, COLOR_IVORY);
  drawWrapped(doc, HERO_HOOK.strategicObjective, MARGIN, cy + 18, CONTENT_W - 6, 6.4);

  // Clickable Chapter Table of Contents on Cover
  setFontStyle(doc, 'helvetica', 'bold', 7.8, COLOR_GOLD);
  doc.text('PROPOSAL CHAPTERS   |   CLICK ANY CHAPTER TO JUMP', MARGIN, 146);

  const chapterPages = [2, 3, 4, 5, 6, 7, 8, 9];
  let tocY = 158;
  CHAPTER_NAV.forEach((chapter, idx) => {
    const targetPage = chapterPages[idx];
    tocTargets.push(targetPage);

    doc.setDrawColor(250, 248, 244);
    doc.setLineWidth(0.12);
    doc.line(MARGIN, tocY + 3.8, PAGE_W - MARGIN, tocY + 3.8);

    setFontStyle(doc, 'courier', 'bold', 9.2, COLOR_GOLD);
    doc.text(chapter.number, MARGIN, tocY);

    setFontStyle(doc, 'helvetica', 'normal', 10.2, COLOR_IVORY);
    doc.textWithLink(pdfSafe(chapter.title), MARGIN + 12, tocY, { pageNumber: targetPage });

    setFontStyle(doc, 'courier', 'normal', 9, COLOR_SAND);
    doc.text(String(targetPage), PAGE_W - MARGIN, tocY, { align: 'right' });
    tocY += 11.4;
  });

  // Cover bottom rule & dynamically spaced clickable contact links
  doc.setDrawColor(229, 198, 160);
  doc.setLineWidth(0.15);
  doc.line(MARGIN, PAGE_H - 29, PAGE_W - MARGIN, PAGE_H - 29);

  setFontStyle(doc, 'helvetica', 'normal', 8.3, COLOR_IVORY);
  const linkY = PAGE_H - 21;
  let lx = MARGIN;
  doc.textWithLink(AGENCY.websiteLabel, lx, linkY, { url: AGENCY.websiteUrl });
  lx += doc.getTextWidth(AGENCY.websiteLabel) + 8;

  doc.textWithLink(AGENCY.email, lx, linkY, { url: `mailto:${AGENCY.email}` });
  lx += doc.getTextWidth(AGENCY.email) + 8;

  const waLabel = `WhatsApp ${AGENCY.phoneDisplay}`;
  doc.textWithLink(waLabel, lx, linkY, { url: AGENCY.whatsappHref });

  doc.textWithLink('Call Direct', PAGE_W - MARGIN, linkY, {
    url: AGENCY.phoneHref,
    align: 'right',
  });

  // =========================================================================
  // PAGE 2: Chapter 01 · The Urgent Wake Up
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 01 | The Urgent Wake Up');
  let y = drawSectionHeading(doc, HERO_HOOK.eyebrow, HERO_HOOK.headline, CONTENT_TOP_Y);

  setFontStyle(doc, 'helvetica', 'normal', 9.2, COLOR_BODY);
  y = drawWrapped(doc, HERO_HOOK.subhead, MARGIN, y, CONTENT_W, ptToLineMm(9.2, 1.38)) + 4.5;

  // Verified Client Snapshot box with dynamic link spacing
  const snapLines = wrapLines(
    doc,
    `${CLIENT.address}  |  ${CLIENT.hours}  |  ${CLIENT.followersLabel}`,
    CONTENT_W - 10,
  );
  const snapH = 7 + snapLines.length * 4.4 + 8.5;
  doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
  doc.rect(MARGIN, y, CONTENT_W, snapH, 'F');

  setFontStyle(doc, 'helvetica', 'bold', 7.3, COLOR_BRONZE);
  doc.text('VERIFIED CLIENT SNAPSHOT', MARGIN + 5, y + 5.5);

  setFontStyle(doc, 'helvetica', 'normal', 8.5, COLOR_FOREST);
  const afterSnap = drawLines(doc, snapLines, MARGIN + 5, y + 10.6, 4.4);

  setFontStyle(doc, 'helvetica', 'bold', 8, COLOR_BRONZE);
  const mapsText = 'Open Google Maps';
  doc.textWithLink(mapsText, MARGIN + 5, afterSnap + 2.2, { url: CLIENT.mapsUrl });
  const igX = MARGIN + 5 + doc.getTextWidth(mapsText) + 9;
  doc.textWithLink(`Instagram ${CLIENT.handle}`, igX, afterSnap + 2.2, { url: CLIENT.instagramUrl });

  y += snapH + 6.5;

  // Helper to render dynamically measured index cards with exact fit
  const renderMeasuredIndexCard = (
    item: { index: string; title: string; detail: string; impact: string },
    bg: [number, number, number],
    accent: [number, number, number],
  ) => {
    const innerX = MARGIN + 12;
    const innerW = CONTENT_W - 16.5;
    setFontStyle(doc, 'helvetica', 'normal', 8, COLOR_BODY);
    const detailLines = wrapLines(doc, item.detail, innerW);
    const detailLineH = ptToLineMm(8, 1.32);
    const cardH = 4.6 + 4.3 + detailLines.length * detailLineH + 3.2;

    doc.setFillColor(bg[0], bg[1], bg[2]);
    doc.rect(MARGIN, y, CONTENT_W, cardH, 'F');

    // Slim left accent rule
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(MARGIN, y, 1.0, cardH, 'F');

    setFontStyle(doc, 'courier', 'bold', 7.6, accent);
    doc.text(item.index, MARGIN + 4.2, y + 5.2);

    setFontStyle(doc, 'helvetica', 'bold', 9, COLOR_FOREST);
    doc.text(pdfSafe(item.title), innerX, y + 5.2);

    setFontStyle(doc, 'helvetica', 'normal', 8, COLOR_BODY);
    drawLines(doc, detailLines, innerX, y + 9.4, detailLineH);

    y += cardH + 2.6;
  };

  y = drawBandLabel(doc, 'What Waiting Costs You Every Day', y, COLOR_TERRACOTTA);
  WAITING_COSTS.forEach((card) => {
    renderMeasuredIndexCard(card, COLOR_WARM_LEAK, COLOR_TERRACOTTA);
  });

  y += 3.5;
  y = drawBandLabel(doc, 'Immediate Business Gains', y, COLOR_FOREST);
  IMMEDIATE_GAINS.forEach((card) => {
    renderMeasuredIndexCard(card, COLOR_STONE, COLOR_BRONZE);
  });

  addPageFooter(doc, 2);

  // =========================================================================
  // PAGE 3: Chapter 02 · Brand Audit & Revenue Leak
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 02 | Brand Audit & Revenue Leak');
  y = drawSectionHeading(doc, 'Chapter 02 | Brand Audit', 'Assets Already Paid For vs Strategic Leaks Fixed', CONTENT_TOP_Y);

  y = drawBandLabel(doc, 'Assets Already Paid For (Strengths to Protect)', y, COLOR_FOREST);
  setFontStyle(doc, 'helvetica', 'normal', 8.9, COLOR_BODY);
  const strengthLineH = ptToLineMm(8.9, 1.36);
  AUDIT_STRENGTHS.forEach((s) => {
    drawBulletDot(doc, MARGIN + 2.2, y, COLOR_BRONZE, 0.7);
    y = drawWrapped(doc, s, MARGIN + 6, y, CONTENT_W - 7, strengthLineH) + 1.8;
  });

  y += 5;
  y = drawBandLabel(doc, 'Specific Strategic Leaks Fixed', y, COLOR_TERRACOTTA);

  AUDIT_LEAKS.forEach((row) => {
    const innerW = CONTENT_W - 10;
    setFontStyle(doc, 'helvetica', 'normal', 8, COLOR_TERRACOTTA);
    const obsLines = wrapLines(doc, `Observation: ${row.assetOrObservation}`, innerW);
    setFontStyle(doc, 'helvetica', 'normal', 8, COLOR_FOREST);
    const fixLines = wrapLines(doc, `Fix: ${row.leakFixed}`, innerW);
    const lineH = ptToLineMm(8, 1.32);

    const cardH = 5.5 + 4.4 + obsLines.length * lineH + 1.2 + fixLines.length * lineH + 3.2;
    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, cardH, 'F');
    doc.setFillColor(COLOR_TERRACOTTA[0], COLOR_TERRACOTTA[1], COLOR_TERRACOTTA[2]);
    doc.rect(MARGIN, y, 0.9, cardH, 'F');

    setFontStyle(doc, 'helvetica', 'bold', 9.2, COLOR_FOREST);
    doc.text(pdfSafe(row.area), MARGIN + 5, y + 5.8);

    setFontStyle(doc, 'helvetica', 'normal', 8, COLOR_TERRACOTTA);
    const afterObs = drawLines(doc, obsLines, MARGIN + 5, y + 10.3, lineH);

    setFontStyle(doc, 'helvetica', 'normal', 8, COLOR_FOREST);
    drawLines(doc, fixLines, MARGIN + 5, afterObs + 1.0, lineH);

    y += cardH + 2.8;
  });

  addPageFooter(doc, 3);

  // =========================================================================
  // PAGE 4: Chapter 03 · Competitive Landscape (All 6 Rivals)
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 03 | Competitive Landscape');
  y = drawSectionHeading(doc, 'Chapter 03 | 6 Karachi Rivals', 'Where Local Coffee & Lounge Attention Leaks Today', CONTENT_TOP_Y);

  COMPETITORS.forEach((rival, idx) => {
    const innerW = CONTENT_W - 10;
    const bodyLineH = ptToLineMm(7.5, 1.28);

    setFontStyle(doc, 'helvetica', 'italic', 7.5, COLOR_BRONZE);
    const posLines = wrapLines(doc, rival.positioning, innerW);

    setFontStyle(doc, 'helvetica', 'normal', 7.5, COLOR_TERRACOTTA);
    const stealLines = wrapLines(doc, `Why they steal orders: ${rival.whyTheySteal}`, innerW);

    setFontStyle(doc, 'helvetica', 'normal', 7.5, COLOR_FOREST);
    const counterLines = wrapLines(doc, `Mercado counter strategy: ${rival.counterStrategy}`, innerW);

    const cardH =
      6.4 +
      posLines.length * 3.4 +
      1.1 +
      stealLines.length * bodyLineH +
      1.1 +
      counterLines.length * bodyLineH +
      3.0;

    doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
    doc.rect(MARGIN, y, CONTENT_W, cardH, 'F');

    setFontStyle(doc, 'courier', 'bold', 7.6, COLOR_BRONZE);
    doc.text(`0${idx + 1}`, MARGIN + 4.5, y + 5.2);

    setFontStyle(doc, 'times', 'bold', 10.8, COLOR_FOREST);
    doc.text(pdfSafe(rival.name), MARGIN + 12.5, y + 5.2);

    setFontStyle(doc, 'helvetica', 'italic', 7.5, COLOR_BRONZE);
    let ry = drawLines(doc, posLines, MARGIN + 4.5, y + 9.2, 3.4) + 1.0;

    setFontStyle(doc, 'helvetica', 'normal', 7.5, COLOR_TERRACOTTA);
    ry = drawLines(doc, stealLines, MARGIN + 4.5, ry, bodyLineH) + 1.0;

    setFontStyle(doc, 'helvetica', 'normal', 7.5, COLOR_FOREST);
    drawLines(doc, counterLines, MARGIN + 4.5, ry, bodyLineH);

    y += cardH + 2.6;
  });

  addPageFooter(doc, 4);

  // =========================================================================
  // PAGE 5: Chapter 04 · Core Growth Architecture (Zero Pricing!)
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 04 | Core Growth Architecture');
  y = drawSectionHeading(doc, 'Chapter 04 | 8 Core Stations', 'One Integrated Growth System Around Mercado', CONTENT_TOP_Y);

  GROWTH_SERVICES.forEach((service) => {
    const innerW = CONTENT_W - 10;
    const bodyLineH = ptToLineMm(8.1, 1.32);

    setFontStyle(doc, 'helvetica', 'normal', 8.1, COLOR_BODY);
    const bodyLines = wrapLines(
      doc,
      `${service.execution} Outcome: ${service.commercialOutcome}`,
      innerW,
    );
    const cardH = 5.4 + 5.2 + bodyLines.length * bodyLineH + 3.8;

    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, cardH, 'F');
    doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.rect(MARGIN, y, 0.9, cardH, 'F');

    setFontStyle(doc, 'courier', 'bold', 7.4, COLOR_BRONZE);
    doc.text(
      pdfSafe(`${service.number}  |  ${service.classification.toUpperCase()}`),
      MARGIN + 5,
      y + 5.2,
    );

    setFontStyle(doc, 'times', 'bold', 11.2, COLOR_FOREST);
    doc.text(pdfSafe(service.title), MARGIN + 5, y + 10.2);

    setFontStyle(doc, 'helvetica', 'normal', 8.1, COLOR_BODY);
    drawLines(doc, bodyLines, MARGIN + 5, y + 14.8, bodyLineH);

    y += cardH + 2.8;
  });

  addPageFooter(doc, 5);

  // =========================================================================
  // PAGE 6: Chapter 05 · Search, Reviews & Direct Conversion
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 05 | Search, Reviews & Conversion');
  y = drawSectionHeading(doc, 'Chapter 05 | Local Search & GEO', 'Capturing High Intent Local Coffee Searches', CONTENT_TOP_Y);

  SEARCH_CONVERSION_PILLARS.forEach((pillar) => {
    const innerW = CONTENT_W - 14;
    const sumLineH = ptToLineMm(9.4, 1.38);
    const ptLineH = ptToLineMm(9.0, 1.36);

    setFontStyle(doc, 'helvetica', 'normal', 9.4, COLOR_BODY);
    const sumLines = wrapLines(doc, pillar.summary, innerW);

    setFontStyle(doc, 'helvetica', 'normal', 9.0, COLOR_BODY);
    const wrappedPoints = pillar.points.map((pt) => wrapLines(doc, pt, innerW - 5));
    const pointsTotalH = wrappedPoints.reduce((acc, lines) => acc + lines.length * ptLineH + 2.6, 0);

    const cardH = 8.5 + 8.0 + sumLines.length * sumLineH + 4.5 + pointsTotalH + 5.0;

    doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
    doc.rect(MARGIN, y, CONTENT_W, cardH, 'F');
    doc.setFillColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.rect(MARGIN, y, 1.1, cardH, 'F');

    setFontStyle(doc, 'courier', 'bold', 8.5, COLOR_BRONZE);
    doc.text(`PILLAR ${pillar.number}`, MARGIN + 7, y + 8.2);

    setFontStyle(doc, 'times', 'bold', 14, COLOR_FOREST);
    doc.text(pdfSafe(pillar.title), MARGIN + 7, y + 15.8);

    setFontStyle(doc, 'helvetica', 'normal', 9.4, COLOR_BODY);
    let py = drawLines(doc, sumLines, MARGIN + 7, y + 23.0, sumLineH) + 3.8;

    setFontStyle(doc, 'helvetica', 'normal', 9.0, COLOR_BODY);
    wrappedPoints.forEach((lines) => {
      drawBulletDot(doc, MARGIN + 8.5, py, COLOR_BRONZE, 0.7);
      py = drawLines(doc, lines, MARGIN + 12, py, ptLineH) + 2.4;
    });

    y += cardH + 6.5;
  });

  addPageFooter(doc, 6);

  // =========================================================================
  // PAGE 7: Chapter 06 · Local Buzz, Campaigns & Sales Funnel
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 06 | Local Buzz & Funnel');
  y = drawSectionHeading(doc, 'Chapter 06 | Content & Loyalty', '12 Monthly Reels, Campaigns & 4 Stage Sales Funnel', CONTENT_TOP_Y);

  BUZZ_PILLARS.forEach((p) => {
    setFontStyle(doc, 'times', 'bold', 10.6, COLOR_FOREST);
    doc.text(pdfSafe(`${p.number}  |  ${p.title}`), MARGIN, y);
    setFontStyle(doc, 'helvetica', 'normal', 8.2, COLOR_BODY);
    y = drawWrapped(doc, p.summary, MARGIN, y + 4.3, CONTENT_W, ptToLineMm(8.2, 1.28)) + 2.6;
  });

  y += 1.5;
  y = drawBandLabel(doc, 'Monthly Reels Distribution (12 Total Original Reels)', y, COLOR_BRONZE);

  const catColW = 54;
  const qtyColW = 14;
  const purposeColX = MARGIN + catColW;
  const purposeColW = CONTENT_W - catColW - qtyColW - 4;

  CONTENT_DISTRIBUTION.forEach((item) => {
    setFontStyle(doc, 'helvetica', 'normal', 8.0, COLOR_BODY);
    const pLines = wrapLines(doc, item.purpose, purposeColW);
    const rowH = Math.max(8.0, 3.4 + pLines.length * 3.5 + 1.8);

    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    doc.setDrawColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.setLineWidth(0.08);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    setFontStyle(doc, 'helvetica', 'bold', 8.2, COLOR_FOREST);
    doc.text(pdfSafe(item.category), MARGIN + 4, y + 5.2);

    setFontStyle(doc, 'helvetica', 'normal', 8.0, COLOR_BODY);
    drawLines(doc, pLines, purposeColX, y + 5.2, 3.5);

    setFontStyle(doc, 'courier', 'bold', 8.5, COLOR_FOREST);
    doc.text(String(item.quantity), PAGE_W - MARGIN - 4.5, y + 5.2, { align: 'right' });

    y += rowH + 0.9;
  });

  y += 6.5;
  y = drawBandLabel(doc, 'Four Stage Sales Funnel', y, COLOR_BRONZE);

  SALES_FUNNEL.forEach((stage) => {
    const innerW = CONTENT_W - 9;
    const fLineH = ptToLineMm(7.9, 1.28);
    setFontStyle(doc, 'helvetica', 'normal', 7.9, COLOR_BODY);
    const bodyLines = wrapLines(doc, `${stage.description} Example: ${stage.example}`, innerW);
    const cardH = 4.6 + 3.9 + bodyLines.length * fLineH + 2.5;

    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, cardH, 'F');
    doc.setFillColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.rect(MARGIN, y, 0.9, cardH, 'F');

    setFontStyle(doc, 'courier', 'bold', 7.5, COLOR_BRONZE);
    doc.text(pdfSafe(`${stage.step}  |  ${stage.stage.toUpperCase()}`), MARGIN + 4.5, y + 4.6);

    setFontStyle(doc, 'helvetica', 'normal', 7.9, COLOR_BODY);
    drawLines(doc, bodyLines, MARGIN + 4.5, y + 8.8, fLineH);

    y += cardH + 1.8;
  });

  y += 2.8;
  y = drawBandLabel(doc, 'Meta Ad Campaign Structure', y, COLOR_BRONZE);
  AD_CAMPAIGN_TIERS.forEach((tier) => {
    setFontStyle(doc, 'helvetica', 'bold', 8, COLOR_FOREST);
    const prefix = `${pdfSafe(tier.type)}: `;
    const prefixW = doc.getTextWidth(prefix);
    doc.text(prefix, MARGIN, y);

    setFontStyle(doc, 'helvetica', 'normal', 8, COLOR_BODY);
    const restLines = wrapLines(doc, tier.objective, CONTENT_W - prefixW);
    drawLines(doc, restLines, MARGIN + prefixW, y, 3.6);
    y += Math.max(1, restLines.length) * 3.6 + 1.6;
  });

  addPageFooter(doc, 7);

  // =========================================================================
  // PAGE 8: Chapter 07 · 6 Month Roadmap & Accountability
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 07 | 6 Month Roadmap');
  y = drawSectionHeading(doc, 'Chapter 07 | Roadmap & Accountability', 'From Audit Foundation to Repeat Customer Scale', CONTENT_TOP_Y);

  ROADMAP_PHASES.forEach((phase) => {
    const innerW = CONTENT_W - 12;
    const objLineH = ptToLineMm(8.3, 1.32);
    const actLineH = ptToLineMm(8.0, 1.32);

    setFontStyle(doc, 'helvetica', 'normal', 8.3, COLOR_BODY);
    const objLines = wrapLines(doc, phase.objective, innerW);

    setFontStyle(doc, 'helvetica', 'normal', 8.0, COLOR_BODY);
    const actWrapped = phase.actions.slice(0, 3).map((act) => wrapLines(doc, act, innerW - 6));
    const actsH = actWrapped.reduce((sum, lines) => sum + lines.length * actLineH + 1.4, 0);

    const cardH = 6.2 + 6.8 + objLines.length * objLineH + 2.8 + actsH + 3.8;

    doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
    doc.rect(MARGIN, y, CONTENT_W, cardH, 'F');
    doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.rect(MARGIN, y, 1.0, cardH, 'F');

    setFontStyle(doc, 'courier', 'bold', 7.6, COLOR_BRONZE);
    doc.text(
      pdfSafe(`${phase.phase.toUpperCase()}  |  ${phase.window.toUpperCase()}`),
      MARGIN + 5.5,
      y + 6.2,
    );

    setFontStyle(doc, 'times', 'bold', 12.2, COLOR_FOREST);
    doc.text(pdfSafe(phase.title), MARGIN + 5.5, y + 12.6);

    setFontStyle(doc, 'helvetica', 'normal', 8.3, COLOR_BODY);
    let ay = drawLines(doc, objLines, MARGIN + 5.5, y + 18.0, objLineH) + 2.2;

    setFontStyle(doc, 'helvetica', 'normal', 8.0, COLOR_BODY);
    actWrapped.forEach((lines) => {
      drawBulletDot(doc, MARGIN + 7.2, ay, COLOR_BRONZE, 0.58);
      ay = drawLines(doc, lines, MARGIN + 10.2, ay, actLineH) + 1.4;
    });

    y += cardH + 3.6;
  });

  y += 2;
  y = drawBandLabel(doc, 'Three Pillar Commercial Accountability', y, COLOR_BRONZE);
  ACCOUNTABILITY_PILLARS.forEach((ap) => {
    setFontStyle(doc, 'helvetica', 'bold', 8.8, COLOR_FOREST);
    doc.text(pdfSafe(`${ap.number}  |  ${ap.title}`), MARGIN, y);
    setFontStyle(doc, 'helvetica', 'normal', 8.1, COLOR_BODY);
    y = drawWrapped(doc, ap.summary, MARGIN, y + 4.3, CONTENT_W, ptToLineMm(8.1, 1.32)) + 3.2;
  });

  y += 2.5;
  y = drawBandLabel(doc, 'Key Performance Indicators', y, COLOR_BRONZE);

  const kpiCatW = 48;
  const kpiIndX = MARGIN + kpiCatW;
  const kpiIndW = CONTENT_W - kpiCatW;

  KPI_MATRIX.forEach((k) => {
    setFontStyle(doc, 'helvetica', 'normal', 8.1, COLOR_BODY);
    const indLines = wrapLines(doc, k.indicators, kpiIndW);
    const rowH = Math.max(5.5, indLines.length * 3.8 + 1.6);

    doc.setDrawColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.setLineWidth(0.06);
    doc.line(MARGIN, y + rowH - 1.2, PAGE_W - MARGIN, y + rowH - 1.2);

    setFontStyle(doc, 'helvetica', 'bold', 8.1, COLOR_FOREST);
    doc.text(pdfSafe(k.category), MARGIN, y + 1.8);

    setFontStyle(doc, 'helvetica', 'normal', 8.1, COLOR_BODY);
    drawLines(doc, indLines, kpiIndX, y + 1.8, 3.8);

    y += rowH + 0.8;
  });

  addPageFooter(doc, 8);

  // =========================================================================
  // PAGE 9: Chapter 08 · Investment & Single Column Deliverables (ONLY Price Section!)
  // =========================================================================
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 08 | Investment & Booking');
  y = drawSectionHeading(doc, 'Chapter 08 | Investment', 'Monthly Deliverables & Order Your Growth', CONTENT_TOP_Y);

  // Dark Forest Confirmed Retainer Banner
  doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.rect(MARGIN, y, CONTENT_W, 25, 'F');
  doc.setFillColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.rect(MARGIN, y, 1.4, 25, 'F');

  setFontStyle(doc, 'helvetica', 'bold', 7.5, COLOR_GOLD);
  doc.text('CONFIRMED MONTHLY RETAINER (AD SPEND SEPARATE)', MARGIN + 6, y + 7.5);

  setFontStyle(doc, 'courier', 'bold', 20, COLOR_IVORY);
  doc.text(`${formatPkr(TOTAL_MONTHLY_RETAINER_PKR)} / month`, MARGIN + 6, y + 17.5);

  setFontStyle(doc, 'helvetica', 'normal', 7.8, COLOR_SAND);
  doc.text('All 8 core monthly services included below', PAGE_W - MARGIN - 6, y + 17.5, { align: 'right' });
  y += 31;

  // MANDATORY Single Column Deliverables List (01..08 stacked vertically)
  y = drawBandLabel(doc, 'Single Column Monthly Deliverables Breakdown', y, COLOR_BRONZE);

  const priceReserveW = 30; // strict right gutter so descriptions NEVER collide with price
  const descX = MARGIN + 11;
  const descW = CONTENT_W - 11 - priceReserveW - 4;

  GROWTH_SERVICES.forEach((service) => {
    setFontStyle(doc, 'helvetica', 'normal', 7.6, COLOR_BODY);
    const summaryLines = wrapLines(doc, service.deliverableSummary, descW);
    const rowH = Math.max(12.8, 6.2 + summaryLines.length * 3.4 + 2.8);

    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    doc.setDrawColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.setLineWidth(0.1);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    setFontStyle(doc, 'courier', 'bold', 8.2, COLOR_BRONZE);
    doc.text(service.number, MARGIN + 3.5, y + 5.6);

    setFontStyle(doc, 'helvetica', 'bold', 8.8, COLOR_FOREST);
    doc.text(pdfSafe(service.title), descX, y + 5.6);

    setFontStyle(doc, 'helvetica', 'normal', 7.6, COLOR_BODY);
    drawLines(doc, summaryLines, descX, y + 9.6, 3.4);

    setFontStyle(doc, 'courier', 'bold', 8.8, COLOR_FOREST);
    doc.text(formatPkr(service.monthlyPricePkr), PAGE_W - MARGIN - 4, y + 6.4, { align: 'right' });

    y += rowH + 0.6;
  });

  y += 5;
  y = drawBandLabel(doc, 'Optional Out of Scope Add Ons (Custom Quotation Required)', y, COLOR_BRONZE);
  OPTIONAL_ADDONS.forEach((addon) => {
    setFontStyle(doc, 'courier', 'normal', 7.5, COLOR_BRONZE);
    const scopeW = doc.getTextWidth(pdfSafe(addon.scope));
    const titleMaxW = CONTENT_W - scopeW - 10;

    drawBulletDot(doc, MARGIN + 1.8, y, COLOR_BRONZE, 0.55);
    setFontStyle(doc, 'helvetica', 'bold', 8.1, COLOR_FOREST);
    const tLines = wrapLines(doc, addon.title, titleMaxW);
    drawLines(doc, tLines, MARGIN + 4.8, y, 3.6);

    setFontStyle(doc, 'courier', 'normal', 7.5, COLOR_BRONZE);
    doc.text(pdfSafe(addon.scope), PAGE_W - MARGIN, y, { align: 'right' });

    y += Math.max(1, tLines.length) * 3.6 + 1.8;
  });

  y += 4;
  y = drawBandLabel(doc, 'What We Need From Mercado', y, COLOR_BRONZE);
  setFontStyle(doc, 'helvetica', 'normal', 7.8, COLOR_BODY);
  CLIENT_RESPONSIBILITIES.slice(0, 5).forEach((item) => {
    drawBulletDot(doc, MARGIN + 1.8, y, COLOR_FOREST, 0.55);
    y = drawWrapped(doc, item, MARGIN + 4.8, y, CONTENT_W - 6, 3.6) + 1.4;
  });

  // Final Booking Action Bar with dynamically spaced clickable Email / WhatsApp / Call links
  const barH = 20;
  y = Math.min(Math.max(y + 4, 250), CONTENT_BOTTOM_Y - barH);
  doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.rect(MARGIN, y, CONTENT_W, barH, 'F');

  setFontStyle(doc, 'times', 'bold', 10.8, COLOR_IVORY);
  doc.text('Ready to launch Mercado Coffee Bar growth?', MARGIN + 5.5, y + 7.8);

  setFontStyle(doc, 'helvetica', 'bold', 8.0, COLOR_GOLD);
  let bx = MARGIN + 5.5;
  const actionY = y + 14.5;
  const emailLabel = `Email ${AGENCY.email}`;
  doc.textWithLink(emailLabel, bx, actionY, { url: `mailto:${AGENCY.email}` });
  bx += doc.getTextWidth(emailLabel) + 7;

  const waAction = `WhatsApp ${AGENCY.phoneDisplay}`;
  doc.textWithLink(waAction, bx, actionY, { url: AGENCY.whatsappHref });
  bx += doc.getTextWidth(waAction) + 7;

  doc.textWithLink('Call Now', bx, actionY, { url: AGENCY.phoneHref });

  doc.textWithLink(AGENCY.websiteLabel, PAGE_W - MARGIN - 5.5, actionY, {
    url: AGENCY.websiteUrl,
    align: 'right',
  });

  addPageFooter(doc, 9);

  return {
    doc,
    pageCount: doc.getNumberOfPages(),
    tocTargets,
  };
}

// Synchronous PDF download trigger (zero async/await before doc.save)
export function downloadProposalPdfSync(): void {
  const { doc } = buildProposalPdfDocument();
  doc.save('RexMedia_MercadoCoffeeBar_CommercialGrowthProposal.pdf');
}
