import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, formatCurrency, formatDate } from "@/lib/utils";
import { PrintDownloadButtons } from "@/components/PrintDownloadButtons";

export default async function InvoicePrintPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      payments: true,
      enrollment: {
        include: {
          learner: true,
          enrollmentModules: { include: { trainingModule: true } },
        },
      },
      assignment: {
        include: { household: true },
      },
    },
  });

  if (!invoice) notFound();

  const amount = decimalToNumber(invoice.ammount);
  const paid = invoice.payments.reduce((sum, p) => sum + decimalToNumber(p.amount), 0);
  const due = amount - paid;

  let clientName = "N/A";
  let clientRef = "";
  let clientType = "";
  let isEnrollment = false;

  if (invoice.enrollment) {
    clientName = `${invoice.enrollment.learner.firstName} ${invoice.enrollment.learner.lastName}`;
    clientRef = invoice.enrollment.learner.registrationNo;
    clientType = "Apprenant en formation";
    isEnrollment = true;
  } else if (invoice.assignment) {
    clientName = `${invoice.assignment.household.firstName} ${invoice.assignment.household.lastName}`;
    clientType = "Client prestation de service";
  }

  const { invoiceNo, status, createdAt, dueDate, description } = {
    invoiceNo: invoice.invoiceNo,
    status: invoice.status,
    createdAt: invoice.createdAt.toISOString(),
    dueDate: invoice.dueDate.toISOString(),
    description: invoice.description || "Frais de formation / prestation de service",
  };

  const statusLabel: Record<string, string> = {
    DRAFT: "Brouillon",
    ISSUED: "Émise",
    PARTIALLY_PAID: "Partiellement réglée",
    PAID: "Soldée",
    CANCELLED: "Annulée",
  };

  return (
    <main className="min-h-screen bg-[#d6d0c4] p-8 print:bg-white print:p-0 flex flex-col items-center">
      <PrintDownloadButtons filename={`Facture_KAGROM_${invoiceNo}.pdf`} />

      <div className="mx-auto mt-10 print:mt-0 w-full max-w-[794px] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.18)] print:shadow-none">

        {/* ── BANDEAU EN-TÊTE ─────────────────────────────────────── */}
        <div className="bg-[#0b3f27] px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white p-1.5">
              <Image src="/logo.png" alt="KAGROM" width={38} height={38} />
            </div>
            <div>
              <p className="text-white font-bold text-[13px] uppercase tracking-[0.22em]">KAGROM SARLU</p>
              <p className="text-white/50 text-[9px] uppercase tracking-[0.2em] mt-0.5">Gestion intégrée formation &amp; services</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-white/50 text-[9px] uppercase tracking-[0.35em]">Facture</p>
            <p className="text-white font-bold text-[20px] mt-1 tracking-wider">{invoiceNo}</p>
          </div>
        </div>

        {/* ── BARRE D'INFO ENTREPRISE ──────────────────────────────── */}
        <div className="bg-[#4f7f3d] px-8 py-2 flex items-center gap-5 text-[10px] text-white/80">
          <span>RCCM : GN.TCC.2025.18254</span>
          <span className="text-white/30">│</span>
          <span>T6, Conakry, Guinée</span>
          <span className="text-white/30">│</span>
          <span>Tél : +224 612 50 36 48</span>
        </div>

        {/* ── CORPS ───────────────────────────────────────────────── */}
        <div className="px-8 py-8">

          {/* Client + Détails facture */}
          <div className="grid grid-cols-2 border border-[#dfd6c0]">
            <div className="p-5 border-r border-[#dfd6c0]">
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#c8872a] mb-3">Facturé à</p>
              <p className="font-bold text-[15px] text-[#223026] leading-snug">{clientName}</p>
              <p className="text-[11px] text-[#697564] mt-1">{clientType}</p>
              {isEnrollment && clientRef && (
                <p className="text-[11px] text-[#697564] mt-0.5">Matricule : <span className="font-semibold text-[#223026]">{clientRef}</span></p>
              )}
            </div>
            <div className="p-5">
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#c8872a] mb-3">Informations facture</p>
              <table className="text-[12px] w-full">
                <tbody>
                  <tr>
                    <td className="text-[#697564] pb-2 pr-4 w-32 align-top">Date d'émission</td>
                    <td className="font-semibold text-[#223026] pb-2">{formatDate(new Date(createdAt))}</td>
                  </tr>
                  <tr>
                    <td className="text-[#697564] pb-2 pr-4 align-top">Date d'échéance</td>
                    <td className="font-semibold text-[#223026] pb-2">{formatDate(new Date(dueDate))}</td>
                  </tr>
                  <tr>
                    <td className="text-[#697564] pr-4 align-top">Statut</td>
                    <td className="font-semibold text-[#223026]">{statusLabel[status] ?? status}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Tableau des prestations */}
          <table className="w-full mt-7 border-collapse">
            <thead>
              <tr className="bg-[#395b2c]">
                <th className="text-left px-5 py-3 text-[9px] uppercase tracking-[0.28em] font-semibold text-white">Désignation</th>
                <th className="text-right px-5 py-3 text-[9px] uppercase tracking-[0.28em] font-semibold text-white w-40">Montant</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#dfd6c0]">
                <td className="px-5 py-5 text-[13px] text-[#223026]">{description}</td>
                <td className="px-5 py-5 text-right text-[13px] font-semibold text-[#223026]">{formatCurrency(amount)}</td>
              </tr>
            </tbody>
          </table>

          {/* Récapitulatif */}
          <div className="flex justify-end mt-0">
            <div className="w-72">
              <div className="flex justify-between px-5 py-2.5 border-b border-x border-[#dfd6c0] text-[12px]">
                <span className="text-[#697564]">Total HT</span>
                <span className="font-semibold text-[#223026]">{formatCurrency(amount)}</span>
              </div>
              <div className="flex justify-between px-5 py-2.5 border-b border-x border-[#dfd6c0] text-[12px]">
                <span className="text-[#697564]">Montant réglé</span>
                <span className="font-semibold text-[#4f7f3d]">{formatCurrency(paid)}</span>
              </div>
              <div className="flex justify-between px-5 py-3.5 bg-[#0b3f27] text-white">
                <span className="font-bold text-[10px] uppercase tracking-[0.2em]">Reste à payer</span>
                <span className="font-bold text-[16px]">{formatCurrency(due)}</span>
              </div>
            </div>
          </div>

          {/* Instructions + Signature */}
          <div className="mt-12 pt-6 border-t border-[#dfd6c0] flex justify-between items-end gap-10">
            <div className="text-[11px] text-[#697564] max-w-xs">
              <p className="font-bold text-[#223026] text-[12px] mb-2">Instructions de règlement</p>
              <p>Règlement accepté par virement bancaire, chèque ou espèces.</p>
              <p className="mt-1">Veuillez impérativement mentionner la référence <span className="font-semibold text-[#223026]">{invoiceNo}</span> lors de tout paiement.</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[9px] text-[#697564] uppercase tracking-[0.2em] mb-12">Signature &amp; Cachet</p>
              <div className="border-t-2 border-[#223026] w-44 ml-auto" />
              <p className="text-[10px] text-[#697564] mt-1.5">Pour KAGROM SARLU</p>
            </div>
          </div>
        </div>

        {/* ── PIED DE PAGE ────────────────────────────────────────── */}
        <div className="bg-[#f5f0e4] border-t-2 border-[#c8872a] px-8 py-3 text-center bottom-0">
          <p className="text-[10px] text-[#697564]">
            KAGROM SARLU — RCCM GN.TCC.2025.18254 — T6, Conakry, Guinée — Tél : +224 612 50 36 48
          </p>
        </div>
      </div>
    </main>
  );
}
