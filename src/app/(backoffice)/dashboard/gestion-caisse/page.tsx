import { createCashEntryAction } from "@/app/actions";
import { DataTable, Field, PageHeader, Panel, SelectField, StatCard, SubmitButton, TextArea } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, formatCurrency, formatDate } from "@/lib/utils";
import { CashType, Prisma, Role } from "@prisma/client";
import { CaisseToolbar } from "./CaisseToolbar";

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

type CashPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CashPage({ searchParams }: CashPageProps) {
  await requireRole([Role.ADMIN, Role.MANAGER, Role.ACCOUNTANT]);

  const params = await searchParams;
  const typeFilter = readSearchParam(params.type);
  const dateFilter = readSearchParam(params.date);
  const requestedPage = parsePositiveInt(readSearchParam(params.page), 1);
  const pageSize = resolvePageSize(readSearchParam(params.pageSize), 10);

  const where: Prisma.CashEntryWhereInput = {};
  if (typeFilter) where.type = typeFilter as CashType;
  if (dateFilter) {
    const start = new Date(`${dateFilter}T00:00:00.000Z`);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    where.date = { gte: start, lt: end };
  }

  const allEntries = await prisma.cashEntry.findMany({ select: { type: true, amount: true } });
  const totals = allEntries.reduce(
    (acc, item) => {
      const amount = decimalToNumber(item.amount);
      if (item.type === "INCOME") acc.income += amount;
      else acc.expense += amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );

  const total = await prisma.cashEntry.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const entries = await prisma.cashEntry.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { date: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Finance"
        title="Gestion de caisse"
        description="Suivi des recettes et depenses, avec filtres et solde global en temps reel."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Recettes" value={formatCurrency(totals.income)} tone="green" />
        <StatCard label="Total Depenses" value={formatCurrency(totals.expense)} tone="gold" />
        <StatCard label="Solde Actuel" value={formatCurrency(totals.income - totals.expense)} tone="green" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Panel title="Nouvelle operation" description="Saisie manuelle d'une recette ou d'une depense.">
          <form action={createCashEntryAction} className="grid gap-4">
            <Field label="Date" name="date" type="date" required />
            <Field label="Libelle" name="label" required />
            <SelectField
              label="Type"
              name="type"
              required
              options={[
                { value: "INCOME", label: "Recette" },
                { value: "EXPENSE", label: "Depense" },
              ]}
            />
            <Field label="Montant (GNF)" name="amount" type="number" required />
            <TextArea label="Justification" name="justification" />
            <SubmitButton label="Enregistrer" />
          </form>
        </Panel>

        <Panel title="Operations de caisse" description="Historique filtre des mouvements financiers.">
          <CaisseToolbar
            filters={{ type: typeFilter, date: dateFilter }}
            page={page}
            pageSize={pageSize}
            totalPages={totalPages}
            totalItems={total}
            currentCount={entries.length}
          />
          <div className="mt-6">
            {entries.length ? (
              <DataTable
                headers={["Date", "Libelle", "Type", "Montant", "Justification"]}
                rows={entries.map((entry) => [
                  formatDate(entry.date),
                  entry.label,
                  <span
                    key={`${entry.id}-type`}
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      entry.type === "INCOME"
                        ? "bg-[rgba(56,91,42,0.1)] text-[color:var(--brand-green)]"
                        : "bg-[rgba(220,38,38,0.1)] text-[#b91c1c]"
                    }`}
                  >
                    {entry.type === "INCOME" ? "Recette" : "Depense"}
                  </span>,
                  <span
                    key={`${entry.id}-amount`}
                    className={`font-semibold ${
                      entry.type === "INCOME" ? "text-[color:var(--brand-green)]" : "text-[#b91c1c]"
                    }`}
                  >
                    {entry.type === "EXPENSE" ? "- " : "+ "}
                    {formatCurrency(decimalToNumber(entry.amount))}
                  </span>,
                  entry.justification || "-",
                ])}
              />
            ) : (
              <div className="rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
                Aucune operation ne correspond aux filtres.
              </div>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
