"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { ConfirmDeleteModal } from "@/components/admin/confirm-delete-modal";
import type { CmsFaqItem, CmsPackageScheme } from "@/lib/cms";

interface PackagesFaqManagerProps {
  initialPackages: CmsPackageScheme[];
  initialFaqs: CmsFaqItem[];
}

interface PackageFormState {
  id: number | null;
  tag: string;
  title: string;
  badge: string;
  timeline: string;
  suitableFor: string;
  highlightsText: string;
  ctaLabel: string;
  waMessage: string;
  isFeatured: boolean;
}

const EMPTY_PKG_FORM: PackageFormState = {
  id: null,
  tag: "",
  title: "",
  badge: "",
  timeline: "",
  suitableFor: "",
  highlightsText: "",
  ctaLabel: "",
  waMessage: "",
  isFeatured: false,
};

interface FaqFormState {
  id: number | null;
  question: string;
  answer: string;
}

const EMPTY_FAQ_FORM: FaqFormState = {
  id: null,
  question: "",
  answer: "",
};

export function PackagesFaqManager({ initialPackages, initialFaqs }: PackagesFaqManagerProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"packages" | "faqs">("packages");

  const [packages, setPackages] = useState<CmsPackageScheme[]>(initialPackages);
  const [pkgFormOpen, setPkgFormOpen] = useState(false);
  const [pkgForm, setPkgForm] = useState<PackageFormState>(EMPTY_PKG_FORM);
  const [savingPkg, setSavingPkg] = useState(false);
  const [deletingPkgId, setDeletingPkgId] = useState<number | null>(null);
  const [confirmDeletePkg, setConfirmDeletePkg] = useState<CmsPackageScheme | null>(null);

  const [faqs, setFaqs] = useState<CmsFaqItem[]>(initialFaqs);
  const [faqFormOpen, setFaqFormOpen] = useState(false);
  const [faqForm, setFaqForm] = useState<FaqFormState>(EMPTY_FAQ_FORM);
  const [savingFaq, setSavingFaq] = useState(false);
  const [deletingFaqId, setDeletingFaqId] = useState<number | null>(null);
  const [confirmDeleteFaqItem, setConfirmDeleteFaqItem] = useState<CmsFaqItem | null>(null);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function openNewPackage() {
    setPkgForm(EMPTY_PKG_FORM);
    setPkgFormOpen(true);
    setFeedback(null);
  }

  function openEditPackage(pkg: CmsPackageScheme) {
    setPkgForm({
      id: pkg.id,
      tag: pkg.tag,
      title: pkg.title,
      badge: pkg.badge,
      timeline: pkg.timeline,
      suitableFor: pkg.suitableFor,
      highlightsText: pkg.highlights.join("\n"),
      ctaLabel: pkg.ctaLabel,
      waMessage: pkg.waMessage,
      isFeatured: pkg.isFeatured,
    });
    setPkgFormOpen(true);
    setFeedback(null);
  }

  async function handleSavePackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const highlights = pkgForm.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (
      !pkgForm.title.trim() ||
      !pkgForm.tag.trim() ||
      !pkgForm.timeline.trim() ||
      !pkgForm.suitableFor.trim() ||
      highlights.length === 0
    ) {
      setFeedback({
        type: "error",
        text: "Tag, judul, estimasi waktu, sasaran bisnis, dan minimal 1 poin cakupan wajib diisi.",
      });
      return;
    }

    setSavingPkg(true);
    try {
      const isEdit = pkgForm.id !== null;
      const endpoint = isEdit ? `/api/admin/packages/${pkgForm.id}` : "/api/admin/packages";
      const response = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tag: pkgForm.tag.trim(),
          title: pkgForm.title.trim(),
          badge: pkgForm.badge.trim(),
          timeline: pkgForm.timeline.trim(),
          suitableFor: pkgForm.suitableFor.trim(),
          highlights,
          ctaLabel: pkgForm.ctaLabel.trim(),
          waMessage: pkgForm.waMessage.trim(),
          isFeatured: pkgForm.isFeatured,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        packageScheme?: {
          id: number;
          code: string;
          tag: string;
          title: string;
          badge: string;
          timeline: string;
          suitableFor: string;
          highlights: string;
          ctaLabel: string;
          waMessage: string;
          isFeatured: boolean;
          sortOrder: number;
        };
        error?: string;
      };

      if (!response.ok || !data.packageScheme) {
        setFeedback({ type: "error", text: data.error || "Gagal menyimpan skema website." });
        return;
      }

      const saved: CmsPackageScheme = {
        ...data.packageScheme,
        highlights,
      };

      setPackages((prev) =>
        isEdit ? prev.map((item) => (item.id === saved.id ? saved : item)) : [...prev, saved],
      );
      setPkgForm(EMPTY_PKG_FORM);
      setPkgFormOpen(false);
      setFeedback({
        type: "success",
        text: isEdit ? `Skema "${saved.title}" diperbarui.` : `Skema "${saved.title}" ditambahkan.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan skema." });
    } finally {
      setSavingPkg(false);
    }
  }

  async function confirmDeletePackage() {
    if (!confirmDeletePkg) return;
    const pkg = confirmDeletePkg;
    setFeedback(null);
    setDeletingPkgId(pkg.id);
    try {
      const response = await fetch(`/api/admin/packages/${pkg.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setFeedback({ type: "error", text: data.error || "Gagal menghapus skema." });
        return;
      }
      setPackages((prev) => prev.filter((item) => item.id !== pkg.id));
      if (pkgForm.id === pkg.id) {
        setPkgForm(EMPTY_PKG_FORM);
        setPkgFormOpen(false);
      }
      setFeedback({ type: "success", text: `Skema "${pkg.title}" dihapus.` });
      setConfirmDeletePkg(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menghapus skema." });
    } finally {
      setDeletingPkgId(null);
    }
  }

  function openNewFaq() {
    setFaqForm(EMPTY_FAQ_FORM);
    setFaqFormOpen(true);
    setFeedback(null);
  }

  function openEditFaq(faq: CmsFaqItem) {
    setFaqForm({ id: faq.id, question: faq.question, answer: faq.answer });
    setFaqFormOpen(true);
    setFeedback(null);
  }

  async function handleSaveFaq(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (faqForm.question.trim().length < 5 || faqForm.answer.trim().length < 5) {
      setFeedback({ type: "error", text: "Pertanyaan dan jawaban wajib diisi (minimal 5 karakter)." });
      return;
    }

    setSavingFaq(true);
    try {
      const isEdit = faqForm.id !== null;
      const endpoint = isEdit ? `/api/admin/faqs/${faqForm.id}` : "/api/admin/faqs";
      const response = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: faqForm.question.trim(),
          answer: faqForm.answer.trim(),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        faq?: CmsFaqItem;
        error?: string;
      };
      if (!response.ok || !data.faq) {
        setFeedback({ type: "error", text: data.error || "Gagal menyimpan FAQ." });
        return;
      }

      setFaqs((prev) =>
        isEdit
          ? prev.map((item) => (item.id === data.faq!.id ? data.faq! : item))
          : [...prev, data.faq!],
      );
      setFaqForm(EMPTY_FAQ_FORM);
      setFaqFormOpen(false);
      setFeedback({
        type: "success",
        text: isEdit ? "FAQ diperbarui." : "FAQ baru ditambahkan.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan FAQ." });
    } finally {
      setSavingFaq(false);
    }
  }

  async function confirmDeleteFaq() {
    if (!confirmDeleteFaqItem) return;
    const faq = confirmDeleteFaqItem;
    setFeedback(null);
    setDeletingFaqId(faq.id);
    try {
      const response = await fetch(`/api/admin/faqs/${faq.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setFeedback({ type: "error", text: data.error || "Gagal menghapus FAQ." });
        return;
      }
      setFaqs((prev) => prev.filter((item) => item.id !== faq.id));
      if (faqForm.id === faq.id) {
        setFaqForm(EMPTY_FAQ_FORM);
        setFaqFormOpen(false);
      }
      setFeedback({ type: "success", text: "FAQ dihapus." });
      setConfirmDeleteFaqItem(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menghapus FAQ." });
    } finally {
      setDeletingFaqId(null);
    }
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <p className="adm-kicker">BERANDA</p>
          <h1>Skema Website &amp; FAQ</h1>
          <p className="adm-subtitle">
            Kelola daftar skema pengerjaan website dan pertanyaan umum yang tampil di halaman beranda.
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

      <div className="adm-filter-tabs" role="tablist" aria-label="Pilih modul">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "packages"}
          className={`adm-tab${activeTab === "packages" ? " is-active" : ""}`}
          onClick={() => setActiveTab("packages")}
        >
          Skema Website <span>{packages.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "faqs"}
          className={`adm-tab${activeTab === "faqs" ? " is-active" : ""}`}
          onClick={() => setActiveTab("faqs")}
        >
          Pertanyaan Umum (FAQ) <span>{faqs.length}</span>
        </button>
      </div>

      {activeTab === "packages" ? (
        <section className="adm-panel" aria-labelledby="pkg-heading">
          <div className="adm-panel-head">
            <div>
              <h2 id="pkg-heading">Daftar Skema Website ({packages.length})</h2>
              <p>Tampil pada section #packages di beranda.</p>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-primary"
              onClick={pkgFormOpen && pkgForm.id === null ? () => setPkgFormOpen(false) : openNewPackage}
            >
              {pkgFormOpen && pkgForm.id === null ? (
                <X size={16} aria-hidden="true" />
              ) : (
                <Plus size={16} aria-hidden="true" />
              )}
              <span>{pkgFormOpen && pkgForm.id === null ? "Tutup Form" : "Tambah Skema"}</span>
            </button>
          </div>

          {pkgFormOpen ? (
            <form className="adm-subpanel adm-form-grid" onSubmit={handleSavePackage}>
              <div className="adm-field adm-field-full">
                <h3>{pkgForm.id ? `Edit Skema: ${pkgForm.title}` : "Tambah Skema Baru"}</h3>
              </div>

              <div className="adm-field">
                <label htmlFor="pkg-tag">Tag Atas</label>
                <input
                  id="pkg-tag"
                  type="text"
                  required
                  value={pkgForm.tag}
                  onChange={(e) => setPkgForm((p) => ({ ...p, tag: e.target.value }))}
                  placeholder="Contoh: SKEMA 01 · PROFIL & LANDING"
                />
              </div>

              <div className="adm-field">
                <label htmlFor="pkg-title">Nama Skema</label>
                <input
                  id="pkg-title"
                  type="text"
                  required
                  value={pkgForm.title}
                  onChange={(e) => setPkgForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Contoh: Starter Bisnis"
                />
              </div>

              <div className="adm-field">
                <label htmlFor="pkg-timeline">Estimasi Pengerjaan / Harga</label>
                <input
                  id="pkg-timeline"
                  type="text"
                  required
                  value={pkgForm.timeline}
                  onChange={(e) => setPkgForm((p) => ({ ...p, timeline: e.target.value }))}
                  placeholder="Contoh: Estimasi ± 5-10 hari kerja"
                />
              </div>

              <div className="adm-field">
                <label htmlFor="pkg-badge">Badge Sorotan (Opsional)</label>
                <input
                  id="pkg-badge"
                  type="text"
                  value={pkgForm.badge}
                  onChange={(e) => setPkgForm((p) => ({ ...p, badge: e.target.value }))}
                  placeholder="Contoh: Paling sering dipilih"
                />
              </div>

              <div className="adm-field adm-field-full">
                <label htmlFor="pkg-fit">Cocok Untuk</label>
                <textarea
                  id="pkg-fit"
                  rows={2}
                  required
                  value={pkgForm.suitableFor}
                  onChange={(e) => setPkgForm((p) => ({ ...p, suitableFor: e.target.value }))}
                />
              </div>

              <div className="adm-field adm-field-full">
                <label htmlFor="pkg-highlights">Poin Cakupan Utama (1 baris per poin)</label>
                <textarea
                  id="pkg-highlights"
                  rows={5}
                  required
                  value={pkgForm.highlightsText}
                  onChange={(e) => setPkgForm((p) => ({ ...p, highlightsText: e.target.value }))}
                />
              </div>

              <div className="adm-field">
                <label htmlFor="pkg-cta">Label Tombol CTA</label>
                <input
                  id="pkg-cta"
                  type="text"
                  value={pkgForm.ctaLabel}
                  onChange={(e) => setPkgForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                  placeholder="Konsultasi Skema Starter"
                />
              </div>

              <div className="adm-field">
                <label htmlFor="pkg-wa">Pesan WhatsApp Otomatis</label>
                <input
                  id="pkg-wa"
                  type="text"
                  value={pkgForm.waMessage}
                  onChange={(e) => setPkgForm((p) => ({ ...p, waMessage: e.target.value }))}
                  placeholder="Halo JCPWebSolutions, saya ingin konsultasi..."
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-checkbox">
                  <input
                    type="checkbox"
                    checked={pkgForm.isFeatured}
                    onChange={(e) => setPkgForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  />
                  <span>Tandai sebagai kartu unggulan (warna biru gelap dengan aksen kuning)</span>
                </label>
              </div>

              <div className="adm-form-actions adm-field-full">
                <button type="submit" className="adm-btn adm-btn-primary" disabled={savingPkg}>
                  {savingPkg ? (
                    <Loader2 size={16} className="adm-spin" aria-hidden="true" />
                  ) : (
                    <Check size={16} aria-hidden="true" />
                  )}
                  <span>{savingPkg ? "Menyimpan..." : pkgForm.id ? "Simpan Perubahan" : "Tambahkan Skema"}</span>
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-secondary"
                  onClick={() => {
                    setPkgFormOpen(false);
                    setPkgForm(EMPTY_PKG_FORM);
                  }}
                >
                  Batal
                </button>
              </div>
            </form>
          ) : null}

          {packages.length === 0 ? (
            <div className="adm-empty">
              <h3>Belum ada skema website</h3>
              <p>Tambahkan skema website agar tampil pada halaman beranda.</p>
            </div>
          ) : (
            <div className="adm-pkg-grid">
              {packages.map((pkg) => (
                <article key={pkg.id} className={`adm-pkg-card${pkg.isFeatured ? " is-featured" : ""}`}>
                  <div className="adm-pkg-top">
                    <span className="adm-pkg-tag">{pkg.tag}</span>
                    {pkg.isFeatured ? (
                      <span className="adm-pkg-star">
                        <Star size={12} aria-hidden="true" /> Unggulan
                      </span>
                    ) : null}
                  </div>
                  <h3>{pkg.title}</h3>
                  <p className="adm-pkg-time">{pkg.timeline}</p>
                  <p className="adm-pkg-fit">{pkg.suitableFor}</p>
                  <ul className="adm-pkg-points">
                    {pkg.highlights.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <div className="adm-pkg-foot">
                    <button
                      type="button"
                      className="adm-btn adm-btn-secondary adm-btn-sm"
                      onClick={() => openEditPackage(pkg)}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger-ghost adm-btn-sm"
                      disabled={deletingPkgId === pkg.id}
                      onClick={() => setConfirmDeletePkg(pkg)}
                      aria-label={`Hapus skema ${pkg.title}`}
                    >
                      {deletingPkgId === pkg.id ? (
                        <Loader2 size={14} className="adm-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 size={14} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="adm-panel" aria-labelledby="faq-heading">
          <div className="adm-panel-head">
            <div>
              <h2 id="faq-heading">Daftar FAQ ({faqs.length})</h2>
              <p>Tampil pada section #faq di halaman beranda.</p>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn-primary"
              onClick={faqFormOpen && faqForm.id === null ? () => setFaqFormOpen(false) : openNewFaq}
            >
              {faqFormOpen && faqForm.id === null ? (
                <X size={16} aria-hidden="true" />
              ) : (
                <Plus size={16} aria-hidden="true" />
              )}
              <span>{faqFormOpen && faqForm.id === null ? "Tutup Form" : "Tambah FAQ"}</span>
            </button>
          </div>

          {faqFormOpen ? (
            <form className="adm-subpanel adm-form-grid" onSubmit={handleSaveFaq}>
              <div className="adm-field adm-field-full">
                <h3>{faqForm.id ? "Edit Pertanyaan FAQ" : "Tambah Pertanyaan FAQ Baru"}</h3>
              </div>

              <div className="adm-field adm-field-full">
                <label htmlFor="faq-question">Pertanyaan</label>
                <input
                  id="faq-question"
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm((f) => ({ ...f, question: e.target.value }))}
                  placeholder="Contoh: Berapa lama waktu pengerjaan website?"
                />
              </div>

              <div className="adm-field adm-field-full">
                <label htmlFor="faq-answer">Jawaban</label>
                <textarea
                  id="faq-answer"
                  rows={3}
                  required
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm((f) => ({ ...f, answer: e.target.value }))}
                  placeholder="Tuliskan jawaban yang jelas dan spesifik..."
                />
              </div>

              <div className="adm-form-actions adm-field-full">
                <button type="submit" className="adm-btn adm-btn-primary" disabled={savingFaq}>
                  {savingFaq ? (
                    <Loader2 size={16} className="adm-spin" aria-hidden="true" />
                  ) : (
                    <Check size={16} aria-hidden="true" />
                  )}
                  <span>{savingFaq ? "Menyimpan..." : faqForm.id ? "Simpan Perubahan" : "Tambahkan FAQ"}</span>
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-secondary"
                  onClick={() => {
                    setFaqFormOpen(false);
                    setFaqForm(EMPTY_FAQ_FORM);
                  }}
                >
                  Batal
                </button>
              </div>
            </form>
          ) : null}

          {faqs.length === 0 ? (
            <div className="adm-empty">
              <h3>Belum ada daftar FAQ</h3>
              <p>Tambahkan pertanyaan yang sering diajukan calon klien Anda.</p>
            </div>
          ) : (
            <div className="adm-faq-list">
              {faqs.map((faq, index) => (
                <article key={faq.id} className="adm-faq-row">
                  <span className="adm-faq-num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="adm-faq-copy">
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                  <div className="adm-ref-btns">
                    <button
                      type="button"
                      className="adm-btn adm-btn-secondary adm-btn-sm"
                      onClick={() => openEditFaq(faq)}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger-ghost adm-btn-sm"
                      disabled={deletingFaqId === faq.id}
                      onClick={() => setConfirmDeleteFaqItem(faq)}
                      aria-label={`Hapus FAQ ${faq.question}`}
                    >
                      {deletingFaqId === faq.id ? (
                        <Loader2 size={14} className="adm-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 size={14} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <ConfirmDeleteModal
        open={confirmDeletePkg !== null}
        title="Hapus Skema Website?"
        itemName={confirmDeletePkg?.title ?? ""}
        description="Skema website ini akan dihapus permanen dari halaman beranda (#packages)."
        confirmLabel="Hapus Skema"
        busy={confirmDeletePkg !== null && deletingPkgId === confirmDeletePkg.id}
        onCancel={() => setConfirmDeletePkg(null)}
        onConfirm={confirmDeletePackage}
      />

      <ConfirmDeleteModal
        open={confirmDeleteFaqItem !== null}
        title="Hapus Pertanyaan FAQ?"
        itemName={confirmDeleteFaqItem?.question ?? ""}
        description="Pertanyaan beserta jawabannya akan dihapus permanen dari daftar FAQ beranda."
        confirmLabel="Hapus FAQ"
        busy={confirmDeleteFaqItem !== null && deletingFaqId === confirmDeleteFaqItem.id}
        onCancel={() => setConfirmDeleteFaqItem(null)}
        onConfirm={confirmDeleteFaq}
      />
    </div>
  );
}
