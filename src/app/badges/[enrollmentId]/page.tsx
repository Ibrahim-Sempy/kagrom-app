import { redirect } from "next/navigation";

export default async function BadgePrintPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const { enrollmentId } = await params;
  redirect(`/badges/apprenant/${enrollmentId}`);
}
