"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { Field, SubmitButton } from "@/components/ui";
import { updateHouseholdAction, deleteHouseholdAction } from "@/app/actions";
import { EditActionButton, DeleteActionButton } from "@/components/TableActions";
import { toast } from "sonner";

export function HouseholdModal({
  household,
  isOpen,
  onClose,
}: {
  household: any;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier le foyer">
      <form
        action={async (data) => {
          try {
            await updateHouseholdAction(household.id, data);
            toast.success("Foyer modifie avec succes");
            onClose();
          } catch {
            toast.error("Erreur lors de la modification du foyer");
          }
        }}
        className="grid gap-4 md:grid-cols-2"
      >
        <Field label="Prenom" name="firstName" defaultValue={household.firstName} required />
        <Field label="Nom" name="lastName" defaultValue={household.lastName} required />
        <Field label="Telephone principal" name="primaryPhone" defaultValue={household.primaryPhone} required />
        <Field label="Telephone secondaire" name="secondaryPhone" defaultValue={household.secondaryPhone || ""} />
        <Field label="Adresse" name="address" defaultValue={household.address || ""} />
        <Field label="Quartier" name="quartier" defaultValue={household.quartier || ""} />
        <Field label="Email" name="email" type="email" defaultValue={household.email || ""} />
        <Field label="Profession" name="profession" defaultValue={household.profession || ""} />
        <div className="md:col-span-2 flex justify-end">
          <SubmitButton label="Enregistrer" />
        </div>
      </form>
    </Modal>
  );
}

export function HouseholdActions({ household }: { household: any }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <EditActionButton onClick={() => setIsOpen(true)} />
      <DeleteActionButton action={deleteHouseholdAction} id={household.id} />
      {isOpen && <HouseholdModal isOpen={isOpen} onClose={() => setIsOpen(false)} household={household} />}
    </div>
  );
}
