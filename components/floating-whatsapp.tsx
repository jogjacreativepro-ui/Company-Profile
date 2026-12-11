"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, ExternalLink, X } from "lucide-react";
import { WhatsAppLogo, WhatsAppMark } from "@/components/whatsapp-mark";
import { buildWhatsAppLink, defaultSiteSettings } from "@/lib/default-data";

interface FloatingWhatsAppProps {
  whatsappNumber?: string;
  serviceTitle?: string;
}

export function FloatingWhatsApp({
  whatsappNumber = defaultSiteSettings.whatsapp_number,
  serviceTitle,
}: FloatingWhatsAppProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const panelId = useId();
  const titleId = useId();
  const nameId = useId();
  const messageId = useId();
  const errorId = useId();

  useEffect(() => {
    if (!open) return;

    const frameId = window.requestAnimationFrame(() => {
      if (!sentUrl) {
        nameInputRef.current?.focus();
      }
    });

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, sentUrl]);

  function togglePanel() {
    setError(null);
    setOpen((prev) => !prev);
  }

  function closePanel() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (trimmedMessage.length < 3) {
      setError("Tuliskan pertanyaan atau kebutuhan website Anda terlebih dahulu.");
      messageInputRef.current?.focus();
      return;
    }

    setError(null);

    const lines = [
      trimmedName
        ? `Halo JCPWebSolutions, saya ${trimmedName}.`
        : "Halo JCPWebSolutions, saya ingin konsultasi mengenai website.",
      serviceTitle ? `Layanan: ${serviceTitle}` : null,
      `Kebutuhan: ${trimmedMessage}`,
    ].filter(Boolean);

    const waUrl = buildWhatsAppLink(whatsappNumber, lines.join("\n"));
    setSentUrl(waUrl);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  function resetForm() {
    setSentUrl(null);
    setMessage("");
    setError(null);
    window.requestAnimationFrame(() => {
      messageInputRef.current?.focus();
    });
  }

  return (
    <div className="floating-wa-widget" ref={containerRef}>
      {open ? (
        <section
          id={panelId}
          className="floating-wa-panel"
          role="dialog"
          aria-labelledby={titleId}
          data-lenis-prevent
        >
          <div className="floating-wa-head">
            <div>
              <p className="floating-wa-kicker">KONSULTASI WHATSAPP</p>
              <h2 id={titleId} className="floating-wa-title">
                Tanya seputar website Anda
              </h2>
            </div>
            <button
              type="button"
              className="floating-wa-close"
              aria-label="Tutup kolom konsultasi"
              onClick={closePanel}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="floating-wa-body">
            {serviceTitle ? (
              <p className="floating-wa-context">
                Topik layanan: <strong>{serviceTitle}</strong>
              </p>
            ) : null}

            {sentUrl ? (
              <div className="floating-wa-success" role="status">
                <div className="floating-wa-success-row">
                  <CheckCircle2 size={20} className="floating-wa-success-icon" aria-hidden="true" />
                  <div>
                    <strong>Siap dilanjutkan di WhatsApp.</strong>
                    <p>Jika tab WhatsApp belum terbuka otomatis, gunakan tombol di bawah ini.</p>
                  </div>
                </div>
                <div className="floating-wa-success-actions">
                  <a
                    className="floating-wa-submit"
                    href={sentUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <WhatsAppMark className="floating-wa-submit-icon" />
                    <span>Buka WhatsApp</span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="floating-wa-reset"
                    onClick={resetForm}
                  >
                    Tulis pesan lain
                  </button>
                </div>
              </div>
            ) : (
              <form className="floating-wa-form" onSubmit={handleSubmit} noValidate>
                <p className="floating-wa-note">
                  Tulis kebutuhan singkat Anda, lalu pesan akan langsung dibuka di chat WhatsApp tim kami.
                </p>

                {error ? (
                  <p id={errorId} className="floating-wa-error" role="alert">
                    {error}
                  </p>
                ) : null}

                <div className="floating-wa-field">
                  <label htmlFor={nameId}>Nama (opsional)</label>
                  <input
                    ref={nameInputRef}
                    id={nameId}
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Nama Anda atau nama usaha"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>

                <div className="floating-wa-field">
                  <label htmlFor={messageId}>Pesan konsultasi</label>
                  <textarea
                    ref={messageInputRef}
                    id={messageId}
                    name="message"
                    rows={3}
                    required
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    placeholder="Ceritakan jenis website atau fitur yang Anda butuhkan..."
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      if (error) setError(null);
                    }}
                  />
                </div>

                <button type="submit" className="floating-wa-submit">
                  <WhatsAppMark className="floating-wa-submit-icon" />
                  <span>Kirim ke WhatsApp</span>
                </button>
              </form>
            )}
          </div>
        </section>
      ) : null}

      <button
        ref={triggerRef}
        type="button"
        className={`floating-wa-trigger${open ? " is-open" : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Tutup kolom konsultasi WhatsApp" : "Buka konsultasi WhatsApp"}
        onClick={togglePanel}
      >
        {open ? (
          <X size={24} className="floating-wa-trigger-close" aria-hidden="true" />
        ) : (
          <span className="floating-wa-float" aria-hidden="true">
            <WhatsAppLogo className="floating-wa-icon" />
          </span>
        )}
      </button>
    </div>
  );
}
