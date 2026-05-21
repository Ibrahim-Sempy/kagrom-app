"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { Field, SubmitButton } from "@/components/ui";
import { updateTrainingSessionAction, deleteTrainingSessionAction } from "@/app/actions";
import { EditActionButton, DeleteActionButton } from "@/components/TableActions";
import { toast } from "sonner";

export function SessionModal({
  session,
  isOpen,
  onClose,
}: {
  session: any;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier la session">
      <form
        action={async (data) => {
          try {
            await updateTrainingSessionAction(session.id, data);
            toast.success("Session modifiee avec succes");
            onClose();
          } catch {
            toast.error("Erreur lors de la modification");
          }
        }}
        className="grid gap-4 md:grid-cols-2"
      >
        <Field
          label="Nom de la session"
          name="name"
          defaultValue={session.label}
          required
        />
        <Field
          label="Formateur"
          name="trainerName"
          defaultValue={session.trainerName || ""}
        />
        <Field
          label="Date de debut"
          name="startDate"
          type="date"
          defaultValue={
            session.startDate
              ? new Date(session.startDate).toISOString().split("T")[0]
              : ""
          }
        />
        <Field
          label="Date de fin"
          name="endDate"
          type="date"
          defaultValue={
            session.endDate
              ? new Date(session.endDate).toISOString().split("T")[0]
              : ""
          }
        />
        <div className="md:col-span-2 flex justify-end">
          <SubmitButton label="Enregistrer" />
        </div>
      </form>
    </Modal>
  );
}

export function SessionActions({ session }: { session: any }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <EditActionButton onClick={() => setIsOpen(true)} />
      <DeleteActionButton action={deleteTrainingSessionAction} id={session.id} />
      {isOpen && (
        <SessionModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          session={session}
        />
      )}
    </div>
  );
}
