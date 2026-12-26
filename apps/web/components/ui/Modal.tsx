"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-2xl",
  children,
  footer,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mq-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#10241C]/55 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "relative z-10 w-full bg-white border border-[#E2E5E1] rounded-[28px] max-h-[90vh] flex flex-col overflow-hidden shadow-xl shadow-[#10241C]/10",
              maxWidthClass,
            )}
          >
            <div className="flex items-start justify-between gap-4 px-7 py-6 border-b border-[#E2E5E1] shrink-0">
              <div className="min-w-0">
                <h2
                  id="mq-modal-title"
                  className="text-xl sm:text-2xl font-medium text-[#10241C] tracking-tight leading-tight"
                >
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-sm text-[#555F5A] mt-1 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la fenêtre"
                className="shrink-0 h-10 w-10 inline-flex items-center justify-center rounded-full bg-[#E7ECE8] hover:bg-[#DAE3DC] text-[#10241C] transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-7 py-6 overflow-y-auto flex-1">{children}</div>

            {footer && (
              <div className="px-7 py-4 border-t border-[#E2E5E1] bg-[#FBFBF9] flex flex-wrap items-center justify-end gap-3 shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
