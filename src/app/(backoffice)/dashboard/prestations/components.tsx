"use client";

import { ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export function Modal({ isOpen, onClose, title, children }: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={cn(
        "bg-white rounded-md border border-[color:var(--stroke)] p-6 shadow-2xl",
        "w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4"
      )}>
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-display text-2xl font-semibold text-[color:var(--foreground)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full font-bold"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ActionButton({ onClick, label, variant = "primary" }: { onClick: () => void, label: string, variant?: "primary" | "secondary" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-[36px] items-center justify-center rounded-xl px-4 text-xs font-semibold transition",
        variant === "primary" ? "bg-[color:var(--brand-green)] text-white hover:bg-[color:var(--brand-green-strong)]" : "bg-white border border-[color:var(--stroke)] text-[color:var(--foreground)] hover:bg-gray-50"
      )}
    >
      {label}
    </button>
  );
}
