import Link from "next/link";
import { createInvoiceAction, recordPaymentAction } from "@/app/actions";
import { DataTable, Field, PageHeader, Panel, SelectField, SubmitButton, TextArea } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, formatCurrency, formatDate } from "@/lib/utils";
import { Role, Prisma } from "@prisma/client";
import { InvoicesToolbar } from "./InvoicesToolbar";

export const revalidate = 0;

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

function readSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parsePositiveInt(value: string, fallback: number) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function resolvePageSize(value: string, fallback: number) {
  const parsed = parsePositiveInt(value, fallback);
  return PAGE_SIZE_OPTIONS.includes(parsed as (typeof PAGE_SIZE_OPTIONS)[number]) ? parsed : fallback;
}

type FinancesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function FinancesPage({ searchParams }: FinancesPageProps) {
  await requirePermission("invoices", "read");

  const params = await searchParams;
  const statusFilter = readSearchParam(params.status);
  const typeFilter = readSearchParam(params.type);
  const requestedPage = parsePositiveInt(readSearchParam(params.page), 1);
  const pageSize = resolvePageSize(readSearchParam(params.pageSize), 10);

  const where: Prisma.InvoiceWhereInput = {};
  if (statusFilter) where.status = statusFilter as any;
  if (typeFilter) where.type = typeFilter as any;

  const [total, enrollments, assignments, paymentModes] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.enrollment.findMany({
      orderBy: { createdAt: "desc" },
      include: { learner: true },
    }),
    prisma.assignment.findMany({
      orderBy: { createdAt: "desc" },
      include: { employee: true, household: true },
    }),
    prisma.paymentModeOption.findMany({ orderBy: { label: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const invoices = await prisma.invoice.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { createdAt: "desc" },
    include: {
      payments: true,
      enrollment: { include: { learner: true } },
      assignment: { include: { household: true, employee: true } },
    },
  });

  const invoiceOptions = invoices.map((inv) => ({
    value: inv.id,
    label: `${inv.invoiceNo} - ${formatCurrency(decimalToNumber(inv.ammount))}`,
  }));

  const enrollmentOptions = enrollments.map((e) => ({
    value: e.id,
    label: `${e.learner.firstName} ${e.learner.lastName} - ${e.learner.registrationNo}`,
  }));

  const assignmentOptions = assignments.map((a) => ({
    value: a.id,
    label: `${a.employee.firstName} ${a.employee.lastName} → ${a.household.firstName} ${a.household.lastName}`,
  }));

  const paymentModeOptions = paymentModes.map((m) => ({ value: m.id, label: m.label }));

  function getStatusBadge(status: string) {
    const map: Record<string, string> = {
      DRAFT: "bg-[color:var(--surface-2)] text-[color:var(--foreground-muted)]",
      ISSUED: "bg-[rgba(59,130,246,0.1)] text-[#1d4ed8]",
      PARTIALLY_PAID: "bg-[rgba(200,135,42,0.12)] text-[color:var(--brand-gold)]",
      PAID: "bg-[rgba(56,91,42,0.1)] text-[color:var(--brand-green)]",
      CANCELLED: "bg-[rgba(220,38,38,0.1)] text-[#b91c1c]",
    };
    const labels: Record<string, string> = {
      DRAFT: "Brouillon",
      ISSUED: "Emise",
      PARTIALLY_PAID: "Part. payee",
      PAID: "Payee",
      CANCELLED: "Annulee",
    };
    return { cls: map[status] ?? "", label: labels[status] ?? status };
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Facturation"
        title="Factures et paiements"
        description="Emettez des factures, enregistrez les reglements et consultez l'historique des transactions."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Nouvelle facture" description="Facturation client (foyer) ou apprenant.">
          <form action={createInvoiceAction} className="grid gap-4 md:grid-cols-2">
            <SelectField
              label="Type"
              name="type"
              required
              options={[
                { value: "client", label: "Client (Foyer)" },
                { value: "learner", label: "Apprenant" },
              ]}
            />
            <SelectField
              label="Inscription (apprenant)"
              name="enrollmentId"
              options={enrollmentOptions}
            />
            <SelectField
              label="Affectation (foyer)"
              name="assignmentId"
              options={assignmentOptions}
            />
            <Field label="Montant (GNF)" name="amount" type="number" required />
            <Field label="Echeance" name="dueDate" type="date" required />
            <div className="md:col-span-2">
              <TextArea label="Description" name="description" />
            </div>
            <div className="md:col-span-2">
              <SubmitButton label="Emettre la facture" />
            </div>
          </form>
        </Panel>

        <Panel title="Enregistrer un paiement" description="Chaque paiement genere automatiquement un recu.">
          <form action={recordPaymentAction} className="grid gap-4 md:grid-cols-2">
            <SelectField
              label="Facture"
              name="invoiceId"
              required
              options={invoiceOptions}
            />
            <Field label="Montant paye" name="amount" type="number" required />
            <Field label="Date de paiement" name="paidAt" type="date" required />
            <SelectField
              label="Mode de paiement"
              name="paymentModeId"
              options={paymentModeOptions}
            />
            <div className="md:col-span-2">
              <TextArea label="Commentaire" name="comment" />
            </div>
            <div className="md:col-span-2">
              <SubmitButton label="Valider le paiement" />
            </div>
          </form>
        </Panel>
      </div>

      <Panel title="Factures emises" description="Suivi de l'etat des factures et des encaissements.">
        <InvoicesToolbar
          filters={{ status: statusFilter, type: typeFilter }}
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={total}
          currentCount={invoices.length}
        />
        <div className="mt-6">
          {invoices.length ? (
            <DataTable
              headers={["Facture", "Beneficiaire", "Type", "Montant", "Encaisse", "Statut", "Facture"]}
              rows={invoices.map((invoice) => {
                const paid = invoice.payments.reduce((s, p) => s + decimalToNumber(p.amount), 0);
                const recipient = invoice.enrollment
                  ? `${invoice.enrollment.learner.firstName} ${invoice.enrollment.learner.lastName}`
                  : invoice.assignment
                    ? `${invoice.assignment.household.firstName} ${invoice.assignment.household.lastName}`
                    : "-";
                const { cls, label: statusLabel } = getStatusBadge(invoice.status);
                return [
                  <div key="inv">
                    <p className="font-semibold">{invoice.invoiceNo}</p>
                    <p className="text-xs text-[color:var(--foreground-muted)]">{formatDate(invoice.createdAt)}</p>
                  </div>,
                  recipient,
                  invoice.type === "learner" ? "Apprenant" : "Client",
                  formatCurrency(decimalToNumber(invoice.ammount)),
                  formatCurrency(paid),
                  <span key="status" className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>
                    {statusLabel}
                  </span>,
                  <Link
                    key="print"
                    href={invoice.type === "learner" ? `/factures/apprenant/${invoice.id}` : `/factures/client/${invoice.id}`}
                    className="rounded-md border border-[color:var(--stroke)] px-3 py-2 text-xs font-semibold"
                  >
                    Imprimer
                  </Link>,
                ];
              })}
            />
          ) : (
            <div className="rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
              Aucune facture ne correspond aux filtres.
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
