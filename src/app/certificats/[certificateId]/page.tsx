import { redirect } from "next/navigation";

export default async function CertificatePrintPage({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}) {
  const { certificateId } = await params;
  redirect(`/certificats/apprenant/${certificateId}`);
}
