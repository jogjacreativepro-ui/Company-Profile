"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Inbox,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmDeleteModal } from "@/components/admin/confirm-delete-modal";
import { buildWhatsAppLink } from "@/lib/default-data";

export interface AdminLeadItem {
  id: number;
  name: string;
  whatsapp: string;
  serviceSlug: string | null;
  message: string;
  status: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface LeadsManagerProps {
  initialLeads: AdminLeadItem[];
  serviceOptions: Array<{ slug: string; title: string }>;
}

const STATUS_OPTIONS = [
  { value: "NEW", label: "Baru" },
  { value: "CONTACTED", label: "Dihubungi" },
  { value: "DEAL", label: "Deal" },
  { value: "CANCELLED", label: "Batal" },
] as const;

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function LeadsManager({ initialLeads, serviceOptions }: LeadsManagerProps) {
  const router = useRouter();
  const [leads, setLeads] = useState<AdminLeadItem[]>(initialLeads);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteLead, setConfirmDeleteLead] = useState<AdminLeadItem | null>(null);
  const [notesDrafts, setNotesDrafts] = useState<Record<number, string>>(() =>
    Object.fromEntries(initialLeads.map((l) => [l.id, l.notes])),
  );
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Manual add modal/drawer
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newWhatsapp, setNewWhatsapp] = useState("");
  const [newServiceSlug, setNewServiceSlug] = useState(serviceOptions[0]?.slug ?? "");
  const [newMessage, setNewMessage] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [creating, setCreating] = useState(false);

  const serviceTitleMap = useMemo(
    () => new Map(serviceOptions.map((s) => [s.slug, s.title])),
    [serviceOptions],
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: leads.length, NEW: 0, CONTACTED: 0, DEAL: 0, CANCELLED: 0 };
    for (const lead of leads) {
      map[lead.status] = (map[lead.status] ?? 0) + 1;
    }
    return map;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== "ALL" && lead.status !== statusFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.whatsapp.toLowerCase().includes(q) ||
        lead.message.toLowerCase().includes(q) ||
        lead.notes.toLowerCase().includes(q)
      );
    });
  }, [leads, statusFilter, search]);

  async function updateLead(id: number, patch: { status?: string; notes?: string }) {
    setFeedback(null);
    setSavingId(id);
    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await response.json().catch(() => ({}))) as {
        lead?: AdminLeadItem;
        error?: string;
      };
      if (!response.ok || !data.lead) {
        setFeedback({ type: "error", text: data.error || "Gagal menyimpan perubahan lead." });
        return;
      }
      setLeads((prev) => prev.map((item) => (item.id === id ? data.lead! : item)));
      setNotesDrafts((prev) => ({ ...prev, [id]: data.lead!.notes }));
      setFeedback({ type: "success", text: `Data "${data.lead.name}" diperbarui.` });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat memperbarui lead." });
    } finally {
      setSavingId(null);
    }
  }

  async function confirmDelete() {
    if (!confirmDeleteLead) return;
    const lead = confirmDeleteLead;
    setFeedback(null);
    setDeletingId(lead.id);
    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setFeedback({ type: "error", text: data.error || "Gagal menghapus lead." });
        return;
      }
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
      setFeedback({ type: "success", text: `Lead "${lead.name}" dihapus.` });
      setConfirmDeleteLead(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menghapus lead." });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCreateLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (newName.trim().length < 2 || newWhatsapp.replace(/\D/g, "").length < 8 || newMessage.trim().length < 3) {
      setFeedback({
        type: "error",
        text: "Nama, nomor WhatsApp valid, dan kebutuhan wajib diisi.",
      });
      return;
    }

    setCreating(true);
    try {
      const response = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          whatsapp: newWhatsapp.trim(),
          serviceSlug: newServiceSlug || null,
          message: newMessage.trim(),
          notes: newNotes.trim(),
          status: "NEW",
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        lead?: AdminLeadItem;
        error?: string;
      };
      if (!response.ok || !data.lead) {
        setFeedback({ type: "error", text: data.error || "Gagal menambahkan lead." });
        return;
      }

      setLeads((prev) => [data.lead!, ...prev]);
      setNotesDrafts((prev) => ({ ...prev, [data.lead!.id]: data.lead!.notes }));
      setNewName("");
      setNewWhatsapp("");
      setNewMessage("");
      setNewNotes("");
      setShowAddForm(false);
      setFeedback({ type: "success", text: `Lead "${data.lead.name}" berhasil dicatat.` });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan lead baru." });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <p className="adm-kicker">CALON KLIEN</p>
          <h1>Lead Konsultasi</h1>
          <p className="adm-subtitle">
            Kelola pesan konsultasi yang masuk dari website, perbarui status tindak lanjut, dan hubungi klien langsung lewat WhatsApp.
          </p>
        </div>
        <div className="adm-page-actions">
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? <X size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            <span>{showAddForm ? "Tutup Form" : "Catat Lead Manual"}</span>
          </button>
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

      {showAddForm ? (
        <section className="adm-panel" aria-label="Catat lead manual">
          <div className="adm-panel-head">
            <div>
              <h2>Catat Calon Klien Manual</h2>
              <p>Gunakan form ini jika calon klien menghubungi langsung via WhatsApp atau telepon.</p>
            </div>
          </div>

          <form className="adm-form-grid" onSubmit={handleCreateLead}>
            <div className="adm-field">
              <label htmlFor="manual-lead-name">Nama / Bisnis</label>
              <input
                id="manual-lead-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: CV Maju Jaya"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="manual-lead-wa">Nomor WhatsApp</label>
              <input
                id="manual-lead-wa"
                type="tel"
                required
                value={newWhatsapp}
                onChange={(e) => setNewWhatsapp(e.target.value)}
                placeholder="0812-3456-7890"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="manual-lead-service">Jenis Website</label>
              <select
                id="manual-lead-service"
                value={newServiceSlug}
                onChange={(e) => setNewServiceSlug(e.target.value)}
              >
                {serviceOptions.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.title}
                  </option>
                ))}
                <option value="belum-yakin">Belum ditentukan</option>
              </select>
            </div>

            <div className="adm-field adm-field-full">
              <label htmlFor="manual-lead-msg">Kebutuhan</label>
              <textarea
                id="manual-lead-msg"
                rows={2}
                required
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ringkasan kebutuhan website atau permintaan klien..."
              />
            </div>

            <div className="adm-field adm-field-full">
              <label htmlFor="manual-lead-notes">Catatan Internal (Opsional)</label>
              <input
                id="manual-lead-notes"
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Misal: Minta penawaran minggu ini"
              />
            </div>

            <div className="adm-form-actions adm-field-full">
              <button type="submit" className="adm-btn adm-btn-primary" disabled={creating}>
                {creating ? <Loader2 size={16} className="adm-spin" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
                <span>{creating ? "Menyimpan..." : "Simpan Lead"}</span>
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-secondary"
                onClick={() => setShowAddForm(false)}
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="adm-panel">
        <div className="adm-toolbar">
          <div className="adm-filter-tabs" role="tablist" aria-label="Filter status lead">
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === "ALL"}
              className={`adm-tab${statusFilter === "ALL" ? " is-active" : ""}`}
              onClick={() => setStatusFilter("ALL")}
            >
              Semua <span>{counts.ALL}</span>
            </button>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={statusFilter === opt.value}
                className={`adm-tab${statusFilter === opt.value ? " is-active" : ""}`}
                onClick={() => setStatusFilter(opt.value)}
              >
                {opt.label} <span>{counts[opt.value] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="adm-search-box">
            <Search size={16} aria-hidden="true" />
            <label htmlFor="lead-search" className="sr-only">
              Cari lead
            </label>
            <input
              id="lead-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, WA, atau isi pesan..."
            />
          </div>
        </div>

        {filteredLeads.length === 0 ? (
          <div className="adm-empty">
            <Inbox size={28} aria-hidden="true" />
            <h3>{leads.length === 0 ? "Belum ada lead konsultasi" : "Tidak ada hasil yang cocok"}</h3>
            <p>
              {leads.length === 0
                ? "Setiap pengiriman dari formulir konsultasi di halaman beranda akan langsung masuk ke daftar ini."
                : "Coba ubah filter status atau kata kunci pencarian Anda."}
            </p>
          </div>
        ) : (
          <div className="adm-lead-list">
            {filteredLeads.map((lead) => {
              const serviceName = lead.serviceSlug
                ? serviceTitleMap.get(lead.serviceSlug) ?? lead.serviceSlug
                : "Umum";
              const draftNotes = notesDrafts[lead.id] ?? lead.notes;
              const notesDirty = draftNotes !== lead.notes;
              const isBusy = savingId === lead.id || deletingId === lead.id;

              const waFollowUp = `Halo ${lead.name}, terima kasih sudah menghubungi JCPWebSolutions terkait kebutuhan ${serviceName}. Boleh kami bantu diskusikan detailnya?`;

              return (
                <article key={lead.id} className="adm-lead-card">
                  <div className="adm-lead-top">
                    <div>
                      <div className="adm-lead-title-row">
                        <h3>{lead.name}</h3>
                        <span className={`adm-status is-${lead.status.toLowerCase()}`}>
                          {STATUS_OPTIONS.find((s) => s.value === lead.status)?.label ?? lead.status}
                        </span>
                      </div>
                      <p className="adm-lead-meta">
                        <span className="adm-tabular">{lead.whatsapp}</span>
                        <span aria-hidden="true">·</span>
                        <span>{serviceName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(lead.createdAt)}</span>
                      </p>
                    </div>

                    <div className="adm-lead-actions">
                      <a
                        href={buildWhatsAppLink(lead.whatsapp, waFollowUp)}
                        target="_blank"
                        rel="noreferrer"
                        className="adm-btn adm-btn-wa adm-btn-sm"
                      >
                        <MessageSquare size={15} aria-hidden="true" />
                        <span>Chat WA</span>
                      </a>

                      <label htmlFor={`lead-status-${lead.id}`} className="sr-only">
                        Ubah status {lead.name}
                      </label>
                      <select
                        id={`lead-status-${lead.id}`}
                        className="adm-select-sm"
                        value={lead.status}
                        disabled={isBusy}
                        onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="adm-btn adm-btn-danger-ghost adm-btn-sm"
                        onClick={() => setConfirmDeleteLead(lead)}
                        disabled={isBusy}
                        aria-label={`Hapus lead ${lead.name}`}
                      >
                        {deletingId === lead.id ? (
                          <Loader2 size={15} className="adm-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 size={15} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="adm-lead-message">{lead.message}</p>

                  <div className="adm-lead-notes-row">
                    <label htmlFor={`lead-notes-${lead.id}`}>Catatan follow-up</label>
                    <div className="adm-lead-notes-input">
                      <input
                        id={`lead-notes-${lead.id}`}
                        type="text"
                        value={draftNotes}
                        disabled={isBusy}
                        onChange={(e) =>
                          setNotesDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))
                        }
                        placeholder="Tambahkan catatan tindak lanjut tim..."
                      />
                      <button
                        type="button"
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                        disabled={isBusy || !notesDirty}
                        onClick={() => updateLead(lead.id, { notes: draftNotes })}
                      >
                        {savingId === lead.id ? (
                          <Loader2 size={14} className="adm-spin" aria-hidden="true" />
                        ) : (
                          <Check size={14} aria-hidden="true" />
                        )}
                        <span>Simpan Catatan</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDeleteModal
        open={confirmDeleteLead !== null}
        title="Hapus Lead Konsultasi?"
        itemName={confirmDeleteLead ? `${confirmDeleteLead.name} (${confirmDeleteLead.whatsapp})` : ""}
        description="Data lead konsultasi beserta catatan follow-up akan dihapus permanen dan tidak bisa dikembalikan."
        confirmLabel="Hapus Lead"
        busy={confirmDeleteLead !== null && deletingId === confirmDeleteLead.id}
        onCancel={() => setConfirmDeleteLead(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
