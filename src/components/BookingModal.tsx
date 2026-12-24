import { useEffect, useState } from 'react';
import {
  X,
  Mail,
  MessageCircle,
  Phone,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import {
  AGENCY,
  CLIENT,
  formatPkr,
  TOTAL_MONTHLY_RETAINER_PKR,
} from '../data/proposalData';
import {
  BOOKING_SCOPE_OPTIONS,
  buildBookingBody,
  buildBookingSubject,
  buildGmailWebUrl,
  buildMailtoUrl,
  buildOutlookWebUrl,
  buildWhatsAppUrl,
  buildZohoWebUrl,
} from '../utils/bookingTemplates';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
}

function copyTextFallback(text: string): boolean {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function BookingModal({ open, onClose }: BookingModalProps) {
  const [selectedScope, setSelectedScope] = useState(BOOKING_SCOPE_OPTIONS[0]);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [copiedField, setCopiedField] = useState<'email' | 'message' | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const input = { selectedScope, contactName, contactPhone, notes };
  const subject = buildBookingSubject(selectedScope);
  const body = buildBookingBody(input);

  const handleCopy = (field: 'email' | 'message', value: string) => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(value)
        .then(() => setCopiedField(field))
        .catch(() => {
          copyTextFallback(value);
          setCopiedField(field);
        });
    } else {
      copyTextFallback(value);
      setCopiedField(field);
    }
    window.setTimeout(() => setCopiedField(null), 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      data-testid="booking-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#062822]/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-cursor-theme="light"
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-[#093B32]/20 bg-[#FAF8F4] text-[#093B32] shadow-2xl"
      >
        {/* Top Dark Header */}
        <div
          data-cursor-theme="dark"
          className="flex items-start justify-between gap-4 bg-[#093B32] px-6 py-4 text-[#FAF8F4]"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5C6A0]">
              Rex Media × {CLIENT.name}
            </p>
            <h2 id="booking-modal-title" className="mt-0.5 font-display text-2xl">
              Order Your Growth
            </h2>
            <p className="mt-0.5 text-xs text-[#FAF8F4]/80">
              Confirmed Monthly Production Retainer · {formatPkr(TOTAL_MONTHLY_RETAINER_PKR)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-sm border border-[#FAF8F4]/25 p-2 text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 sm:px-6 sm:py-5">
          {/* Scope & Optional Contact Fields */}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                Selected Scope
              </span>
              <select
                value={selectedScope}
                onChange={(e) => setSelectedScope(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#093B32]/25 bg-white px-3 py-2 text-sm text-[#093B32]"
              >
                {BOOKING_SCOPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                Your Name (Optional)
              </span>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Mercado Management"
                className="mt-1 w-full rounded-sm border border-[#093B32]/25 bg-white px-3 py-2 text-sm text-[#093B32] placeholder:text-[#093B32]/40"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                Phone or WhatsApp (Optional)
              </span>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+92..."
                className="mt-1 w-full rounded-sm border border-[#093B32]/25 bg-white px-3 py-2 text-sm text-[#093B32] placeholder:text-[#093B32]/40"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                Priority Notes or Shoot Window (Optional)
              </span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share preferred shoot dates, lighting window, or signature drinks and dishes to capture first."
                className="mt-1 w-full rounded-sm border border-[#093B32]/25 bg-white px-3 py-2 text-sm text-[#093B32] placeholder:text-[#093B32]/40"
              />
            </label>
          </div>

          {/* Live Prefilled Brief Preview */}
          <div className="rounded-sm border border-[#093B32]/15 bg-[#F2EFE9] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#093B32]/12 pb-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                Live Brief Preview · To {AGENCY.email}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('email', AGENCY.email)}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#093B32]/20 bg-[#FAF8F4] px-2.5 py-1 text-[11px] font-medium text-[#093B32] hover:bg-white"
                >
                  {copiedField === 'email' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedField === 'email' ? 'Email Copied' : 'Copy Email Address'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('message', `Subject: ${subject}\n\n${body}`)}
                  className="inline-flex items-center gap-1 rounded-sm border border-[#093B32]/20 bg-[#FAF8F4] px-2.5 py-1 text-[11px] font-medium text-[#093B32] hover:bg-white"
                >
                  {copiedField === 'message' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedField === 'message' ? 'Brief Copied' : 'Copy Full Message'}</span>
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs font-semibold text-[#093B32]">Subject: {subject}</p>
            <pre className="mt-1.5 max-h-28 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#093B32]/85">
              {body}
            </pre>
          </div>

          {/* 1 Click Cross Device Actions */}
          <div className="space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
              Send Directly From Any Device
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              <a
                href={buildGmailWebUrl(input)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#093B32] px-4 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#062822]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Gmail Web</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>

              <a
                href={buildZohoWebUrl(input)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#093B32]/25 px-4 py-2.5 text-xs font-semibold text-[#093B32] hover:bg-[#F2EFE9]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Zoho Mail Web</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>

              <a
                href={buildOutlookWebUrl(input)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#093B32]/25 px-4 py-2.5 text-xs font-semibold text-[#093B32] hover:bg-[#F2EFE9]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Outlook Web</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>

              <a
                href={buildMailtoUrl(input)}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#093B32]/25 px-4 py-2.5 text-xs font-semibold text-[#093B32] hover:bg-[#F2EFE9]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Default Mail App</span>
              </a>

              <a
                href={buildWhatsAppUrl(input)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#FFCA28] px-4 py-2.5 text-xs font-semibold text-[#093B32] hover:brightness-95"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>

              <a
                href={AGENCY.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#093B32]/25 px-4 py-2.5 text-xs font-semibold text-[#093B32] hover:bg-[#F2EFE9]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call {AGENCY.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
