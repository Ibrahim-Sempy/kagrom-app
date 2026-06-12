import { redirect } from "next/navigation";

export default async function EmployeeRelievePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/releves/employe/${id}`);
}
