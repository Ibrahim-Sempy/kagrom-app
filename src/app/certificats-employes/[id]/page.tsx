import { redirect } from "next/navigation";

export default async function EmployeeCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/certificats/employe/${id}`);
}
