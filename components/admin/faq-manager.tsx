"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { ConfirmDeleteModal } from "@/components/admin/confirm-delete-modal";
import type { CmsFaqItem } from "@/lib/cms";

interface FaqManagerProps {
  initialFaqs: CmsFaqItem[];
}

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

export function FaqManager({ initialFaqs }: FaqManagerProps) {
  const router = useRouter();
  const [faqs, setFaqs] = useState<CmsFaqItem[]>(initialFaqs);
  const [faqFormOpen, setFaqFormOpen] = useState(false);
  const [faqForm, setFaqForm] = useState<FaqFormState>(EMPTY_FAQ_FORM);
  const [savingFaq, setSavingFaq] = useState(false);
  const [deletingFaqId, setDeletingFaqId] = useState<number | null>(null);
  const [confirmDeleteFaqItem, setConfirmDeleteFaqItem] = useState<CmsFaqItem | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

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
          <h1>Pertanyaan Umum (FAQ)</h1>
          <p className="adm-subtitle">
            Kelola daftar pertanyaan umum yang tampil di halaman beranda.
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
