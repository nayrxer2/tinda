"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  confirmDisabled = false,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  confirmDisabled?: boolean;
  onConfirm(): void;
  onCancel(): void;
  children?: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      aria-describedby={description ? "confirm-dialog-description" : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="fixed inset-x-0 bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-[22px] border-0 bg-white p-5 shadow-2xl backdrop:bg-black/40 md:inset-1/2 md:bottom-auto md:w-[min(100%-2rem,34rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="confirm-dialog-title"
            className="m-0 text-xl font-semibold tracking-[-0.5px] text-[#263027]"
          >
            {title}
          </h2>
          {description && (
            <p
              id="confirm-dialog-description"
              className="mb-0 mt-2 text-sm leading-6 text-[#59615a]"
            >
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          className="grid size-11 shrink-0 place-items-center rounded-lg text-xl text-[#59615a] hover:bg-[#f4f6f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a]"
          aria-label="Close dialog"
          onClick={onCancel}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {children && <div className="mt-4">{children}</div>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          className="min-h-11 rounded-lg border border-[#dfe5dc] px-4 font-semibold text-[#465642] hover:bg-[#f4f6f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a]"
          onClick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`min-h-11 rounded-lg px-4 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#688e5a] disabled:cursor-not-allowed disabled:opacity-50 ${
            destructive
              ? "bg-[#8a3c37] hover:bg-[#73312d]"
              : "bg-[#58744d] hover:bg-[#45633c]"
          }`}
          disabled={confirmDisabled}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
