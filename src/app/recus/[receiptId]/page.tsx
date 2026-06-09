import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, formatCurrency, formatDate } from "@/lib/utils";
import { PrintDownloadButtons } from "@/components/PrintDownloadButtons";

export default async function ReceiptPrintPage({
  params,
}: {
  params: Promise<{ receiptId: string }>;
}) {
  const { receiptId } = await params;

  const receipt = await prisma.receipt.findUnique({
    where: { id: receiptId },
    include: {
      payment: {
        include: {
          invoice: {
            include: {
              enrollment: { include: { learner: true } },
              assignment: { include: { household: true } },
            },
          },
          paymentMode: true,
        },
      },
    },
  });

  if (!receipt) notFound();

  const invoice = receipt.payment.invoice;
  const recipient = invoice?.enrollment
    ? `${invoice.enrollment.learner.firstName} ${invoice.enrollment.learner.lastName}`
    : invoice?.assignment
      ? `${invoice.assignment.household.firstName} ${invoice.assignment.household.lastName}`
      : "Paiement direct";

  const amount = decimalToNumber(receipt.payment.amount);
  const paymentMode = receipt.payment.paymentMode?.label || "Non précisé";
  const paymentRef = receipt.payment.paymentNo;

  return (
    <main className="min-h-screen bg-[#d6d0c4] p-8 print:bg-white print:p-0 flex flex-col items-center">
      <PrintDownloadButtons filename={`Recu_KAGROM_${receipt.receiptNo}.pdf`} />

      <div className="mx-auto mt-10 print:mt-0 w-full max-w-[794px] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.18)] print:shadow-none">

        {/* ── BANDEAU EN-TÊTE ─────────────────────────────────────── */}
        <div className="bg-[#223026] px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white p-1.5">
              <Image src="/kagrom-mark.svg" alt="KAGROM" width={38} height={38} />
            </div>
            <div>
              <p className="text-white font-bold text-[13px] uppercase tracking-[0.22em]">KAGROM SARLU</p>
              <p className="text-white/50 text-[9px] uppercase tracking-[0.2em] mt-0.5">Gestion intégrée formation &amp; services</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-white/50 text-[9px] uppercase tracking-[0.35em]">Reçu de paiement</p>
            <p className="text-white font-bold text-[20px] mt-1 tracking-wider">{receipt.receiptNo}</p>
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

          {/* Montant en vedette */}
          <div className="border border-[#dfd6c0] p-6 flex items-center justify-between mb-8">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#c8872a] mb-2">Montant reçu</p>
              <p className="text-[32px] font-bold text-[#223026] leading-none">{formatCurrency(amount)}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#c8872a] mb-2">Date de paiement</p>
              <p className="text-[15px] font-semibold text-[#223026]">{formatDate(receipt.payment.paidAt)}</p>
            </div>
          </div>

          {/* Tableau des détails */}
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#395b2c]">
                <th className="text-left px-5 py-3 text-[9px] uppercase tracking-[0.28em] font-semibold text-white w-1/2">Désignation</th>
                <th className="text-left px-5 py-3 text-[9px] uppercase tracking-[0.28em] font-semibold text-white">Détail</th>
              </tr>
            </thead>
            <tbody className="text-[12px]">
              <tr className="border-b border-[#dfd6c0]">
                <td className="px-5 py-3 text-[#697564]">Client</td>
                <td className="px-5 py-3 font-semibold text-[#223026]">{recipient}</td>
              </tr>
              <tr className="border-b border-[#dfd6c0] bg-[#faf8f5]">
                <td className="px-5 py-3 text-[#697564]">Facture de référence</td>
                <td className="px-5 py-3 font-semibold text-[#223026]">{invoice?.invoiceNo || "Paiement direct"}</td>
              </tr>
              <tr className="border-b border-[#dfd6c0]">
                <td className="px-5 py-3 text-[#697564]">Mode de règlement</td>
                <td className="px-5 py-3 font-semibold text-[#223026]">{paymentMode}</td>
              </tr>
              <tr className="bg-[#faf8f5]">
                <td className="px-5 py-3 text-[#697564]">Référence paiement</td>
                <td className="px-5 py-3 font-semibold text-[#223026]">{paymentRef}</td>
              </tr>
            </tbody>
          </table>

          {/* Signature */}
          <div className="mt-12 pt-6 border-t border-[#dfd6c0] flex justify-between items-end">
            <div className="text-[11px] text-[#697564]">
              <p className="font-bold text-[#223026] text-[12px] mb-1">Certification</p>
              <p>Ce document certifie la réception du paiement mentionné ci-dessus.</p>
              <p className="mt-1">KAGROM SARLU, {formatDate(receipt.payment.paidAt)}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[9px] text-[#697564] uppercase tracking-[0.2em] mb-12">Signature &amp; Cachet</p>
              <div className="border-t-2 border-[#223026] w-44 ml-auto" />
              <p className="text-[10px] text-[#697564] mt-1.5">Le Caissier / Responsable</p>
            </div>
          </div>
        </div>

        {/* ── PIED DE PAGE ────────────────────────────────────────── */}
        <div className="bg-[#f5f0e4] border-t-2 border-[#c8872a] px-8 py-3 text-center">
          <p className="text-[10px] text-[#697564]">
            KAGROM SARLU — RCCM GN.TCC.2025.18254 — T6, Conakry, Guinée — Tél : +224 612 50 36 48
          </p>
        </div>
      </div>
    </main>
  );
}
