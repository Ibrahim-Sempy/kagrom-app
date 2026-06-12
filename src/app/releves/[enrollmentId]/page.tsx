import { redirect } from "next/navigation";

export default async function RelevePrintPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const { enrollmentId } = await params;
  redirect(`/releves/apprenant/${enrollmentId}`);
}
