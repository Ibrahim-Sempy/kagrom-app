"use client";

import { useState } from "react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Trash2, Edit } from "lucide-react";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";

export function DeleteActionButton({
  action,
  id,
  itemName = "cet élément",
  confirmMessage = "Voulez-vous vraiment supprimer cet élément ?"
}: {
  action: (id: string) => Promise<void>;
  id: string;
  itemName?: string;
  confirmMessage?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    setIsOpen(true);
  };

  const handleConfirm = async () => {
    startTransition(async () => {
      try {
        await action(id);
        setIsOpen(false);
        toast.success("Élément supprimé avec succès.");
      } catch (error) {
        toast.error("Erreur lors de la suppression. Il se peut que cet élément soit utilisé ailleurs.");
      }
    });
  };

  return (
    <>
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
        title="Supprimer"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <ConfirmDeleteModal
        isOpen={isOpen}
        title="Supprimer l'élément"
        message={confirmMessage}
        itemName={itemName}
        onConfirm={handleConfirm}
        onCancel={() => setIsOpen(false)}
        isLoading={isPending}
      />
    </>
  );
}

export function EditActionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className="p-2 text-[color:var(--brand-green)] hover:bg-[color:var(--brand-green)] hover:text-white rounded transition-colors"
      title="Modifier"
    >
      <Edit className="w-4 h-4" />
    </button>
  );
}
