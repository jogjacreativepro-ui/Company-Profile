"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import type { SiteSettingsMap } from "@/lib/default-data";

interface SettingsManagerProps {
  initialSettings: SiteSettingsMap;
}

export function SettingsManager({ initialSettings }: SettingsManagerProps) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettingsMap>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function updateField<K extends keyof SiteSettingsMap>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!form.whatsapp_number.trim() || !form.email.trim()) {
      setFeedback({ type: "error", text: "Nomor WhatsApp dan email wajib diisi." });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as {
        settings?: SiteSettingsMap;
        error?: string;
      };
      if (!response.ok || !data.settings) {
        setFeedback({ type: "error", text: data.error || "Gagal menyimpan pengaturan." });
        return;
      }

      setForm(data.settings);
      setFeedback({
        type: "success",
        text: "Pengaturan bisnis disimpan dan langsung berlaku di seluruh website.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan pengaturan." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <p className="adm-kicker">KONFIGURASI</p>
          <h1>Pengaturan Bisnis &amp; Kontak</h1>
          <p className="adm-subtitle">
            Perubahan di sini otomatis memperbarui tombol WhatsApp, footer, bagian kontak beranda, dan CTA halaman layanan.
          </p>
        </div>
      </div>

      {feedback ? (
        <div
          className={`adm-alert ${feedback.type === "error" ? "adm-alert-error" : "adm-alert-success"}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            className="adm-alert-close"
            aria-label="Tutup notifikasi"
            onClick={() => setFeedback(null)}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <form className="adm-stack" onSubmit={handleSubmit}>
        <section className="adm-panel" aria-labelledby="contact-settings-heading">
          <div className="adm-panel-head">
            <div>
              <h2 id="contact-settings-heading">Saluran Kontak Utama</h2>
              <p>Nomor tujuan WhatsApp, tampilan nomor, email, dan jam operasional.</p>
            </div>
          </div>

          <div className="adm-form-grid">
            <div className="adm-field">
              <label htmlFor="set-wa-number">Nomor WhatsApp (format 62...)</label>
              <input
                id="set-wa-number"
                type="text"
                required
                value={form.whatsapp_number}
                onChange={(e) => updateField("whatsapp_number", e.target.value)}
                placeholder="6285600604388"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="set-wa-display">Tampilan Nomor WhatsApp</label>
              <input
                id="set-wa-display"
                type="text"
                required
                value={form.whatsapp_display}
                onChange={(e) => updateField("whatsapp_display", e.target.value)}
                placeholder="+62 856-0060-4388"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="set-email">Email Bisnis</label>
              <input
                id="set-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>

            <div className="adm-field">
              <label htmlFor="set-hours">Jam Operasional</label>
              <input
                id="set-hours"
                type="text"
                value={form.office_hours}
                onChange={(e) => updateField("office_hours", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="adm-panel" aria-labelledby="location-settings-heading">
          <div className="adm-panel-head">
            <div>
              <h2 id="location-settings-heading">Lokasi Studio &amp; Teks CTA</h2>
              <p>Informasi alamat di bagian kontak/footer serta teks ajakan konsultasi.</p>
            </div>
          </div>

          <div className="adm-form-grid">
            <div className="adm-field">
              <label htmlFor="set-studio">Nama Studio / Perusahaan</label>
              <input
                id="set-studio"
                type="text"
                value={form.studio_name}
                onChange={(e) => updateField("studio_name", e.target.value)}
              />
            </div>

            <div className="adm-field">
              <label htmlFor="set-address">Alamat Singkat</label>
              <input
                id="set-address"
                type="text"
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
              />
            </div>

            <div className="adm-field adm-field-full">
              <label htmlFor="set-maps">Tautan Google Maps</label>
              <input
                id="set-maps"
                type="url"
                value={form.maps_url}
                onChange={(e) => updateField("maps_url", e.target.value)}
              />
            </div>

            <div className="adm-field">
              <label htmlFor="set-cta-heading">Judul Bagian Kontak Beranda</label>
              <input
                id="set-cta-heading"
                type="text"
                value={form.contact_heading}
                onChange={(e) => updateField("contact_heading", e.target.value)}
              />
            </div>

            <div className="adm-field">
              <label htmlFor="set-cta-label">Label Tombol Utama</label>
              <input
                id="set-cta-label"
                type="text"
                value={form.cta_primary_label}
                onChange={(e) => updateField("cta_primary_label", e.target.value)}
              />
            </div>

            <div className="adm-field adm-field-full">
              <label htmlFor="set-cta-lead">Teks Pengantar Kontak Beranda</label>
              <textarea
                id="set-cta-lead"
                rows={2}
                value={form.contact_lead}
                onChange={(e) => updateField("contact_lead", e.target.value)}
              />
            </div>
          </div>

          <div className="adm-form-actions" style={{ marginTop: "20px" }}>
            <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
              {saving ? (
                <Loader2 size={16} className="adm-spin" aria-hidden="true" />
              ) : (
                <Check size={16} aria-hidden="true" />
              )}
              <span>{saving ? "Menyimpan..." : "Simpan Semua Pengaturan"}</span>
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
