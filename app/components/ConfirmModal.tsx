import { FiAlertTriangle } from "react-icons/fi";
import { Modal } from "./Modal";
import type { ConfirmModalProps } from "../types/components";

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  variant = "danger",
  isSubmitting = false,
}: ConfirmModalProps) {
  const variantClasses = {
    danger: {
      button: "bg-rose-500 hover:bg-rose-600 shadow-rose-500/20",
      icon: "bg-rose-50 text-rose-500 dark:bg-rose-950/30",
    },
    warning: {
      button: "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20",
      icon: "bg-amber-50 text-amber-500 dark:bg-amber-950/30",
    },
    info: {
      button: "bg-indigo-500 hover:bg-indigo-600 shadow-indigo-500/20",
      icon: "bg-indigo-50 text-indigo-500 dark:bg-indigo-950/30",
    },
  }[variant];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle="Confirmation Required"
      maxWidth="max-w-sm"
      disableClose={isSubmitting}
    >
      <div className="space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div
            className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl ${variantClasses.icon} border border-white/50 dark:border-surface-700/30 shadow-sm animate-bounce-subtle`}
          >
            <FiAlertTriangle />
          </div>
          <p className="text-[var(--text-secondary)] font-medium text-sm leading-relaxed px-2">
            {message}
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 px-4 py-4 rounded-2xl bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-black text-sm hover:bg-[var(--border-color)] transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className={`flex-1 px-4 py-4 rounded-2xl text-white font-black text-sm shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${variantClasses.button}`}
          >
            {isSubmitting ? `${confirmLabel}...` : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
