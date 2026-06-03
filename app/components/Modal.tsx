import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { FiX } from "react-icons/fi";
import type { ModalProps } from "../types/components";

export function Modal({
  isOpen,
  onClose,
  children,
  title,
  subtitle = "Transaction Details",
  maxWidth = "max-w-md",
  disableClose = false,
}: ModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 sm:p-6 overflow-y-auto pt-20">
      {/* Overlay - now truly fixed to viewport */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => {
          if (!disableClose) {
            onClose();
          }
        }}
      />

      {/* Modal Container */}
      <div
        className={`relative my-auto bg-[var(--bg-primary)] rounded-[2rem] border border-[var(--border-color)] p-4 sm:p-8 w-full ${maxWidth} shadow-2xl animate-in zoom-in-95 duration-300 z-10`}
      >
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-1">
            {title && (
              <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
                {title}
              </h2>
            )}
            <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">
              {subtitle}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={disableClose}
            className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--text-muted)] hover:text-rose-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
