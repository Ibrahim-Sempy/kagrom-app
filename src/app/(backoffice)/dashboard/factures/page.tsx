import { Prisma } from "@prisma/client";
import { PageHeader, Panel } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import { Printer } from "lucide-react";
import { FacturesFilters } from "./FacturesFilters";
import { InvoiceDeleteButton } from "./InvoiceDeleteButton";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const metadata = {
  title: "Factures",
};

function readSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parsePage(value: string, fallback: number) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

export default async function FacturesPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("invoices", "read");

  const params = await searchParams;
  const status = readSearchParam(params.status);
  const type = readSearchParam(params.type);
  const requestedPage = parsePage(readSearchParam(params.page), 1);
  const requestedPageSize = parsePage(readSearchParam(params.pageSize), 10);
  const pageSize = PAGE_SIZE_OPTIONS.includes(requestedPageSize as (typeof PAGE_SIZE_OPTIONS)[number]) ? requestedPageSize : 10;

  const where: Prisma.InvoiceWhereInput = {};
  if (status) where.status = status as any;
  if (type) where.type = type as any;

  const [total, invoices] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.invoice.findMany({
      where,
      include: {
        enrollment: { include: { learner: true } },
        assignment: { include: { household: true } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (requestedPage - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: "bg-gray-100 text-gray-700",
      ISSUED: "bg-blue-100 text-blue-700",
      PARTIALLY_PAID: "bg-yellow-100 text-yellow-700",
      PAID: "bg-green-100 text-green-700",
      CANCELLED: "bg-red-100 text-red-700",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  const buildQueryParams = (newParams: Record<string, string>) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (type) params.set("type", type);
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    return params.toString();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Facturation"
        title="Factures"
        description="Consultez et gérez toutes les factures émises."
      />

      <Panel title="Filtres" description="Filtrer les factures par statut et type">
        <FacturesFilters />
      </Panel>

      <Panel title="Factures" description={`Total: ${total} factures`}>
        {invoices.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-[color:var(--stroke)]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Facture</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Bénéficiaire</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Montant</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Payé</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Reste</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Statut</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => {
                    const amount = decimalToNumber(invoice.ammount);
                    const paid = invoice.payments.reduce((s, p) => s + decimalToNumber(p.amount), 0);
                    const remaining = Math.max(0, amount - paid);
                    const clientName = invoice.enrollment
                      ? `${invoice.enrollment.learner.firstName} ${invoice.enrollment.learner.lastName}`
                      : invoice.assignment
                        ? `${invoice.assignment.household.firstName} ${invoice.assignment.household.lastName}`
                        : "N/A";

                    return (
                      <tr key={invoice.id} className="border-b border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]">
                        <td className="px-4 py-3 text-sm font-mono font-semibold">{invoice.invoiceNo}</td>
                        <td className="px-4 py-3 text-sm">{clientName}</td>
                        <td className="px-4 py-3 text-sm font-medium">{formatCurrency(amount)}</td>
                        <td className="px-4 py-3 text-sm text-green-600 font-medium">{formatCurrency(paid)}</td>
                        <td className="px-4 py-3 text-sm font-medium">{formatCurrency(remaining)}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(invoice.status)}`}>
                            {invoice.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-[color:var(--foreground-muted)]">
                          {formatDate(invoice.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-sm flex gap-2">
                          <Link
                            href={invoice.type === "learner" ? `/factures/apprenant/${invoice.id}` : `/factures/client/${invoice.id}`}
                            target="_blank"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-[color:var(--stroke)] text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)]"
                            title="Imprimer"
                          >
                            <Printer className="h-4 w-4" />
                          </Link>
                          <InvoiceDeleteButton
                            invoiceId={invoice.id}
                            invoiceNo={invoice.invoiceNo}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-[color:var(--foreground-muted)]">
                Page {page} sur {totalPages}
              </p>
              <div className="flex gap-2">
                <Link
                  href={`?${buildQueryParams({ page: String(Math.max(1, page - 1)) })}`}
                  className={`px-4 py-2 rounded-md border border-[color:var(--stroke)] text-sm font-medium transition ${
                    page <= 1
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-[color:var(--surface-2)]"
                  }`}
                  style={{ pointerEvents: page <= 1 ? "none" : "auto" }}
                >
                  Précédent
                </Link>
                <Link
                  href={`?${buildQueryParams({ page: String(Math.min(totalPages, page + 1)) })}`}
                  className={`px-4 py-2 rounded-md border border-[color:var(--stroke)] text-sm font-medium transition ${
                    page >= totalPages
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-[color:var(--surface-2)]"
                  }`}
                  style={{ pointerEvents: page >= totalPages ? "none" : "auto" }}
                >
                  Suivant
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="py-12 text-center text-[color:var(--foreground-muted)]">
            <p>Aucune facture ne correspond aux filtres sélectionnés.</p>
          </div>
        )}
      </Panel>
    </div>
  );
}
