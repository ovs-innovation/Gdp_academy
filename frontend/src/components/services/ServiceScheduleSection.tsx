import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { ServiceScheduleItem } from "../../lib/serviceDetail";
import { submitEnquiry } from "../../services/enquiryService";
import { sanitizeEnquiryField } from "../../utils/enquiryValidation";
import { buildWhatsAppUrl } from "../../utils/whatsapp";

type Props = {
  title?: string;
  subtitle?: string;
  serviceTitle?: string;
  whatsappNumber?: string;
  items: ServiceScheduleItem[];
};

type BatchOption = {
  value: string;
  day: string;
  time: string;
  className?: string;
};

function parseTimings(raw: string): string[] {
  return (raw || "")
    .split(/[,|]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

const NAME_RE = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const ServiceScheduleSection: React.FC<Props> = ({
  title = "AVAILABLE BATCH TIMINGS (IST)",
  subtitle,
  serviceTitle = "Classes",
  whatsappNumber = "917838416907",
  items,
}) => {
  const validItems = useMemo(
    () =>
      (items || []).filter(
        (item) => (item.day && item.day.trim()) || (item.time && item.time.trim()),
      ),
    [items],
  );

  const batchOptions = useMemo<BatchOption[]>(() => {
    const out: BatchOption[] = [];
    for (const slot of validItems) {
      const pills = parseTimings(slot.time);
      if (pills.length === 0 && slot.day) {
        out.push({
          value: slot.day.trim(),
          day: slot.day.trim(),
          time: "",
          className: slot.className?.trim(),
        });
      } else {
        for (const t of pills) {
          out.push({
            value: `${slot.day.trim()} — ${t}`,
            day: slot.day.trim(),
            time: t,
            className: slot.className?.trim(),
          });
        }
      }
    }
    return out;
  }, [validItems]);

  const batchOptionsKey = useMemo(
    () => batchOptions.map((opt) => opt.value).join("|"),
    [batchOptions],
  );

  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedBatch(batchOptions[0]?.value || "Flexible / Help Me Choose");
    setSubmitted(false);
    setErrors({});
    setModalOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceTitle, batchOptionsKey]);

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [modalOpen]);

  const openBatchPopup = (batchValue?: string) => {
    if (batchValue) {
      setSelectedBatch(batchValue);
    } else if (!selectedBatch && batchOptions[0]) {
      setSelectedBatch(batchOptions[0].value);
    }
    setSubmitted(false);
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanEmail = email.trim();
    const cleanNotes = notes.replace(/[<>]/g, "").trim();

    if (!cleanName) {
      nextErrors.name = "Please enter your full name.";
    } else if (cleanName.length < 2 || cleanName.length > 60 || !NAME_RE.test(cleanName)) {
      nextErrors.name = "Enter a valid name (letters and spaces only).";
    }

    if (!cleanPhone) {
      nextErrors.phone = "Please enter your WhatsApp / mobile number.";
    } else if (!/^\d{8,15}$/.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid mobile number (8–15 digits).";
    }

    if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const batchChoice = selectedBatch || batchOptions[0]?.value || "Any available batch";
    const composedMessage = [
      `Batch Join Enquiry for ${serviceTitle}.`,
      `Preferred Batch: ${batchChoice}.`,
      cleanNotes ? `Notes: ${cleanNotes}` : "",
    ]
      .filter(Boolean)
      .join(" ")
      .slice(0, 500);

    setSending(true);
    try {
      await submitEnquiry({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        message: composedMessage,
        subject: `Join Batch · ${serviceTitle} (${batchChoice})`,
        whatsappConsent: true,
        source: "program",
      });
      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setNotes("");
    } catch (err) {
      setErrors({
        form:
          err instanceof Error
            ? err.message
            : "Could not submit enquiry. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  if (validItems.length === 0) return null;

  const whatsappHref = buildWhatsAppUrl(
    whatsappNumber || "917838416907",
    `Hi! I want to join the ${serviceTitle} batch (${selectedBatch || "Upcoming Batch"}).`,
  );

  return (
    <section id="classes-schedule" className="svcd-schedule-section section-padding">
      <div className="container">
        <div className="svcd-batch-board">
          <div className="svcd-batch-header">
            <h2 className="svcd-batch-heading">{title}</h2>
            {subtitle ? <p className="svcd-batch-subtitle">{subtitle}</p> : null}
          </div>

          <div className="svcd-batch-list">
            {validItems.map((slot, idx) => {
              const pills = parseTimings(slot.time);
              return (
                <motion.div
                  key={slot.id || `${slot.day}-${slot.time}-${idx}`}
                  className="svcd-batch-card"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                >
                  <div className="svcd-batch-card-top">
                    <span className="svcd-batch-days">{slot.day}</span>
                    {slot.className?.trim() ? (
                      <span className="svcd-batch-class-name">{slot.className.trim()}</span>
                    ) : null}
                  </div>

                  {pills.length > 0 && (
                    <div className="svcd-batch-pills">
                      {pills.map((timing, pIdx) => {
                        const optionValue = `${slot.day.trim()} — ${timing}`;
                        const isSelected = selectedBatch === optionValue;
                        return (
                          <button
                            key={`${timing}-${pIdx}`}
                            type="button"
                            className={`svcd-batch-pill${isSelected ? " is-selected" : ""}`}
                            onClick={() => openBatchPopup(optionValue)}
                            title={`Join ${optionValue}`}
                          >
                            {timing}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="svcd-batch-cta-row">
            <button
              type="button"
              className="svc-btn-glow svcd-join-batch-btn"
              onClick={() => openBatchPopup()}
            >
              JOIN A BATCH
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="svcd-batch-modal-backdrop"
          role="presentation"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="svcd-batch-enquiry-card svcd-batch-enquiry-card--modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="svcd-batch-popup-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="svcd-batch-form-top">
              <span className="svcd-section-badge">BATCH ENQUIRY</span>
              <button
                type="button"
                className="svcd-batch-form-close"
                onClick={() => setModalOpen(false)}
                aria-label="Close batch enquiry popup"
              >
                ✕
              </button>
            </div>
            <h3 id="svcd-batch-popup-title" className="svcd-batch-form-title">
              Join {serviceTitle}
            </h3>
            <p className="svcd-batch-form-desc">
              Pick your preferred timing and share your details — we&apos;ll send your joining info shortly.
            </p>

            {submitted ? (
              <div className="svcd-batch-success" role="status">
                <div className="svcd-batch-success-icon" aria-hidden="true">✓</div>
                <h4>Enquiry Submitted!</h4>
                <p>
                  Thanks for enquiring about <strong>{selectedBatch}</strong>. We&apos;ll reach out on WhatsApp shortly.
                </p>
                <div className="svcd-batch-success-actions">
                  <button
                    type="button"
                    className="svc-btn-glow svcd-join-batch-btn"
                    onClick={() => setModalOpen(false)}
                  >
                    Done
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="svcd-batch-wa-link"
                  >
                    Message on WhatsApp →
                  </a>
                </div>
              </div>
            ) : (
              <form className="svcd-batch-form" onSubmit={handleSubmit} noValidate>
                <div className="svcd-batch-field">
                  <label htmlFor="svcd-batch-select">Preferred Batch Timing</label>
                  <select
                    id="svcd-batch-select"
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(e.target.value)}
                  >
                    {batchOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                    <option value="Flexible / Help Me Choose">Flexible / Help Me Choose</option>
                  </select>
                </div>

                <div className="svcd-batch-field">
                  <label htmlFor="svcd-batch-name">Full Name *</label>
                  <input
                    ref={nameInputRef}
                    id="svcd-batch-name"
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => {
                      setName(sanitizeEnquiryField("name", e.target.value));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                    }}
                    required
                  />
                  {errors.name ? <span className="svcd-batch-error">{errors.name}</span> : null}
                </div>

                <div className="svcd-batch-field-row">
                  <div className="svcd-batch-field">
                    <label htmlFor="svcd-batch-phone">WhatsApp / Phone *</label>
                    <input
                      id="svcd-batch-phone"
                      type="tel"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 15));
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                      }}
                      required
                    />
                    {errors.phone ? <span className="svcd-batch-error">{errors.phone}</span> : null}
                  </div>

                  <div className="svcd-batch-field">
                    <label htmlFor="svcd-batch-email">Email (Optional)</label>
                    <input
                      id="svcd-batch-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(sanitizeEnquiryField("email", e.target.value));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                      }}
                    />
                    {errors.email ? <span className="svcd-batch-error">{errors.email}</span> : null}
                  </div>
                </div>

                <div className="svcd-batch-field">
                  <label htmlFor="svcd-batch-notes">Message / Level (Optional)</label>
                  <textarea
                    id="svcd-batch-notes"
                    rows={2}
                    placeholder="Beginner / Intermediate, preferred start date, or any question..."
                    value={notes}
                    onChange={(e) => setNotes(sanitizeEnquiryField("message", e.target.value))}
                  />
                </div>

                {errors.form ? <p className="svcd-batch-error">{errors.form}</p> : null}

                <button
                  type="submit"
                  className="svcd-submit-btn svcd-batch-submit-btn"
                  disabled={sending}
                >
                  {sending ? "Submitting..." : "Enquire & Join Batch"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default ServiceScheduleSection;
