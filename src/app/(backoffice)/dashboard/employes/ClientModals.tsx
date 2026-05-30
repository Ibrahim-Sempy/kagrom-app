"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { Field, SelectField, SubmitButton, TextArea } from "@/components/ui";
import { updateEmployeeAction, deleteEmployeeAction } from "@/app/actions";
import { EditActionButton, DeleteActionButton } from "@/components/TableActions";
import { toast } from "sonner";

const maritalStatusOptions = [
  { value: "SINGLE", label: "Celibataire" },
  { value: "MARRIED", label: "Marie(e)" },
  { value: "DIVORCED", label: "Divorce(e)" },
  { value: "WIDOWED", label: "Veuf/Veuve" },
];

const idTypeOptions = [
  { value: "NATIONAL_ID", label: "Carte d'identite" },
  { value: "PASSPORT", label: "Passeport" },
  { value: "OTHER", label: "Autre" },
];

const avisOptions = [
  { value: "FAVORABLE", label: "Favorable" },
  { value: "UNFAVORABLE", label: "A surveiller / Refuse" },
  { value: "MONITOR", label: "A monitorer" },
];

const booleanOptions = [
  { value: "true", label: "Oui" },
  { value: "false", label: "Non" },
];

export function EmployeeModal({
  employee,
  isOpen,
  onClose,
}: {
  employee: any;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier l'employe">
      <form
        action={async (data) => {
          try {
            await updateEmployeeAction(employee.id, data);
            toast.success("Employe modifie avec succes");
            onClose();
          } catch (error) {
            toast.error("Erreur lors de la modification de l'employe");
          }
        }}
        className="space-y-6"
      >
        <div>
          <h3 className="mb-4 border-b border-[color:var(--stroke)] pb-2 text-base font-semibold text-[color:var(--foreground)]">
            Informations personnelles
          </h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label="Prenom" name="firstName" defaultValue={employee.firstName ?? ""} required />
            <Field label="Nom" name="lastName" defaultValue={employee.lastName ?? ""} required />
            <Field label="Telephone principal" name="primaryPhone" defaultValue={employee.primaryPhone ?? ""} required />
            <Field label="Telephone secondaire" name="secondaryPhone" defaultValue={employee.secondaryPhone ?? ""} />
            <Field label="Adresse" name="address" defaultValue={employee.address ?? ""} />
            <Field
              label="Date de naissance"
              name="birthDate"
              type="date"
              defaultValue={
                employee.birthDate
                  ? new Date(employee.birthDate).toISOString().slice(0, 10)
                  : ""
              }
            />
            <Field label="Lieu de naissance" name="birthPlace" defaultValue={employee.birthPlace ?? ""} />
            <Field label="Nationalite" name="nationality" defaultValue={employee.nationality ?? ""} />
            <SelectField
              label="Situation matrimoniale"
              name="matrialStatus"
              options={maritalStatusOptions}
              defaultValue={employee.matrialStatus ?? ""}
            />
          </div>
        </div>

        <div>
          <h3 className="mb-4 border-b border-[color:var(--stroke)] pb-2 text-base font-semibold text-[color:var(--foreground)]">
            Piece d'identite
          </h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <SelectField
              label="Type de piece"
              name="typeOfId"
              options={idTypeOptions}
              defaultValue={employee.typeOfId ?? ""}
            />
            <Field label="Numero de la piece" name="idNumber" defaultValue={employee.idNumber ?? ""} />
          </div>
        </div>

        <div>
          <h3 className="mb-4 border-b border-[color:var(--stroke)] pb-2 text-base font-semibold text-[color:var(--foreground)]">
            Partie reservee a KAGROM
          </h3>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <SelectField
              label="Entretien effectue"
              name="interviewDone"
              options={booleanOptions}
              defaultValue={
                employee.interviewDone === true
                  ? "true"
                  : employee.interviewDone === false
                    ? "false"
                    : ""
              }
            />
            <SelectField
              label="Avis"
              name="avis"
              options={avisOptions}
              defaultValue={employee.avis ?? ""}
            />
            <SelectField
              label="Dossier complet"
              name="completeFolder"
              options={booleanOptions}
              defaultValue={employee.completeFolder === true ? "true" : "false"}
            />
          </div>
          <div className="mt-4">
            <TextArea label="Observations" name="observations" placeholder="Remarques ou observations sur l'employe..." />
          </div>
        </div>

        <div className="flex justify-end border-t border-[color:var(--stroke)] pt-4">
          <SubmitButton label="Enregistrer les modifications" />
        </div>
      </form>
    </Modal>
  );
}

export function EmployeeActions({ employee }: { employee: any }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <EditActionButton onClick={() => setIsOpen(true)} />
      <DeleteActionButton
        action={deleteEmployeeAction}
        id={employee.id}
        itemName={`${employee.firstName} ${employee.lastName}`}
        confirmMessage={`Êtes-vous sûr de vouloir supprimer l'employé ${employee.firstName} ${employee.lastName} ? Cette action est irréversible.`}
      />
      {isOpen && (
        <EmployeeModal isOpen={isOpen} onClose={() => setIsOpen(false)} employee={employee} />
      )}
    </div>
  );
}
