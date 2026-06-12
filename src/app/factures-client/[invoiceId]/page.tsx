import { redirect } from "next/navigation";

export default async function ClientInvoicePrintPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  redirect(`/factures/client/${invoiceId}`);
}
