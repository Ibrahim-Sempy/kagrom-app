"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { DataTable, Field, SubmitButton, TextArea } from "@/components/ui";
import { updateServiceAction, deleteServiceAction } from "@/app/actions";
import { EditActionButton, DeleteActionButton } from "@/components/TableActions";
import { toast } from "sonner";

function ServiceModal({
  service,
  isOpen,
  onClose,
}: {
  service: any;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier le service">
      <form
        action={async (data) => {
          try {
            await updateServiceAction(service.id, data);
            toast.success("Service modifie");
            onClose();
          } catch {
            toast.error("Erreur lors de la modification");
          }
        }}
        className="grid gap-4"
      >
        <Field label="Intitule" name="label" defaultValue={service.label} required />
        <textarea
          name="description"
          rows={4}
          defaultValue={service.description || ""}
          placeholder="Description..."
          className="w-full rounded-md border border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-4 py-3 text-sm outline-none transition focus:border-[color:var(--brand-gold)] focus:bg-white"
        />
        <div className="flex justify-end">
          <SubmitButton label="Enregistrer" />
        </div>
      </form>
    </Modal>
  );
}

function ServiceActions({ service }: { service: any }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <EditActionButton onClick={() => setIsOpen(true)} />
      <DeleteActionButton action={deleteServiceAction} id={service.id} />
      {isOpen && (
        <ServiceModal isOpen={isOpen} onClose={() => setIsOpen(false)} service={service} />
      )}
    </div>
  );
}

export function ServicesClientManager({ services }: { services: any[] }) {
  if (!services.length) {
    return (
      <div className="rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
        Aucun service dans le catalogue. Ajoutez en un a gauche.
      </div>
    );
  }

  return (
    <DataTable
      headers={["Service", "Description", "Statut", "Actions"]}
      rows={services.map((service) => [
        <p key="label" className="font-semibold">
          {service.label}
        </p>,
        service.description || "-",
        <span
          key="status"
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            service.status === "ACTIVE"
              ? "bg-[rgba(56,91,42,0.1)] text-[color:var(--brand-green)]"
              : "bg-[color:var(--surface-2)] text-[color:var(--foreground-muted)]"
          }`}
        >
          {service.status === "ACTIVE" ? "Actif" : "Inactif"}
        </span>,
        <ServiceActions key="actions" service={service} />,
      ])}
    />
  );
}
