"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { Field, SelectField, SubmitButton, TextArea } from "@/components/ui";
import { updateAssignmentAction, deleteAssignmentAction, createInvoiceFromAssignmentAction } from "@/app/actions";
import { EditActionButton, DeleteActionButton } from "@/components/TableActions";
import { toast } from "sonner";
import { Receipt } from "lucide-react";

const assignmentStatusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Terminee" },
  { value: "CANCELLED", label: "Annulee" },
];

export function AssignmentModal({
  assignment,
  employees,
  households,
  isOpen,
  onClose,
}: {
  assignment: any;
  employees: Array<{ value: string; label: string }>;
  households: Array<{ value: string; label: string }>;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier l'affectation">
      <form
        action={async (data) => {
          try {
            await updateAssignmentAction(assignment.id, data);
            toast.success("Affectation modifiee avec succes");
            onClose();
          } catch (error) {
            toast.error("Erreur lors de la modification de l'affectation");
          }
        }}
        className="space-y-6"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            label="Employe"
            name="employeeId"
            options={employees}
            defaultValue={assignment.employeeId ?? ""}
            required
          />
          <SelectField
            label="Foyer"
            name="householdId"
            options={households}
            defaultValue={assignment.householdId ?? ""}
            required
          />
          <Field
            label="Montant mensuel (GNF)"
            name="monthlyAmount"
            type="number"
            defaultValue={
              assignment.monthlyAmount !== undefined && assignment.monthlyAmount !== null
                ? String(assignment.monthlyAmount)
                : ""
            }
            required
          />
          <Field
            label="Date de debut"
            name="startDate"
            type="date"
            defaultValue={
              assignment.startDate
                ? new Date(assignment.startDate).toISOString().slice(0, 10)
                : ""
            }
            required
          />
          <Field
            label="Nombre de personnes"
            name="numberPerson"
            type="number"
            defaultValue={
              assignment.numberPerson !== undefined && assignment.numberPerson !== null
                ? String(assignment.numberPerson)
                : ""
            }
          />
          <SelectField
            label="Statut"
            name="status"
            options={assignmentStatusOptions}
            defaultValue={assignment.status ?? "ACTIVE"}
          />
        </div>

        <div>
          <TextArea
            label="Notes"
            name="notes"
            placeholder="Remarques ou informations complementaires..."
          />
        </div>

        <div className="flex justify-end border-t border-[color:var(--stroke)] pt-4">
          <SubmitButton label="Enregistrer les modifications" />
        </div>
      </form>
    </Modal>
  );
}

export function AssignmentActions({
  assignment,
  employees,
  households,
}: {
  assignment: any;
  employees: Array<{ value: string; label: string }>;
  households: Array<{ value: string; label: string }>;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);

  const handleCreateInvoice = async () => {
    try {
      setIsCreatingInvoice(true);
      await createInvoiceFromAssignmentAction(assignment.id);
      toast.success("Facture créée avec succès");
    } catch (error) {
      toast.error("Erreur lors de la création de la facture");
    } finally {
      setIsCreatingInvoice(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleCreateInvoice}
        disabled={isCreatingInvoice}
        className="inline-flex items-center justify-center h-9 w-9 rounded-md border border-[color:var(--stroke)] text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)] disabled:opacity-50 disabled:cursor-not-allowed"
        title="Générer une facture"
      >
        <Receipt className="h-4 w-4" />
      </button>
      <EditActionButton onClick={() => setIsOpen(true)} />
      <DeleteActionButton
        action={deleteAssignmentAction}
        id={assignment.id}
        itemName={`Affectation #${assignment.id.slice(-6)}`}
        confirmMessage="Êtes-vous sûr de vouloir supprimer cette affectation ? Cette action est irréversible."
      />
      {isOpen && (
        <AssignmentModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          assignment={assignment}
          employees={employees}
          households={households}
        />
      )}
    </div>
  );
}
