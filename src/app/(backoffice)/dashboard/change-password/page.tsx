import { redirect } from "next/navigation";
import { getCurrentUser, requireSession, verifyPassword, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Field, Panel, SubmitButton } from "@/components/ui";

async function changePasswordAction(formData: FormData) {
  "use server";

  const session = await requireSession();
  const currentPassword = (formData.get("currentPassword")?.toString() ?? "").trim();
  const newPassword = (formData.get("newPassword")?.toString() ?? "").trim();
  const confirmPassword = (formData.get("confirmPassword")?.toString() ?? "").trim();

  if (!currentPassword || !newPassword || !confirmPassword) {
    throw new Error("Tous les champs sont requis");
  }

  if (newPassword !== confirmPassword) {
    throw new Error("Les mots de passe ne correspondent pas");
  }

  if (newPassword.length < 8) {
    throw new Error("Le mot de passe doit contenir au moins 8 caractères");
  }

  // Get user and verify current password
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) {
    throw new Error("Utilisateur non trouvé");
  }

  const isValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new Error("Le mot de passe actuel est incorrect");
  }

  // Update password and clear mustChangePass flag
  const newPasswordHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: session.userId },
    data: {
      passwordHash: newPasswordHash,
      mustChangePass: false,
    },
  });

  redirect("/dashboard");
}

export default async function ChangePasswordPage() {
  const session = await requireSession();

  return (
    <div className="min-h-screen bg-[#eef3fb] flex items-center justify-center px-4 py-8">
      <Panel
        title="Changement de Mot de Passe Requis"
        description="Vous devez changer votre mot de passe avant de pouvoir accéder au tableau de bord."
        className="w-full max-w-md"
      >
        <form action={changePasswordAction} className="space-y-6">
          <div>
            <p className="text-sm text-[color:var(--foreground-muted)] mb-4">
              Bienvenue, <span className="font-semibold">{session.name}</span>!
            </p>
            <p className="text-sm text-[color:var(--foreground-muted)]">
              Pour des raisons de sécurité, veuillez changer votre mot de passe initial.
            </p>
          </div>

          <Field
            label="Mot de passe actuel"
            name="currentPassword"
            type="password"
            required
            placeholder="Entrez votre mot de passe actuel"
          />

          <Field
            label="Nouveau mot de passe"
            name="newPassword"
            type="password"
            required
            placeholder="Au moins 8 caractères"
          />

          <Field
            label="Confirmez le mot de passe"
            name="confirmPassword"
            type="password"
            required
            placeholder="Confirmez le nouveau mot de passe"
          />

          <SubmitButton label="Changer le mot de passe" />
        </form>
      </Panel>
    </div>
  );
}
