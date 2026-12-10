"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GripVertical,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmDeleteModal } from "@/components/admin/confirm-delete-modal";
import type { CmsService, CmsServiceReference } from "@/lib/cms";

interface ServicesManagerProps {
  initialServices: CmsService[];
}

interface RefFormState {
  id: number | null;
  name: string;
  category: string;
  note: string;
  href: string;
  previewImage: string;
}

const EMPTY_REF_FORM: RefFormState = {
  id: null,
  name: "",
  category: "",
  note: "",
  href: "https://",
  previewImage: "",
};

function reorderReferences(
  list: CmsServiceReference[],
  fromIndex: number,
  toIndex: number,
): CmsServiceReference[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
}

export function ServicesManager({ initialServices }: ServicesManagerProps) {
  const router = useRouter();
  const [services, setServices] = useState<CmsService[]>(initialServices);
  const [selectedId, setSelectedId] = useState<number>(initialServices[0]?.id ?? 0);

  const activeService = services.find((item) => item.id === selectedId) ?? services[0];

  const [title, setTitle] = useState(activeService?.title ?? "");
  const [description, setDescription] = useState(activeService?.description ?? "");
  const [pageDescription, setPageDescription] = useState(activeService?.pageDescription ?? "");
  const [paragraph1, setParagraph1] = useState(activeService?.detailParagraphs[0] ?? "");
  const [paragraph2, setParagraph2] = useState(activeService?.detailParagraphs[1] ?? "");
  const [examplesText, setExamplesText] = useState(activeService?.examples.join("\n") ?? "");

  const [savingService, setSavingService] = useState(false);
  const [refFormOpen, setRefFormOpen] = useState(false);
  const [refForm, setRefForm] = useState<RefFormState>(EMPTY_REF_FORM);
  const [savingRef, setSavingRef] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingRefId, setDeletingRefId] = useState<number | null>(null);
  const [confirmDeleteRef, setConfirmDeleteRef] = useState<CmsServiceReference | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [recentlyMovedId, setRecentlyMovedId] = useState<number | null>(null);
  const [reorderStateByService, setReorderStateByService] = useState<
    Record<number, "idle" | "saving" | "saved">
  >({});
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const lastSavedRefsRef = useRef<Map<number, CmsServiceReference[]>>(
    new Map(initialServices.map((svc) => [svc.id, svc.references])),
  );
  const savingServiceIdsRef = useRef<Set<number>>(new Set());
  const pendingOrdersRef = useRef<Map<number, number[]>>(new Map());
  const savedTimersRef = useRef<Map<number, number>>(new Map());
  const movedTimerRef = useRef<number | null>(null);
  const moveBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const savedTimers = savedTimersRef.current;
    return () => {
      savedTimers.forEach((timerId) => window.clearTimeout(timerId));
      savedTimers.clear();
      if (movedTimerRef.current !== null) {
        window.clearTimeout(movedTimerRef.current);
      }
    };
  }, []);

  function announce(message: string) {
    setLiveAnnouncement("");
    window.requestAnimationFrame(() => {
      setLiveAnnouncement(message);
    });
  }

  function flashMovedCard(refId: number) {
    setRecentlyMovedId(refId);
    if (movedTimerRef.current !== null) {
      window.clearTimeout(movedTimerRef.current);
    }
    movedTimerRef.current = window.setTimeout(() => {
      setRecentlyMovedId(null);
      movedTimerRef.current = null;
    }, 900);
  }

  function setMoveButtonRef(key: string, node: HTMLButtonElement | null) {
    if (node) {
      moveBtnRefs.current.set(key, node);
    } else {
      moveBtnRefs.current.delete(key);
    }
  }

  function setServiceReorderState(serviceId: number, state: "idle" | "saving" | "saved") {
    setReorderStateByService((prev) => ({ ...prev, [serviceId]: state }));
  }

  async function flushServiceOrderQueue(serviceId: number) {
    if (savingServiceIdsRef.current.has(serviceId)) return;
    savingServiceIdsRef.current.add(serviceId);
    setServiceReorderState(serviceId, "saving");

    const existingTimer = savedTimersRef.current.get(serviceId);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      savedTimersRef.current.delete(serviceId);
    }

    let hadError = false;
    let errorMessage = "";
    let latestServerRefs: CmsServiceReference[] | null = null;

    try {
      while (pendingOrdersRef.current.has(serviceId)) {
        const orderedIds = pendingOrdersRef.current.get(serviceId)!;
        pendingOrdersRef.current.delete(serviceId);

        const response = await fetch("/api/admin/references/reorder", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serviceId, orderedIds }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          references?: CmsServiceReference[];
          error?: string;
        };

        if (!response.ok || !Array.isArray(data.references)) {
          hadError = true;
          errorMessage = data.error || "Gagal menyimpan urutan referensi layanan.";
          break;
        }

        latestServerRefs = data.references.map((ref) => ({
          ...ref,
          previewImage: ref.previewImage || undefined,
        }));
        lastSavedRefsRef.current.set(serviceId, latestServerRefs);
      }
    } catch {
      hadError = true;
      errorMessage = "Koneksi gagal saat menyimpan urutan referensi.";
    } finally {
      savingServiceIdsRef.current.delete(serviceId);
    }

    if (hadError) {
      pendingOrdersRef.current.delete(serviceId);
      const fallbackRefs = lastSavedRefsRef.current.get(serviceId);
      if (fallbackRefs) {
        setServices((prev) =>
          prev.map((svc) => (svc.id === serviceId ? { ...svc, references: fallbackRefs } : svc)),
        );
      }
      setServiceReorderState(serviceId, "idle");
      setFeedback({
        type: "error",
        text: `${errorMessage} Urutan dikembalikan ke posisi tersimpan terakhir.`,
      });
      announce("Gagal menyimpan urutan referensi. Urutan dikembalikan ke posisi terakhir.");
      return;
    }

    if (pendingOrdersRef.current.has(serviceId)) {
      void flushServiceOrderQueue(serviceId);
      return;
    }

    if (latestServerRefs) {
      const confirmedRefs = latestServerRefs;
      setServices((prev) =>
        prev.map((svc) => (svc.id === serviceId ? { ...svc, references: confirmedRefs } : svc)),
      );
    }

    setServiceReorderState(serviceId, "saved");
    router.refresh();
    const timerId = window.setTimeout(() => {
      setServiceReorderState(serviceId, "idle");
      savedTimersRef.current.delete(serviceId);
    }, 2600);
    savedTimersRef.current.set(serviceId, timerId);
  }

  function applyReorderReference(
    fromIndex: number,
    toIndex: number,
    focusDirection?: "prev" | "next",
  ) {
    if (!activeService || activeService.references.length <= 1) return;
    const movedRef = activeService.references[fromIndex];
    if (!movedRef || fromIndex === toIndex) return;

    const serviceId = activeService.id;
    const nextRefs = reorderReferences(activeService.references, fromIndex, toIndex);
    setServices((prev) =>
      prev.map((svc) => (svc.id === serviceId ? { ...svc, references: nextRefs } : svc)),
    );
    setFeedback(null);
    flashMovedCard(movedRef.id);

    const itemTypeLabel = activeService.slug === "website-custom" ? "Proyek" : "Referensi";
    announce(
      `${itemTypeLabel} ${movedRef.name} dipindahkan ke urutan ${toIndex + 1} dari ${nextRefs.length}.`,
    );

    if (focusDirection) {
      window.requestAnimationFrame(() => {
        const hitStart = focusDirection === "prev" && toIndex === 0;
        const hitEnd = focusDirection === "next" && toIndex === nextRefs.length - 1;
        const targetDirection = hitStart
          ? "next"
          : hitEnd
            ? "prev"
            : focusDirection;
        const button = moveBtnRefs.current.get(`${movedRef.id}:${targetDirection}`);
        button?.focus();
      });
    }

    pendingOrdersRef.current.set(
      serviceId,
      nextRefs.map((item) => item.id),
    );
    void flushServiceOrderQueue(serviceId);
  }

  function handleDragStart(event: DragEvent<HTMLElement>, refId: number, canReorder: boolean) {
    if (!canReorder) {
      event.preventDefault();
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea, select")) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(refId));
    setDraggingId(refId);
    setDragOverId(null);
  }

  function handleDragOver(event: DragEvent<HTMLElement>, targetId: number, canReorder: boolean) {
    if (!canReorder || draggingId === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (draggingId === targetId) {
      if (dragOverId !== null) setDragOverId(null);
      return;
    }
    if (dragOverId !== targetId) {
      setDragOverId(targetId);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLElement>, targetId: number) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    if (dragOverId === targetId) {
      setDragOverId(null);
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>, targetId: number, canReorder: boolean) {
    event.preventDefault();
    const rawId = event.dataTransfer.getData("text/plain");
    const sourceId = draggingId ?? Number.parseInt(rawId, 10);
    setDraggingId(null);
    setDragOverId(null);

    if (!activeService || !canReorder || !Number.isInteger(sourceId) || sourceId === targetId) {
      return;
    }
    const fromIndex = activeService.references.findIndex((item) => item.id === sourceId);
    const toIndex = activeService.references.findIndex((item) => item.id === targetId);
    if (fromIndex !== -1 && toIndex !== -1) {
      applyReorderReference(fromIndex, toIndex);
    }
  }

  function handleDragEnd() {
    setDraggingId(null);
    setDragOverId(null);
  }

  function selectService(service: CmsService) {
    setSelectedId(service.id);
    setTitle(service.title);
    setDescription(service.description);
    setPageDescription(service.pageDescription);
    setParagraph1(service.detailParagraphs[0] ?? "");
    setParagraph2(service.detailParagraphs[1] ?? "");
    setExamplesText(service.examples.join("\n"));
    setRefFormOpen(false);
    setRefForm(EMPTY_REF_FORM);
    setDraggingId(null);
    setDragOverId(null);
    setRecentlyMovedId(null);
    setFeedback(null);
  }

  async function handleSaveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeService) return;
    setFeedback(null);

    const paragraphs = [paragraph1.trim(), paragraph2.trim()].filter(Boolean);
    const examples = examplesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (!title.trim() || !description.trim()) {
      setFeedback({ type: "error", text: "Judul dan deskripsi singkat layanan wajib diisi." });
      return;
    }

    setSavingService(true);
    try {
      const response = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeService.id,
          title: title.trim(),
          description: description.trim(),
          pageDescription: pageDescription.trim() || description.trim(),
          detailParagraphs: paragraphs,
          examples,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setFeedback({ type: "error", text: data.error || "Gagal menyimpan layanan." });
        return;
      }

      setServices((prev) =>
        prev.map((item) =>
          item.id === activeService.id
            ? {
                ...item,
                title: title.trim(),
                description: description.trim(),
                pageDescription: pageDescription.trim() || description.trim(),
                detailParagraphs: paragraphs,
                examples,
              }
            : item,
        ),
      );
      setFeedback({ type: "success", text: `Perubahan layanan "${title.trim()}" disimpan dan langsung aktif.` });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi bermasalah saat menyimpan layanan." });
    } finally {
      setSavingService(false);
    }
  }

  function openNewReference() {
    setRefForm(EMPTY_REF_FORM);
    setRefFormOpen(true);
    setFeedback(null);
  }

  function openEditReference(ref: CmsServiceReference) {
    setRefForm({
      id: ref.id,
      name: ref.name,
      category: ref.category,
      note: ref.note,
      href: ref.href,
      previewImage: ref.previewImage ?? "",
    });
    setRefFormOpen(true);
    setFeedback(null);
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setFeedback({ type: "error", text: data.error || "Gagal mengunggah gambar preview." });
        return;
      }
      setRefForm((prev) => ({ ...prev, previewImage: data.url! }));
      setFeedback({ type: "success", text: "Gambar preview berhasil diunggah." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat mengunggah gambar." });
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }

  async function handleSaveReference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeService) return;
    setFeedback(null);

    if (!refForm.name.trim() || !refForm.category.trim() || !refForm.note.trim() || !refForm.href.trim()) {
      setFeedback({ type: "error", text: "Nama, kategori, deskripsi, dan URL situs wajib diisi." });
      return;
    }

    setSavingRef(true);
    try {
      const isEdit = refForm.id !== null;
      const endpoint = isEdit
        ? `/api/admin/references/${refForm.id}`
        : "/api/admin/references";
      const response = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: activeService.id,
          name: refForm.name.trim(),
          category: refForm.category.trim(),
          note: refForm.note.trim(),
          href: refForm.href.trim(),
          previewImage: refForm.previewImage.trim(),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        reference?: CmsServiceReference;
        error?: string;
      };
      if (!response.ok || !data.reference) {
        setFeedback({ type: "error", text: data.error || "Gagal menyimpan referensi." });
        return;
      }

      const savedRef: CmsServiceReference = {
        ...data.reference,
        previewImage: data.reference.previewImage || undefined,
      };

      setServices((prev) =>
        prev.map((svc) => {
          if (svc.id !== activeService.id) return svc;
          const nextRefs = (
            isEdit
              ? svc.references.map((r) => (r.id === savedRef.id ? savedRef : r))
              : [...svc.references, savedRef]
          ).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
          lastSavedRefsRef.current.set(svc.id, nextRefs);
          return { ...svc, references: nextRefs };
        }),
      );

      setRefForm(EMPTY_REF_FORM);
      setRefFormOpen(false);
      setFeedback({
        type: "success",
        text: isEdit
          ? `Referensi "${savedRef.name}" diperbarui.`
          : `Referensi "${savedRef.name}" ditambahkan.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi bermasalah saat menyimpan referensi." });
    } finally {
      setSavingRef(false);
    }
  }

  async function confirmDeleteReference() {
    if (!activeService || !confirmDeleteRef) return;
    const ref = confirmDeleteRef;
    setFeedback(null);
    setDeletingRefId(ref.id);
    try {
      const response = await fetch(`/api/admin/references/${ref.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setFeedback({ type: "error", text: data.error || "Gagal menghapus referensi." });
        return;
      }
      setServices((prev) =>
        prev.map((svc) => {
          if (svc.id !== activeService.id) return svc;
          const nextRefs = svc.references.filter((r) => r.id !== ref.id);
          lastSavedRefsRef.current.set(svc.id, nextRefs);
          return { ...svc, references: nextRefs };
        }),
      );
      if (refForm.id === ref.id) {
        setRefForm(EMPTY_REF_FORM);
        setRefFormOpen(false);
      }
      setFeedback({ type: "success", text: `Referensi "${ref.name}" dihapus.` });
      setConfirmDeleteRef(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menghapus referensi." });
    } finally {
      setDeletingRefId(null);
    }
  }

  if (!activeService) {
    return (
      <div className="adm-page">
        <div className="adm-empty">
          <h3>Belum ada data layanan</h3>
          <p>Jalankan seed database untuk mengisi data layanan awal.</p>
        </div>
      </div>
    );
  }

  const canReorderRefs = activeService.references.length > 1;
  const activeReorderState = reorderStateByService[activeService.id] ?? "idle";

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <p className="adm-kicker">KONTEN LAYANAN</p>
          <h1>Layanan &amp; Referensi Proyek</h1>
          <p className="adm-subtitle">
            Ubah informasi layanan dan kelola serta atur urutan daftar referensi atau portofolio proyek yang tampil di setiap halaman layanan.
          </p>
        </div>
        <div className="adm-page-actions">
          <a
            href={`/layanan/${activeService.slug}`}
            target="_blank"
            rel="noreferrer"
            className="adm-btn adm-btn-secondary"
          >
            <span>Lihat Halaman Layanan</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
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

      <div className="adm-service-tabs" role="tablist" aria-label="Pilih layanan">
        {services.map((service, index) => (
          <button
            key={service.id}
            type="button"
            role="tab"
            aria-selected={service.id === activeService.id}
            className={`adm-tab${service.id === activeService.id ? " is-active" : ""}`}
            onClick={() => selectService(service)}
          >
            <span>0{index + 1}</span> {service.title}
          </button>
        ))}
      </div>

      <section className="adm-panel" aria-labelledby="service-info-heading">
        <div className="adm-panel-head">
          <div>
            <h2 id="service-info-heading">Detail {activeService.title}</h2>
            <p>Slug URL: <code>/layanan/{activeService.slug}</code></p>
          </div>
        </div>

        <form className="adm-form-grid" onSubmit={handleSaveService}>
          <div className="adm-field">
            <label htmlFor="svc-title">Judul Layanan</label>
            <input
              id="svc-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="adm-field">
            <label htmlFor="svc-meta-desc">Deskripsi SEO (Meta Description)</label>
            <input
              id="svc-meta-desc"
              type="text"
              value={pageDescription}
              onChange={(e) => setPageDescription(e.target.value)}
            />
          </div>

          <div className="adm-field adm-field-full">
            <label htmlFor="svc-desc">Deskripsi Singkat (Hero &amp; Kartu Beranda)</label>
            <textarea
              id="svc-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="adm-field">
            <label htmlFor="svc-p1">Paragraf 01 (Gambaran Umum)</label>
            <textarea
              id="svc-p1"
              rows={4}
              value={paragraph1}
              onChange={(e) => setParagraph1(e.target.value)}
            />
          </div>

          <div className="adm-field">
            <label htmlFor="svc-p2">Paragraf 02 (Isi &amp; Pendekatan)</label>
            <textarea
              id="svc-p2"
              rows={4}
              value={paragraph2}
              onChange={(e) => setParagraph2(e.target.value)}
            />
          </div>

          <div className="adm-field adm-field-full">
            <label htmlFor="svc-examples">Poin Ringkas di Kartu Beranda (1 baris per poin)</label>
            <textarea
              id="svc-examples"
              rows={4}
              value={examplesText}
              onChange={(e) => setExamplesText(e.target.value)}
            />
          </div>

          <div className="adm-form-actions adm-field-full">
            <button type="submit" className="adm-btn adm-btn-primary" disabled={savingService}>
              {savingService ? (
                <Loader2 size={16} className="adm-spin" aria-hidden="true" />
              ) : (
                <Check size={16} aria-hidden="true" />
              )}
              <span>{savingService ? "Menyimpan..." : "Simpan Detail Layanan"}</span>
            </button>
          </div>
        </form>
      </section>

      <section className="adm-panel" aria-labelledby="service-refs-heading">
        <div className="adm-panel-head">
          <div>
            <div className="adm-proj-heading-row">
              <h2 id="service-refs-heading">
                {activeService.slug === "website-custom"
                  ? `Portofolio Proyek (${activeService.references.length})`
                  : `Daftar Referensi (${activeService.references.length})`}
              </h2>
              {activeReorderState === "saving" ? (
                <span className="adm-proj-status-pill is-saving" role="status">
                  <Loader2 size={13} className="adm-spin" aria-hidden="true" />
                  <span>Menyimpan urutan...</span>
                </span>
              ) : activeReorderState === "saved" ? (
                <span className="adm-proj-status-pill is-saved" role="status">
                  <Check size={13} aria-hidden="true" />
                  <span>Urutan tersimpan</span>
                </span>
              ) : null}
            </div>
            <p>Tampil pada grid referensi/proyek di halaman /layanan/{activeService.slug}.</p>
          </div>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={refFormOpen && refForm.id === null ? () => setRefFormOpen(false) : openNewReference}
          >
            {refFormOpen && refForm.id === null ? (
              <X size={16} aria-hidden="true" />
            ) : (
              <Plus size={16} aria-hidden="true" />
            )}
            <span>{refFormOpen && refForm.id === null ? "Tutup Form" : "Tambah Referensi"}</span>
          </button>
        </div>

        {refFormOpen ? (
          <form className="adm-subpanel adm-form-grid" onSubmit={handleSaveReference}>
            <div className="adm-field adm-field-full">
              <h3>{refForm.id ? `Edit Referensi: ${refForm.name}` : "Tambah Referensi Baru"}</h3>
            </div>

            <div className="adm-field">
              <label htmlFor="ref-name">Nama Situs / Proyek</label>
              <input
                id="ref-name"
                type="text"
                required
                value={refForm.name}
                onChange={(e) => setRefForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Contoh: Inn Oasis"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="ref-category">Kategori</label>
              <input
                id="ref-category"
                type="text"
                required
                value={refForm.category}
                onChange={(e) => setRefForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Contoh: Akomodasi dan reservasi"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="ref-href">URL Website</label>
              <input
                id="ref-href"
                type="url"
                required
                value={refForm.href}
                onChange={(e) => setRefForm((prev) => ({ ...prev, href: e.target.value }))}
                placeholder="https://contohwebsite.com"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="ref-image">Gambar Preview (URL atau Upload)</label>
              <div className="adm-upload-row">
                <input
                  id="ref-image"
                  type="text"
                  value={refForm.previewImage}
                  onChange={(e) => setRefForm((prev) => ({ ...prev, previewImage: e.target.value }))}
                  placeholder="/images/... atau upload file"
                />
                <label className="adm-btn adm-btn-secondary adm-btn-sm adm-upload-label">
                  {uploadingImage ? (
                    <Loader2 size={15} className="adm-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus size={15} aria-hidden="true" />
                  )}
                  <span>{uploadingImage ? "Upload..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    hidden
                  />
                </label>
              </div>
            </div>

            <div className="adm-field adm-field-full">
              <label htmlFor="ref-note">Deskripsi Singkat</label>
              <textarea
                id="ref-note"
                rows={2}
                required
                value={refForm.note}
                onChange={(e) => setRefForm((prev) => ({ ...prev, note: e.target.value }))}
                placeholder="Ringkasan fitur utama atau pendekatan desain situs..."
              />
            </div>

            <div className="adm-form-actions adm-field-full">
              <button type="submit" className="adm-btn adm-btn-primary" disabled={savingRef || uploadingImage}>
                {savingRef ? (
                  <Loader2 size={16} className="adm-spin" aria-hidden="true" />
                ) : (
                  <Check size={16} aria-hidden="true" />
                )}
                <span>{savingRef ? "Menyimpan..." : refForm.id ? "Simpan Perubahan" : "Tambahkan"}</span>
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-secondary"
                onClick={() => {
                  setRefFormOpen(false);
                  setRefForm(EMPTY_REF_FORM);
                }}
              >
                Batal
              </button>
            </div>
          </form>
        ) : null}

        {canReorderRefs ? (
          <p className="adm-proj-reorder-note">
            <GripVertical size={15} aria-hidden="true" />
            <span>
              Seret kartu ke posisi tujuan, pilih nomor posisi, atau klik tombol panah untuk memindahkan urutan tampil di halaman layanan. Perubahan langsung tersimpan.
            </span>
          </p>
        ) : null}

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        {activeService.references.length === 0 ? (
          <div className="adm-empty">
            <h3>Belum ada referensi pada layanan ini</h3>
            <p>Tambahkan contoh website atau portofolio proyek untuk ditampilkan di halaman publik.</p>
          </div>
        ) : (
          <div className="adm-ref-grid">
            {activeService.references.map((ref, index) => {
              const position = index + 1;
              const isDragging = draggingId === ref.id;
              const isDropTarget = dragOverId === ref.id && draggingId !== null && draggingId !== ref.id;
              const isJustMoved = recentlyMovedId === ref.id;

              return (
                <article
                  key={ref.id}
                  draggable={canReorderRefs}
                  onDragStart={(event) => handleDragStart(event, ref.id, canReorderRefs)}
                  onDragOver={(event) => handleDragOver(event, ref.id, canReorderRefs)}
                  onDragLeave={(event) => handleDragLeave(event, ref.id)}
                  onDrop={(event) => handleDrop(event, ref.id, canReorderRefs)}
                  onDragEnd={handleDragEnd}
                  className={[
                    "adm-ref-card",
                    "adm-proj-card",
                    canReorderRefs ? "is-sortable" : "",
                    isDragging ? "is-dragging" : "",
                    isDropTarget ? "is-drop-target" : "",
                    isJustMoved ? "is-just-moved" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className="adm-proj-order-bar">
                    <div
                      className={`adm-proj-grip ${canReorderRefs ? "is-draggable" : ""}`}
                      title={canReorderRefs ? "Seret kartu untuk memindahkan posisi" : undefined}
                    >
                      <GripVertical size={15} aria-hidden="true" />
                      {isDropTarget ? (
                        <span className="adm-proj-rank is-drop-badge">Lepas di #{position}</span>
                      ) : canReorderRefs ? (
                        <>
                          <label htmlFor={`ref-pos-${ref.id}`} className="sr-only">
                            Posisi urutan untuk {ref.name}
                          </label>
                          <select
                            id={`ref-pos-${ref.id}`}
                            className="adm-proj-rank-select"
                            value={position}
                            title="Pilih nomor urutan tampil"
                            onChange={(event) => {
                              const nextPos = Number.parseInt(event.target.value, 10);
                              if (
                                Number.isInteger(nextPos) &&
                                nextPos >= 1 &&
                                nextPos <= activeService.references.length
                              ) {
                                applyReorderReference(index, nextPos - 1);
                              }
                            }}
                          >
                            {activeService.references.map((_, idx) => (
                              <option key={idx + 1} value={idx + 1}>
                                #{idx + 1}
                              </option>
                            ))}
                          </select>
                        </>
                      ) : (
                        <span className="adm-proj-rank">Urutan #{position}</span>
                      )}
                    </div>

                    {canReorderRefs ? (
                      <div className="adm-proj-move-group" role="group" aria-label={`Atur posisi ${ref.name}`}>
                        <button
                          ref={(node) => setMoveButtonRef(`${ref.id}:prev`, node)}
                          type="button"
                          className="adm-proj-move-btn"
                          disabled={index <= 0}
                          onClick={() => applyReorderReference(index, index - 1, "prev")}
                          aria-label={
                            index > 0
                              ? `Geser ${ref.name} ke urutan #${index}`
                              : `${ref.name} sudah di urutan pertama`
                          }
                          title={index > 0 ? `Geser ke urutan #${index}` : "Sudah di urutan pertama"}
                        >
                          <ChevronLeft size={16} className="adm-proj-arrow" aria-hidden="true" />
                        </button>
                        <button
                          ref={(node) => setMoveButtonRef(`${ref.id}:next`, node)}
                          type="button"
                          className="adm-proj-move-btn"
                          disabled={index >= activeService.references.length - 1}
                          onClick={() => applyReorderReference(index, index + 1, "next")}
                          aria-label={
                            index < activeService.references.length - 1
                              ? `Geser ${ref.name} ke urutan #${index + 2}`
                              : `${ref.name} sudah di urutan terakhir`
                          }
                          title={
                            index < activeService.references.length - 1
                              ? `Geser ke urutan #${index + 2}`
                              : "Sudah di urutan terakhir"
                          }
                        >
                          <ChevronRight size={16} className="adm-proj-arrow" aria-hidden="true" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <div className="adm-ref-thumb">
                    {ref.previewImage ? (
                      ref.previewImage.startsWith("/") &&
                      !ref.previewImage.startsWith("//") &&
                      !ref.previewImage.startsWith("/api/") ? (
                        <Image
                          src={ref.previewImage}
                          alt={ref.name}
                          width={640}
                          height={320}
                          sizes="(max-width: 640px) 92vw, (max-width: 1080px) 45vw, 340px"
                          quality={75}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      ) : (
                        <img
                          src={ref.previewImage}
                          alt={ref.name}
                          width={640}
                          height={320}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      )
                    ) : (
                      <span className="adm-ref-thumb-empty">Tanpa gambar preview</span>
                    )}
                  </div>
                  <div className="adm-ref-body">
                    <span className="adm-ref-cat">{ref.category}</span>
                    <h3>{ref.name}</h3>
                    <p>{ref.note}</p>
                    <div className="adm-ref-foot">
                      <a
                        href={ref.href}
                        target="_blank"
                        rel="noreferrer"
                        className="adm-inline-link"
                        draggable={false}
                      >
                        <span>Buka situs</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                      <div className="adm-ref-btns">
                        <button
                          type="button"
                          className="adm-btn adm-btn-secondary adm-btn-sm"
                          onClick={() => openEditReference(ref)}
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-danger-ghost adm-btn-sm"
                          disabled={deletingRefId === ref.id}
                          onClick={() => setConfirmDeleteRef(ref)}
                          aria-label={`Hapus ${ref.name}`}
                        >
                          {deletingRefId === ref.id ? (
                            <Loader2 size={14} className="adm-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 size={14} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDeleteModal
        open={confirmDeleteRef !== null}
        title="Hapus Referensi Layanan?"
        itemName={confirmDeleteRef ? `${confirmDeleteRef.name} (${activeService.title})` : ""}
        description="Referensi atau proyek ini akan dihapus permanen dari halaman layanan dan tidak bisa dikembalikan."
        confirmLabel="Hapus Referensi"
        busy={confirmDeleteRef !== null && deletingRefId === confirmDeleteRef.id}
        onCancel={() => setConfirmDeleteRef(null)}
        onConfirm={confirmDeleteReference}
      />
    </div>
  );
}
