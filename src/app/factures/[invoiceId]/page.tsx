import { redirect } from "next/navigation";

export default async function InvoicePrintPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  redirect(`/factures/apprenant/${invoiceId}`);
}
