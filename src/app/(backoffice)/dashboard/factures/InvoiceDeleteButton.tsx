"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteInvoiceAction } from "@/app/actions";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { toast } from "sonner";

interface InvoiceDeleteButtonProps {
  invoiceId: string;
  invoiceNo: string;
}

export function InvoiceDeleteButton({
  invoiceId,
  invoiceNo,
}: InvoiceDeleteButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleDelete = async () => {
    setIsPending(true);
    try {
      await deleteInvoiceAction(invoiceId);
      setIsOpen(false);
      toast.success("Facture supprimée avec succès");
    } catch (error) {
      toast.error("Erreur lors de la suppression de la facture");
      console.error(error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        disabled={isPending}
        className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-red-300 text-red-600 transition hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Supprimer"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <ConfirmDeleteModal
        isOpen={isOpen}
        title="Supprimer la facture"
        message="Êtes-vous sûr de vouloir supprimer cette facture ? Cette action est irréversible."
        itemName={`Facture ${invoiceNo}`}
        onConfirm={handleDelete}
        onCancel={() => setIsOpen(false)}
        isLoading={isPending}
      />
    </>
  );
}
