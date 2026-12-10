"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, FileText, Loader2, Send, X } from "lucide-react";
import { WhatsAppMark } from "@/components/whatsapp-mark";

export interface ConsultationServiceOption {
  slug: string;
  title: string;
}

interface ConsultationFormProps {
  services: readonly ConsultationServiceOption[];
  buttonLabel?: string;
}

export function ConsultationForm({
  services,
  buttonLabel = "Isi Form Konsultasi",
}: ConsultationFormProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ whatsappUrl: string } | null>(null);

  const titleId = useId();
  const descId = useId();
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frameId = window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, submitting]);

  function openModal() {
    setError(null);
    setOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Nama lengkap wajib diisi (minimal 2 karakter).");
      return;
    }
    if (whatsapp.replace(/\D/g, "").length < 8) {
      setError("Masukkan nomor WhatsApp yang valid (minimal 8 digit).");
      return;
    }
    if (message.trim().length < 5) {
      setError("Ceritakan kebutuhan website Anda secara singkat (minimal 5 karakter).");
      return;
    }

    const selectedService = services.find((item) => item.slug === serviceSlug);

    setSubmitting(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          serviceSlug: serviceSlug || null,
          serviceLabel: selectedService?.title ?? null,
          message: message.trim(),
          website,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        whatsappUrl?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error || "Gagal mengirim permintaan konsultasi. Silakan coba lagi.");
        setSubmitting(false);
        return;
      }

      setSubmitted({ whatsappUrl: data.whatsappUrl ?? "" });
      setName("");
      setWhatsapp("");
      setMessage("");
      setSubmitting(false);
    } catch {
      setError("Koneksi bermasalah. Silakan coba beberapa saat lagi.");
      setSubmitting(false);
    }
  }

  const modal = open ? (
    <div
      className="consult-modal-overlay"
      data-lenis-prevent
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        className="consult-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <div className="consult-modal-head">
          <div>
            <p className="consult-modal-kicker">FORMULIR KONSULTASI</p>
            <h3 id={titleId}>Kirim detail kebutuhan website Anda</h3>
          </div>
          <button
            type="button"
            className="consult-modal-close"
            aria-label="Tutup formulir konsultasi"
            disabled={submitting}
            onClick={closeModal}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="consult-modal-desc" id={descId}>
          Pesan Anda langsung tercatat oleh tim JCPWebSolutions untuk ditindaklanjuti via WhatsApp.
        </p>

        {submitted ? (
          <div className="consult-modal-success" role="status">
            <div className="consult-modal-success-head">
              <span className="consult-modal-success-icon" aria-hidden="true">
                <CheckCircle2 size={22} />
              </span>
              <div>
                <strong>Permintaan konsultasi berhasil dikirim.</strong>
                <p>Tim kami akan segera menghubungi Anda melalui WhatsApp.</p>
              </div>
            </div>
            <div className="consult-modal-success-actions">
              {submitted.whatsappUrl ? (
                <a
                  className="consult-modal-btn-primary"
                  href={submitted.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppMark className="whatsapp-mark" />
                  <span>Lanjut di WhatsApp</span>
                </a>
              ) : null}
              <button
                type="button"
                className="consult-modal-btn-secondary"
                onClick={() => setSubmitted(null)}
              >
                Kirim pesan lain
              </button>
              <button
                type="button"
                className="consult-modal-btn-ghost"
                onClick={closeModal}
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          <form className="consult-modal-form" onSubmit={handleSubmit} noValidate>
            <div className="contact-form-hp" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {error ? (
              <div className="consult-modal-error" role="alert">
                {error}
              </div>
            ) : null}

            <div className="consult-modal-row">
              <div className="consult-field">
                <label htmlFor="lead-name">Nama / Nama Bisnis</label>
                <input
                  ref={nameInputRef}
                  id="lead-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="consult-field">
                <label htmlFor="lead-whatsapp">Nomor WhatsApp</label>
                <input
                  id="lead-whatsapp"
                  name="whatsapp"
                  type="tel"
                  required
                  placeholder="Contoh: 0812-3456-7890"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="consult-field">
              <label htmlFor="lead-service">Jenis Website</label>
              <select
                id="lead-service"
                name="serviceSlug"
                value={serviceSlug}
                onChange={(e) => setServiceSlug(e.target.value)}
                disabled={submitting}
              >
                {services.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title}
                  </option>
                ))}
                <option value="belum-yakin">Belum yakin, butuh arahan</option>
              </select>
            </div>

            <div className="consult-field">
              <label htmlFor="lead-message">Kebutuhan Singkat</label>
              <textarea
                id="lead-message"
                name="message"
                rows={3}
                required
                placeholder="Ceritakan bidang usaha, fitur yang diinginkan, atau target waktu tayang..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="consult-modal-foot">
              <button
                type="button"
                className="consult-modal-btn-secondary"
                disabled={submitting}
                onClick={closeModal}
              >
                Batal
              </button>
              <button
                type="submit"
                className="consult-modal-btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="consult-spin" aria-hidden="true" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} aria-hidden="true" />
                    <span>Kirim Konsultasi</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        id="consultation-form"
        className="contact-form-trigger"
        onClick={openModal}
      >
        <FileText size={17} aria-hidden="true" />
        <span>{buttonLabel}</span>
      </button>
      {mounted && modal ? createPortal(modal, document.body) : null}
    </>
  );
}
