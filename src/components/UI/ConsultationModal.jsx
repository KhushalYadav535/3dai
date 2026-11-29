import { useEffect, useState } from 'react';
import { useExperienceStore } from '../../store/experienceStore';
import { useAudio } from '../../hooks/useAudio';

const SERVICE_OPTIONS = [
  'Custom AI Solution',
  'Enterprise Banking Software',
  'Cloud & IT Engineering Services',
  'MVP & Rapid Prototyping',
  'HRMS & AI Copilot Integration',
  'Careers / Interview Inquiry',
  'Strategic Partnership Inquiry',
];

export function ConsultationModal() {
  const bookingOpen = useExperienceStore((s) => s.bookingOpen);
  const bookingSubmitted = useExperienceStore((s) => s.bookingSubmitted);
  const selectedRequirement = useExperienceStore((s) => s.selectedRequirement);
  const visitPurpose = useExperienceStore((s) => s.visitPurpose);
  const closeBooking = useExperienceStore((s) => s.closeBooking);
  const submitBooking = useExperienceStore((s) => s.submitBooking);
  const { playClip } = useAudio();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service: SERVICE_OPTIONS[0],
    notes: '',
  });
  const [validationMsg, setValidationMsg] = useState('');

  useEffect(() => {
    if (!bookingOpen) return;
    const prefill = selectedRequirement || visitPurpose;
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        service: SERVICE_OPTIONS.includes(prefill) ? prefill : prev.service,
        notes: prev.notes || `Guided tour interest: ${prefill}`,
      }));
    }
    setValidationMsg('');
  }, [bookingOpen, selectedRequirement, visitPurpose]);

  if (!bookingOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setValidationMsg('Please enter your name and work email so Elena can schedule your briefing.');
      return;
    }
    playClip('uiClick');
    submitBooking({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim() || 'Independent / Direct Client',
      notes: form.notes.trim(),
      referenceId: `SD-${Math.floor(100000 + Math.random() * 900000)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  };

  const buildSummaryText = (data) =>
    [
      `Sentient Digital Consultation Request (${data.referenceId})`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone/WhatsApp: ${data.phone || 'Not provided'}`,
      `Company: ${data.company}`,
      `Focus Track: ${data.service}`,
      `Notes: ${data.notes || 'Virtual HQ Tour Follow-up'}`,
    ].join('\n');

  return (
    <div className="consultation-overlay" role="dialog" aria-modal="true" aria-label="Book a Consultation">
      <div className="consultation-card">
        <header className="consultation-header">
          <div>
            <span className="consultation-kicker">Sentient Digital Concierge Desk</span>
            <h2>Schedule an Architecture Consultation</h2>
          </div>
          <button
            type="button"
            className="dialogue-close-btn"
            aria-label="Close booking dialog"
            onClick={() => {
              playClip('uiClick');
              closeBooking();
            }}
          >
            ✕
          </button>
        </header>

        {!bookingSubmitted ? (
          <form className="booking-form" onSubmit={handleSubmit} noValidate>
            <div className="booking-grid">
              <label className="booking-field">
                <span>Full Name *</span>
                <input
                  type="text"
                  required
                  placeholder="Alex Mercer"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>

              <label className="booking-field">
                <span>Work Email *</span>
                <input
                  type="email"
                  required
                  placeholder="alex@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>

              <label className="booking-field">
                <span>Phone / WhatsApp</span>
                <input
                  type="tel"
                  placeholder="+91 98XXX XXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>

              <label className="booking-field">
                <span>Company / Organization</span>
                <input
                  type="text"
                  placeholder="Acme Financial Systems"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
              </label>
            </div>

            <label className="booking-field">
              <span>Solution Track</span>
              <select
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
              >
                {SERVICE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="booking-field">
              <span>Project Scope &amp; Objectives</span>
              <textarea
                rows={3}
                placeholder="Tell our architects what you want to build (AI Agents, Banking Platform, Cloud Migration, MVP timeline)..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>

            {validationMsg && <p className="booking-error">{validationMsg}</p>}

            <div className="booking-actions">
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  playClip('uiClick');
                  closeBooking();
                }}
              >
                Back to Office
              </button>
              <button type="submit" className="btn-primary">
                Confirm Executive Briefing
              </button>
            </div>
          </form>
        ) : (
          <div className="booking-success-card">
            <div className="booking-pass-header">
              <span className="pass-status-badge">Briefing Confirmed</span>
              <span className="pass-ref-code">{bookingSubmitted.referenceId}</span>
            </div>

            <p className="booking-confirm-copy">
              Thank you, <strong>{bookingSubmitted.name}</strong>. Elena Rostova has logged your
              briefing request for <strong>{bookingSubmitted.service}</strong>. Choose your preferred
              direct handoff channel or return to continue touring Sentient Digital HQ.
            </p>

            <div className="booking-summary-box">
              <div><span>Contact:</span> {bookingSubmitted.email} {bookingSubmitted.phone ? `• ${bookingSubmitted.phone}` : ''}</div>
              <div><span>Organization:</span> {bookingSubmitted.company}</div>
              {bookingSubmitted.notes && <div><span>Brief:</span> {bookingSubmitted.notes}</div>}
            </div>

            <div className="booking-handoff-links">
              <a
                className="btn-primary"
                href={`mailto:hello@sentientdigital.in?subject=${encodeURIComponent(
                  `Consultation Request ${bookingSubmitted.referenceId} - ${bookingSubmitted.service}`
                )}&body=${encodeURIComponent(buildSummaryText(bookingSubmitted))}`}
              >
                Send via Email Client
              </a>
              <a
                className="btn-outline"
                href={`https://wa.me/919999999999?text=${encodeURIComponent(buildSummaryText(bookingSubmitted))}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Continue on WhatsApp
              </a>
            </div>

            <div className="booking-footer-links">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => submitBooking(null)}
              >
                Edit Details
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  playClip('uiClick');
                  closeBooking();
                }}
              >
                Return to 3D Office
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
