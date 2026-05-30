import { assignPermissionsToRoleAction, assignRoleToUserAction, createRoleAction, deleteRoleAction, updateRoleAction } from "@/app/actions";
import { Field, Panel, SubmitButton } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Trash2 } from "lucide-react";

export default async function RolesPage() {
  await requireRole(["Admin"]);

  const [roles, permissions, users] = await Promise.all([
    prisma.role.findMany({
      include: { permissions: true, users: true },
      orderBy: { name: "asc" },
    }),
    prisma.permission.findMany({
      orderBy: [{ resource: "asc" }, { action: "asc" }],
    }),
    prisma.user.findMany({
      include: { role: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const rolesList = roles.map((role) => ({
    id: role.id,
    name: role.name,
    description: role.description || "-",
    permissionCount: role.permissions.length,
    userCount: role.users.length,
  }));

  return (
    <div className="space-y-6">
      {/* Gestion des Rôles */}
      <Panel title="Gestion des Rôles" description="Créez et modifiez les rôles d'accès pour votre système.">
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Formulaire de création */}
            <div>
              <h3 className="mb-4 font-semibold">Créer un nouveau rôle</h3>
              <form action={createRoleAction} className="space-y-4">
                <Field label="Nom du rôle" name="name" required placeholder="Ex: Manager, Audit" />
                <Field label="Description" name="description" placeholder="Description optionnelle" />
                <SubmitButton label="Créer le rôle" />
              </form>
            </div>

            {/* Liste des rôles */}
            <div>
              <h3 className="mb-4 font-semibold">Rôles existants</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {rolesList.map((role) => (
                  <div
                    key={role.id}
                    className="flex items-center justify-between rounded-md border border-[color:var(--stroke)] bg-white p-3"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-sm">{role.name}</p>
                      <p className="text-xs text-[color:var(--foreground-muted)]">{role.description}</p>
                      <p className="text-xs text-[color:var(--foreground-muted)] mt-1">
                        {role.permissionCount} permission{role.permissionCount > 1 ? "s" : ""} • {role.userCount} utilisateur{role.userCount > 1 ? "s" : ""}
                      </p>
                    </div>
                    {role.name !== "Admin" && (
                      <form
                        action={async () => {
                          "use server";
                          await deleteRoleAction(role.id);
                        }}
                        className="ml-2"
                      >
                        <button
                          type="submit"
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Panel>

      {/* Affectation des Permissions aux Rôles */}
      <Panel title="Affectation des Permissions" description="Assignez les permissions à chaque rôle.">
        <div className="space-y-4">
          {rolesList.map((role) => {
            const roleData = roles.find((r) => r.id === role.id);
            if (!roleData) return null;

            const assignedPermissions = roleData.permissions.map((p) => p.id);

            return (
              <form key={role.id} action={assignPermissionsToRoleAction} className="rounded-md border border-[color:var(--stroke)] bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(246,240,225,0.55))] p-4">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold">{role.name}</h4>
                    <p className="text-xs text-[color:var(--foreground-muted)]">{role.description}</p>
                  </div>
                </div>

                <input type="hidden" name="roleId" value={role.id} />

                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {permissions.map((perm) => (
                    <label key={perm.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        name="permissionIds"
                        value={perm.id}
                        defaultChecked={assignedPermissions.includes(perm.id)}
                        className="h-4 w-4 rounded border-[color:var(--stroke)] text-[color:var(--brand-green)]"
                      />
                      <span className="text-sm">
                        <span className="font-medium">{perm.resource}</span>
                        {" "}
                        <span className="text-[color:var(--foreground-muted)]">({perm.action})</span>
                      </span>
                    </label>
                  ))}
                </div>

                <button
                  type="submit"
                  className="mt-4 px-4 py-2 rounded-md bg-[color:var(--brand-green)] text-white text-sm font-medium hover:bg-[color:var(--brand-green-strong)] transition"
                >
                  Mettre à jour les permissions
                </button>
              </form>
            );
          })}
        </div>
      </Panel>

      {/* Affectation des Rôles aux Utilisateurs */}
      <Panel title="Affectation des Rôles aux Utilisateurs" description="Assignez les rôles à chaque utilisateur.">
        <div className="space-y-4">
          {users.map((user) => (
            <form key={user.id} action={assignRoleToUserAction} className="flex items-center justify-between rounded-md border border-[color:var(--stroke)] bg-white p-4">
              <div className="flex-1">
                <p className="font-semibold text-sm">{user.name}</p>
                <p className="text-xs text-[color:var(--foreground-muted)]">{user.email}</p>
              </div>

              <div className="flex items-center gap-4 ml-4">
                <div className="text-sm">
                  <span className="text-[color:var(--foreground-muted)]">Rôle actuel:</span>
                  <span className="ml-2 font-medium">{user.role?.name || "-"}</span>
                </div>

                <input type="hidden" name="userId" value={user.id} />

                <select
                  name="roleId"
                  defaultValue={user.roleId || ""}
                  className="rounded-md border border-[color:var(--stroke)] bg-white px-3 py-2 text-sm outline-none focus:border-[color:var(--brand-green)] focus:ring-1 focus:ring-[color:var(--brand-green)]"
                >
                  <option value="">-- Sélectionner un rôle --</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[color:var(--brand-green)] text-white text-sm font-medium hover:bg-[color:var(--brand-green-strong)] transition"
                >
                  Assigner
                </button>
              </div>
            </form>
          ))}
        </div>
      </Panel>
    </div>
  );
}
