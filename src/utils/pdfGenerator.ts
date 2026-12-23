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
const MARGIN = 18;
const CONTENT_W = PAGE_W - MARGIN * 2;

const COLOR_FOREST: [number, number, number] = [9, 59, 50];
const COLOR_IVORY: [number, number, number] = [250, 248, 244];
const COLOR_STONE: [number, number, number] = [242, 239, 233];
const COLOR_GOLD: [number, number, number] = [255, 202, 40];
const COLOR_SAND: [number, number, number] = [229, 198, 160];
const COLOR_BRONZE: [number, number, number] = [122, 82, 44];
const COLOR_TERRACOTTA: [number, number, number] = [154, 52, 18];
const COLOR_BODY: [number, number, number] = [32, 48, 44];

function fillLightPage(doc: jsPDF, tint: 'ivory' | 'stone' = 'ivory') {
  const bg = tint === 'ivory' ? COLOR_IVORY : COLOR_STONE;
  doc.setFillColor(bg[0], bg[1], bg[2]);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
}

function addPageHeader(doc: jsPDF, chapterLabel: string) {
  doc.addImage(REX_LOGO_DARK_DATA_URI, 'PNG', MARGIN, 10, 22, 22 / REX_LOGO_ASPECT);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text(`${CLIENT.name.toUpperCase()}  ·  ${chapterLabel.toUpperCase()}`, PAGE_W - MARGIN, 15, {
    align: 'right',
  });
  doc.setDrawColor(9, 59, 50);
  doc.setLineWidth(0.2);
  doc.line(MARGIN, 21, PAGE_W - MARGIN, 21);
}

function addPageFooter(doc: jsPDF, pageNum: number, totalLabel?: string) {
  doc.setDrawColor(9, 59, 50);
  doc.setLineWidth(0.2);
  doc.line(MARGIN, PAGE_H - 15, PAGE_W - MARGIN, PAGE_H - 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.textWithLink(AGENCY.websiteLabel, MARGIN, PAGE_H - 9.5, { url: AGENCY.websiteUrl });
  doc.text(`·  ${AGENCY.email}  ·  ${AGENCY.phoneDisplay}`, MARGIN + 26, PAGE_H - 9.5);
  doc.text(`Page ${pageNum}${totalLabel ? ` of ${totalLabel}` : ''}`, PAGE_W - MARGIN, PAGE_H - 9.5, {
    align: 'right',
  });
}

function drawSectionHeading(doc: jsPDF, eyebrow: string, title: string, startY: number): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text(eyebrow.toUpperCase(), MARGIN, startY);

  doc.setFont('times', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  const lines = doc.splitTextToSize(title, CONTENT_W) as string[];
  doc.text(lines, MARGIN, startY + 8);
  return startY + 8 + lines.length * 7.5 + 3;
}

function drawWrapped(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

export interface GeneratedPdfSummary {
  doc: jsPDF;
  pageCount: number;
  tocTargets: number[];
}

export function buildProposalPdfDocument(): GeneratedPdfSummary {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const tocTargets: number[] = [];

  // PAGE 1: Dark Forest Editorial Cover + Clickable Table of Contents
  doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  doc.addImage(REX_LOGO_LIGHT_DATA_URI, 'PNG', MARGIN, 22, 46, 46 / REX_LOGO_ASPECT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.text('COMMERCIAL GROWTH PROPOSAL', MARGIN, 52);

  doc.setFont('times', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
  doc.text(CLIENT.name, MARGIN, 68);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(COLOR_SAND[0], COLOR_SAND[1], COLOR_SAND[2]);
  drawWrapped(doc, CLIENT.address + '  ·  ' + CLIENT.hours, MARGIN, 77, CONTENT_W, 5.5);

  doc.setDrawColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, 88, MARGIN + 48, 88);

  doc.setFont('times', 'normal');
  doc.setFontSize(13.5);
  doc.setTextColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
  drawWrapped(doc, HERO_HOOK.strategicObjective, MARGIN, 102, CONTENT_W, 6.8);

  // Clickable Chapter Table of Contents on Cover
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.text('PROPOSAL CHAPTERS  ·  CLICK ANY CHAPTER TO JUMP', MARGIN, 146);

  const chapterPages = [2, 3, 4, 5, 6, 7, 8, 9];
  let tocY = 158;
  CHAPTER_NAV.forEach((chapter, idx) => {
    const targetPage = chapterPages[idx];
    tocTargets.push(targetPage);
    doc.setDrawColor(250, 248, 244);
    doc.setLineWidth(0.1);
    doc.line(MARGIN, tocY + 3.5, PAGE_W - MARGIN, tocY + 3.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
    doc.text(chapter.number, MARGIN, tocY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.textWithLink(chapter.title, MARGIN + 12, tocY, { pageNumber: targetPage });

    doc.setFont('courier', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(COLOR_SAND[0], COLOR_SAND[1], COLOR_SAND[2]);
    doc.text(String(targetPage), PAGE_W - MARGIN, tocY, { align: 'right' });
    tocY += 11;
  });

  // Cover agency contact bar with clickable links
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
  doc.textWithLink(AGENCY.websiteLabel, MARGIN, PAGE_H - 22, { url: AGENCY.websiteUrl });
  doc.textWithLink(AGENCY.email, MARGIN + 42, PAGE_H - 22, { url: `mailto:${AGENCY.email}` });
  doc.textWithLink(`WhatsApp ${AGENCY.phoneDisplay}`, MARGIN + 92, PAGE_H - 22, {
    url: AGENCY.whatsappHref,
  });
  doc.textWithLink('Call Direct', PAGE_W - MARGIN, PAGE_H - 22, {
    url: AGENCY.phoneHref,
    align: 'right',
  });

  // PAGE 2: Chapter 01 · The Urgent Wake Up
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 01 · The Urgent Wake Up');
  let y = drawSectionHeading(doc, HERO_HOOK.eyebrow, HERO_HOOK.headline, 31);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
  y = drawWrapped(doc, HERO_HOOK.subhead, MARGIN, y, CONTENT_W, 5.2) + 6;

  // Verified client snapshot box with clickable Maps & Instagram links
  doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
  doc.rect(MARGIN, y, CONTENT_W, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('VERIFIED CLIENT SNAPSHOT', MARGIN + 5, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.text(`${CLIENT.address}  ·  ${CLIENT.hours}  ·  ${CLIENT.followersLabel}`, MARGIN + 5, y + 12.5);
  doc.textWithLink('Open Google Maps', MARGIN + 5, y + 19, { url: CLIENT.mapsUrl });
  doc.textWithLink(`Instagram ${CLIENT.handle}`, MARGIN + 48, y + 19, { url: CLIENT.instagramUrl });
  y += 32;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_TERRACOTTA[0], COLOR_TERRACOTTA[1], COLOR_TERRACOTTA[2]);
  doc.text('WHAT WAITING COSTS YOU EVERY DAY', MARGIN, y);
  y += 5;

  WAITING_COSTS.forEach((card) => {
    doc.setFillColor(251, 246, 241);
    doc.rect(MARGIN, y, CONTENT_W, 19, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(COLOR_TERRACOTTA[0], COLOR_TERRACOTTA[1], COLOR_TERRACOTTA[2]);
    doc.text(card.index, MARGIN + 4, y + 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(card.title, MARGIN + 12, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    drawWrapped(doc, card.detail, MARGIN + 12, y + 11, CONTENT_W - 16, 3.8);
    y += 22;
  });

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.text('IMMEDIATE BUSINESS GAINS', MARGIN, y);
  y += 5;

  IMMEDIATE_GAINS.forEach((card) => {
    doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
    doc.rect(MARGIN, y, CONTENT_W, 18, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(card.index, MARGIN + 4, y + 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(card.title, MARGIN + 12, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    drawWrapped(doc, card.detail, MARGIN + 12, y + 11, CONTENT_W - 16, 3.8);
    y += 21;
  });
  addPageFooter(doc, 2, '9');

  // PAGE 3: Chapter 02 · Brand Audit & Revenue Leak
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 02 · Brand Audit & The Revenue Leak');
  y = drawSectionHeading(doc, 'Chapter 02 · Brand Audit', 'Assets Already Paid For vs Strategic Leaks Fixed', 31);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.text('ASSETS ALREADY PAID FOR (STRENGTHS TO PROTECT)', MARGIN, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
  AUDIT_STRENGTHS.forEach((s) => {
    y = drawWrapped(doc, `·  ${s}`, MARGIN + 2, y, CONTENT_W - 4, 4.8) + 2;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_TERRACOTTA[0], COLOR_TERRACOTTA[1], COLOR_TERRACOTTA[2]);
  doc.text('SPECIFIC STRATEGIC LEAKS FIXED', MARGIN, y);
  y += 5;

  AUDIT_LEAKS.forEach((row) => {
    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, 20, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(row.area, MARGIN + 4, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(COLOR_TERRACOTTA[0], COLOR_TERRACOTTA[1], COLOR_TERRACOTTA[2]);
    drawWrapped(doc, `Observation: ${row.assetOrObservation}`, MARGIN + 4, y + 11, CONTENT_W - 8, 3.6);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    drawWrapped(doc, `Fix: ${row.leakFixed}`, MARGIN + 4, y + 16, CONTENT_W - 8, 3.6);
    y += 23;
  });
  addPageFooter(doc, 3, '9');

  // PAGE 4: Chapter 03 · Competitive Landscape (All 5 Rivals)
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 03 · Competitive Landscape');
  y = drawSectionHeading(doc, 'Chapter 03 · 5 Karachi Rivals', 'Where Local Coffee Attention Leaks Today', 31);

  COMPETITORS.forEach((rival, idx) => {
    doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
    doc.rect(MARGIN, y, CONTENT_W, 38, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(`0${idx + 1}`, MARGIN + 4, y + 7);
    doc.setFont('times', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(rival.name, MARGIN + 13, y + 7);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(rival.positioning, MARGIN + 4, y + 13.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(COLOR_TERRACOTTA[0], COLOR_TERRACOTTA[1], COLOR_TERRACOTTA[2]);
    const nextY = drawWrapped(doc, `Why they steal orders: ${rival.whyTheySteal}`, MARGIN + 4, y + 20, CONTENT_W - 8, 4.1);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    drawWrapped(doc, `Mercado counter strategy: ${rival.counterStrategy}`, MARGIN + 4, nextY + 1.5, CONTENT_W - 8, 4.1);
    y += 42;
  });
  addPageFooter(doc, 4, '9');

  // PAGE 5: Chapter 04 · Core Growth Architecture (No Pricing!)
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 04 · Core Growth Architecture');
  y = drawSectionHeading(doc, 'Chapter 04 · 8 Core Stations', 'One Integrated Growth System Around Mercado', 31);

  GROWTH_SERVICES.forEach((service) => {
    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, 25, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(`${service.number}  ·  ${service.classification.toUpperCase()}`, MARGIN + 4, y + 6);
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(service.title, MARGIN + 4, y + 11.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    drawWrapped(doc, `${service.execution} Outcome: ${service.commercialOutcome}`, MARGIN + 4, y + 16.5, CONTENT_W - 8, 3.6);
    y += 28;
  });
  addPageFooter(doc, 5, '9');

  // PAGE 6: Chapter 05 · Search, Reviews & Direct Conversion
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 05 · Search, Reviews & Conversion');
  y = drawSectionHeading(doc, 'Chapter 05 · Local Search & GEO', 'Capturing High Intent Local Coffee Searches', 31);

  SEARCH_CONVERSION_PILLARS.forEach((pillar) => {
    doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
    doc.rect(MARGIN, y, CONTENT_W, 60, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(`PILLAR ${pillar.number}`, MARGIN + 6, y + 9);
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(pillar.title, MARGIN + 6, y + 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    let py = drawWrapped(doc, pillar.summary, MARGIN + 6, y + 25, CONTENT_W - 12, 4.8) + 4;
    pillar.points.forEach((pt) => {
      py = drawWrapped(doc, `·  ${pt}`, MARGIN + 8, py, CONTENT_W - 16, 4.6) + 2;
    });
    y += 66;
  });
  addPageFooter(doc, 6, '9');

  // PAGE 7: Chapter 06 · Local Buzz, Campaigns & Sales Funnel
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 06 · Local Buzz & Funnel');
  y = drawSectionHeading(doc, 'Chapter 06 · Content & Loyalty', '12 Monthly Reels, Campaigns & 4 Stage Sales Funnel', 31);

  BUZZ_PILLARS.forEach((p) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(`${p.number} · ${p.title}`, MARGIN, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    y = drawWrapped(doc, p.summary, MARGIN, y + 5, CONTENT_W, 4.3) + 5;
  });

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('MONTHLY REELS DISTRIBUTION (12 TOTAL ORIGINAL REELS)', MARGIN, y);
  y += 5;
  CONTENT_DISTRIBUTION.forEach((item) => {
    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(item.category, MARGIN + 4, y + 6.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    doc.text(item.purpose, MARGIN + 56, y + 6.5);
    doc.setFont('courier', 'bold');
    doc.text(String(item.quantity), PAGE_W - MARGIN - 5, y + 6.5, { align: 'right' });
    y += 12;
  });

  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('FOUR STAGE SALES FUNNEL', MARGIN, y);
  y += 5;
  SALES_FUNNEL.forEach((stage) => {
    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, 16, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(`${stage.step} · ${stage.stage.toUpperCase()}`, MARGIN + 4, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    drawWrapped(doc, `${stage.description} Example: ${stage.example}`, MARGIN + 4, y + 11, CONTENT_W - 8, 3.8);
    y += 19;
  });

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('META AD CAMPAIGN STRUCTURE', MARGIN, y);
  y += 5;
  AD_CAMPAIGN_TIERS.forEach((tier) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    y = drawWrapped(doc, `${tier.type}: ${tier.objective}`, MARGIN, y, CONTENT_W, 4) + 2;
  });
  addPageFooter(doc, 7, '9');

  // PAGE 8: Chapter 07 · 6 Month Roadmap & Accountability
  doc.addPage();
  fillLightPage(doc, 'ivory');
  addPageHeader(doc, 'Chapter 07 · 6 Month Roadmap');
  y = drawSectionHeading(doc, 'Chapter 07 · Roadmap & Accountability', 'From Audit Foundation to Repeat Customer Scale', 31);

  ROADMAP_PHASES.forEach((phase) => {
    doc.setFillColor(COLOR_STONE[0], COLOR_STONE[1], COLOR_STONE[2]);
    doc.rect(MARGIN, y, CONTENT_W, 42, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(`${phase.phase.toUpperCase()}  ·  ${phase.window.toUpperCase()}`, MARGIN + 5, y + 7);
    doc.setFont('times', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(phase.title, MARGIN + 5, y + 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    let ay = drawWrapped(doc, phase.objective, MARGIN + 5, y + 20, CONTENT_W - 10, 3.8) + 2.5;
    phase.actions.slice(0, 3).forEach((act) => {
      ay = drawWrapped(doc, `·  ${act}`, MARGIN + 7, ay, CONTENT_W - 14, 3.6) + 1.2;
    });
    y += 46;
  });

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('THREE PILLAR COMMERCIAL ACCOUNTABILITY', MARGIN, y);
  y += 5;
  ACCOUNTABILITY_PILLARS.forEach((ap) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(`${ap.number} · ${ap.title}`, MARGIN, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    y = drawWrapped(doc, ap.summary, MARGIN, y + 4.5, CONTENT_W, 3.8) + 4.5;
  });

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('KEY PERFORMANCE INDICATORS', MARGIN, y);
  y += 5;
  KPI_MATRIX.forEach((k) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(k.category, MARGIN, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    doc.text(k.indicators, MARGIN + 48, y);
    y += 5.5;
  });
  addPageFooter(doc, 8, '9');

  // PAGE 9: Chapter 08 · Investment & Single Column Deliverables (ONLY Price Section!)
  doc.addPage();
  fillLightPage(doc, 'stone');
  addPageHeader(doc, 'Chapter 08 · Investment & Booking');
  y = drawSectionHeading(doc, 'Chapter 08 · Investment', 'Monthly Deliverables & Order Your Growth', 31);

  // Dark Forest Confirmed Retainer Banner
  doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.rect(MARGIN, y, CONTENT_W, 28, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.text('CONFIRMED MONTHLY RETAINER (AD SPEND SEPARATE)', MARGIN + 6, y + 8);
  doc.setFont('courier', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
  doc.text(`${formatPkr(TOTAL_MONTHLY_RETAINER_PKR)} / month`, MARGIN + 6, y + 19);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(COLOR_SAND[0], COLOR_SAND[1], COLOR_SAND[2]);
  doc.text('All 8 core monthly services included below', PAGE_W - MARGIN - 6, y + 19, { align: 'right' });
  y += 35;

  // MANDATORY Single Column Deliverables List (01..08 stacked vertically)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('SINGLE COLUMN MONTHLY DELIVERABLES BREAKDOWN', MARGIN, y);
  y += 4;

  GROWTH_SERVICES.forEach((service) => {
    doc.setFillColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
    doc.rect(MARGIN, y, CONTENT_W, 13.5, 'F');
    doc.setDrawColor(9, 59, 50);
    doc.setLineWidth(0.1);
    doc.line(MARGIN, y + 13.5, PAGE_W - MARGIN, y + 13.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(service.number, MARGIN + 3.5, y + 6.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.1);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(service.title, MARGIN + 11, y + 6.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
    doc.text(service.deliverableSummary, MARGIN + 11, y + 10.8);

    doc.setFont('courier', 'bold');
    doc.setFontSize(9.1);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(formatPkr(service.monthlyPricePkr), PAGE_W - MARGIN - 4, y + 7.2, { align: 'right' });
    y += 14.2;
  });

  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('OPTIONAL OUT OF SCOPE ADD ONS (CUSTOM QUOTATION REQUIRED)', MARGIN, y);
  y += 4.5;
  OPTIONAL_ADDONS.forEach((addon) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
    doc.text(`·  ${addon.title}`, MARGIN, y);
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
    doc.text(addon.scope, PAGE_W - MARGIN, y, { align: 'right' });
    y += 5;
  });

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(COLOR_BRONZE[0], COLOR_BRONZE[1], COLOR_BRONZE[2]);
  doc.text('WHAT WE NEED FROM MERCADO', MARGIN, y);
  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(COLOR_BODY[0], COLOR_BODY[1], COLOR_BODY[2]);
  CLIENT_RESPONSIBILITIES.slice(0, 5).forEach((item) => {
    doc.text(`·  ${item}`, MARGIN, y);
    y += 4.3;
  });

  // Final Booking Action Bar with clickable Email / WhatsApp / Call links
  y = Math.max(y + 5, 250);
  doc.setFillColor(COLOR_FOREST[0], COLOR_FOREST[1], COLOR_FOREST[2]);
  doc.rect(MARGIN, y, CONTENT_W, 20, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(COLOR_IVORY[0], COLOR_IVORY[1], COLOR_IVORY[2]);
  doc.text('Ready to launch Mercado Coffee Bar growth?', MARGIN + 5, y + 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(COLOR_GOLD[0], COLOR_GOLD[1], COLOR_GOLD[2]);
  doc.textWithLink(`Email ${AGENCY.email}`, MARGIN + 5, y + 14.5, {
    url: `mailto:${AGENCY.email}`,
  });
  doc.textWithLink(`WhatsApp ${AGENCY.phoneDisplay}`, MARGIN + 62, y + 14.5, {
    url: AGENCY.whatsappHref,
  });
  doc.textWithLink('Call Now', MARGIN + 124, y + 14.5, {
    url: AGENCY.phoneHref,
  });
  doc.textWithLink(AGENCY.websiteLabel, PAGE_W - MARGIN - 5, y + 14.5, {
    url: AGENCY.websiteUrl,
    align: 'right',
  });

  addPageFooter(doc, 9, '9');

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
