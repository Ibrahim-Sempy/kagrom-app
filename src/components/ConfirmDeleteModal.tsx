"use client";

import { useState } from "react";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  itemName: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ConfirmDeleteModal({
  isOpen,
  title,
  message,
  itemName,
  onConfirm,
  onCancel,
  isLoading = false,
}: ConfirmDeleteModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-md shadow-xl max-w-md w-full mx-4 p-6">
        <h2 className="text-lg font-bold text-[#112240] mb-2">{title}</h2>
        <p className="text-[color:var(--foreground-muted)] mb-4">{message}</p>

        <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
          <p className="text-sm font-semibold text-red-800">
            {itemName}
          </p>
        </div>

        <p className="text-sm text-red-600 font-semibold mb-6">
          Cette action est irréversible.
        </p>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isSubmitting || isLoading}
            className="px-4 py-2 rounded-md border border-[color:var(--stroke)] text-sm font-medium text-[color:var(--foreground)] hover:bg-[color:var(--surface-2)] disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            disabled={isSubmitting || isLoading}
            className="px-4 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isSubmitting || isLoading ? "Suppression..." : "Supprimer"}
          </button>
        </div>
      </div>
    </div>
  );
}
