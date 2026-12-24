import { AGENCY, CLIENT, formatPkr, TOTAL_MONTHLY_RETAINER_PKR } from '../data/proposalData';

export interface BookingBriefInput {
  selectedScope: string;
  contactName: string;
  contactPhone: string;
  notes: string;
}

export const BOOKING_SCOPE_OPTIONS = [
  'Full Monthly Production Package (Pre Prod, Video, Photo & Post Prod)',
  'Video Production & Post Production Focus',
  'Product Photography & Retouching Focus',
  'Full Production Package Plus Custom Shoot Add On',
];

export function sanitizeNoDashes(value: string): string {
  return value.replace(/[-–—]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

export function buildBookingSubject(selectedScope: string): string {
  const safeScope = sanitizeNoDashes(selectedScope || BOOKING_SCOPE_OPTIONS[0]);
  return sanitizeNoDashes(
    `${CLIENT.name} Production Proposal · ${safeScope}`,
  );
}

export function buildBookingBody(input: BookingBriefInput): string {
  const safeScope = sanitizeNoDashes(input.selectedScope || BOOKING_SCOPE_OPTIONS[0]);
  const safeName = sanitizeNoDashes(input.contactName || 'Mercado Coffee Bar Team');
  const safePhone = sanitizeNoDashes(input.contactPhone || 'Not provided yet');
  const safeNotes = sanitizeNoDashes(
    input.notes || 'Ready to review the monthly production scope, pre production brief, and shoot schedule.',
  );

  return [
    'Hello Rex Media,',
    '',
    `We would like to proceed with the production proposal prepared for ${CLIENT.name} (${CLIENT.address}).`,
    '',
    `Selected Scope: ${safeScope}`,
    `Confirmed Monthly Production Retainer: ${formatPkr(TOTAL_MONTHLY_RETAINER_PKR)}`,
    `Contact Name: ${safeName}`,
    `Preferred Phone or WhatsApp: ${safePhone}`,
    `Notes: ${safeNotes}`,
    '',
    'Please share pre production briefing dates and the first month shoot window.',
    '',
    `Proposal Reference: ${CLIENT.canonicalUrl}`,
  ].join('\n');
}

export function buildMailtoUrl(input: BookingBriefInput): string {
  const subject = encodeURIComponent(buildBookingSubject(input.selectedScope));
  const body = encodeURIComponent(buildBookingBody(input));
  return `mailto:${AGENCY.email}?subject=${subject}&body=${body}`;
}

export function buildGmailWebUrl(input: BookingBriefInput): string {
  const subject = encodeURIComponent(buildBookingSubject(input.selectedScope));
  const body = encodeURIComponent(buildBookingBody(input));
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(AGENCY.email)}&su=${subject}&body=${body}`;
}

export function buildZohoWebUrl(input: BookingBriefInput): string {
  const subject = encodeURIComponent(buildBookingSubject(input.selectedScope));
  const body = encodeURIComponent(buildBookingBody(input));
  return `https://mail.zoho.com/zm/#compose?to=${encodeURIComponent(AGENCY.email)}&subject=${subject}&body=${body}`;
}

export function buildOutlookWebUrl(input: BookingBriefInput): string {
  const subject = encodeURIComponent(buildBookingSubject(input.selectedScope));
  const body = encodeURIComponent(buildBookingBody(input));
  return `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(AGENCY.email)}&subject=${subject}&body=${body}`;
}

export function buildWhatsAppUrl(input: BookingBriefInput): string {
  const text = encodeURIComponent(buildBookingBody(input));
  return `https://wa.me/${AGENCY.whatsappDigits}?text=${text}`;
}
