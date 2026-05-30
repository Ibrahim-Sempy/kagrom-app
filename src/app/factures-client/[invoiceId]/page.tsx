import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, formatCurrency, formatDate } from "@/lib/utils";
import { PrintDownloadButtons } from "@/components/PrintDownloadButtons";

export default async function ClientInvoicePrintPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      payments: true,
      assignment: {
        include: {
          household: true,
        }
      },
    },
  });

  if (!invoice || !invoice.assignment) {
    notFound();
  }

  // Transformer les données pour éliminer les Decimal et les relations complexes
  const amount = decimalToNumber(invoice.ammount);
  const paid = invoice.payments.reduce((sum, p) => sum + decimalToNumber(p.amount), 0);
  const due = amount - paid;

  const clientName = `${invoice.assignment.household.firstName} ${invoice.assignment.household.lastName}`;

  // Créer un objet sérialisable sans Decimal ni relations complexes
  const invoiceData = {
    invoiceNo: invoice.invoiceNo,
    status: invoice.status,
    createdAt: invoice.createdAt.toISOString(),
    dueDate: invoice.dueDate.toISOString(),
    description: invoice.description || "",
  };

  // Déstructurer immédiatement pour ne pas garder de référence à invoice
  const {
    invoiceNo,
    status,
    createdAt,
    dueDate,
    description,
  } = invoiceData;

  return (
    <main className="min-h-screen bg-[#f1ead8] p-6 print:bg-white print:p-0 flex flex-col items-center">
      <PrintDownloadButtons filename={`Facture_Client_KAGROM_${invoiceNo}.pdf`} />
      <div className="mt-8 mx-auto w-full max-w-3xl rounded-[36px] border border-[color:var(--stroke)] bg-white p-8 shadow-[0_24px_80px_rgba(34,48,38,0.12)] print:shadow-none print:border-none print:rounded-none print:mt-0">

        {/* Header */}
        <div className="flex justify-between items-start">
          <Brand compact />
          <div className="text-right">
            <h1 className="mt-2 font-display text-4xl font-bold">{invoiceNo}</h1>
            <p className="text-sm font-semibold opacity-90 uppercase">{status}</p>
            <p className="mt-1 text-xs">Émise le {formatDate(new Date(createdAt))}</p>
          </div>
        </div>

        {/* Client & Info */}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-[24px] bg-[color:var(--surface-2)] p-5">
            <p className="text-sm text-[color:var(--foreground-muted)]">Facturé à</p>
            <p className="mt-2 text-xl font-semibold">{clientName}</p>
            <p className="text-sm mt-1 text-[color:var(--foreground-muted)]">
              Client Prestation
            </p>
          </div>

          <div className="rounded-[24px] bg-[color:var(--surface-2)] p-5">
            <p className="text-sm text-[color:var(--foreground-muted)]">Date d'échéance</p>
            <p className="mt-2 text-xl font-semibold">{formatDate(new Date(dueDate))}</p>
          </div>
        </div>

        {/* Status */}
        <div className="mt-8">
          <div className="rounded-[24px] bg-[color:var(--surface-2)] p-5">
            <p className="text-sm text-[color:var(--foreground-muted)]">Statut</p>
            <p className="mt-2 text-lg font-semibold">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                status === 'PAID' ? 'bg-green-100 text-green-700' :
                status === 'ISSUED' ? 'bg-blue-100 text-blue-700' :
                status === 'PARTIALLY_PAID' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {status}
              </span>
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4 rounded-[24px] bg-[color:var(--surface-2)] p-5">
          <p className="text-sm text-[color:var(--foreground-muted)]">Description</p>
          <p className="mt-2 text-lg font-medium">{description}</p>
        </div>

        {/* Summary */}
        <div className="mt-8 border-t border-[color:var(--stroke)] pt-8">
          <div className="flex justify-between py-2 text-lg">
            <span className="text-[color:var(--foreground-muted)]">Montant Total</span>
            <span className="font-semibold">{formatCurrency(amount)}</span>
          </div>
          <div className="flex justify-between py-2 text-lg">
            <span className="text-[color:var(--foreground-muted)]">Montant Payé</span>
            <span className="font-semibold text-green-700">{formatCurrency(paid)}</span>
          </div>
          <div className="flex justify-between py-4 mt-2 text-2xl border-t border-[color:var(--stroke)]">
            <span className="font-bold text-[#112240]">Reste à Payer</span>
            <span className="font-bold text-[#a41034]">{formatCurrency(due)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-[color:var(--foreground-muted)]">
          <p>Merci de votre confiance. Pour tout règlement, veuillez préciser le numéro de facture.</p>
          <p className="mt-1">KAGROM SARLU</p>
        </div>

      </div>
    </main>
  );
}
