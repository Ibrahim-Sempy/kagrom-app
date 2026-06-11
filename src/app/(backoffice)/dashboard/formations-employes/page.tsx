import { redirect } from "next/navigation";

export default function FormationsEmployesPage() {
  redirect("/dashboard/formations?tab=employes");
}
