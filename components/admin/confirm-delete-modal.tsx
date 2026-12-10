"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

interface ConfirmDeleteModalProps {
  open: boolean;
  title: string;
  itemName: string;
  description?: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  open,
  title,
  itemName,
  description = "Data yang sudah dihapus bersifat permanen dan tidak dapat dikembalikan.",
  confirmLabel = "Ya, Hapus",
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const titleId = useId();
  const descId = useId();
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="adm-modal-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onCancel();
        }
      }}
    >
      <div
        className="adm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <div className="adm-modal-head">
          <div className="adm-modal-head-left">
            <span className="adm-modal-icon" aria-hidden="true">
              <AlertTriangle size={20} strokeWidth={2.2} />
            </span>
            <div>
              <p className="adm-modal-kicker">KONFIRMASI HAPUS</p>
              <h2 id={titleId}>{title}</h2>
            </div>
          </div>
          <button
            type="button"
            className="adm-modal-close"
            aria-label="Tutup dialog konfirmasi"
            disabled={busy}
            onClick={onCancel}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="adm-modal-body" id={descId}>
          <div className="adm-modal-target">{itemName}</div>
          <p>{description}</p>
        </div>

        <div className="adm-modal-foot">
          <button
            ref={cancelBtnRef}
            type="button"
            className="adm-btn adm-btn-secondary"
            disabled={busy}
            onClick={onCancel}
          >
            Batal
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-danger"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? (
              <>
                <Loader2 size={16} className="adm-spin" aria-hidden="true" />
                <span>Menghapus...</span>
              </>
            ) : (
              <>
                <Trash2 size={16} aria-hidden="true" />
                <span>{confirmLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
