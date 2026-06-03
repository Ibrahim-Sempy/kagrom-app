"use client";

import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { updateRolePermissionsAction } from "@/app/actions";

type Permission = {
  id: string;
  resource: string;
  action: string;
  description: string | null;
};

type RoleWithPermissions = {
  id: string;
  name: string;
  description: string | null;
  permissions: Array<{ permission: Permission }>;
  users?: any[];
};

type PermissionGroup = {
  name: string;
  permissions: Permission[];
};

const PERMISSION_GROUPS: Record<string, string[]> = {
  "Apprenants": ["learners", "enrollments", "notes", "certificates"],
  "Services": ["employees", "households", "assignments", "client_invoices"],
  "Finances": ["invoices", "payments", "receipts", "cash_entries"],
  "Paramètres": [
    "training_sessions", "training_modules", "training_locations",
    "operator_types", "services_ref", "payment_modes",
    "duration_options", "availabilities",
  ],
  "Sécurité": ["users", "roles"],
};

export function RolePermissionsManager({
  roles,
  allPermissions,
}: {
  roles: RoleWithPermissions[];
  allPermissions: Permission[];
}) {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(roles[0]?.id || "");
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  // Initialize permissions when component mounts or when selectedRoleId changes
  useEffect(() => {
    if (selectedRole) {
      const permIds = new Set(
        selectedRole.permissions.map((rp) => rp.permission.id)
      );
      setSelectedPermissions(permIds);
    }
  }, [selectedRoleId, selectedRole]);

  const handleRoleChange = useCallback(
    (roleId: string) => {
      setSelectedRoleId(roleId);
    },
    []
  );

  const togglePermission = (permissionId: string) => {
    setSelectedPermissions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(permissionId)) {
        newSet.delete(permissionId);
      } else {
        newSet.add(permissionId);
      }
      return newSet;
    });
  };

  const handleSave = async () => {
    if (!selectedRole) return;

    try {
      setIsSaving(true);
      const permissionIds = Array.from(selectedPermissions);
      const result = await updateRolePermissionsAction(selectedRole.id, permissionIds);

      if (result?.success) {
        toast.success(`✅ Permissions du rôle ${selectedRole.name} mises à jour avec succès`);
        // Reload page to get fresh data
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (error) {
      toast.error("❌ Erreur lors de la mise à jour des permissions");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  // Group permissions by domain
  const groupedPermissions: PermissionGroup[] = Object.entries(
    PERMISSION_GROUPS
  ).map(([groupName, resourceList]) => ({
    name: groupName,
    permissions: allPermissions.filter((p) =>
      resourceList.includes(p.resource)
    ),
  }));

  if (!selectedRole) {
    return <div className="text-center py-8">Aucun rôle disponible</div>;
  }

  return (
    <div className="space-y-6">
      {/* Sélecteur de rôle */}
      <div className="rounded-lg border border-[color:var(--stroke)] bg-white p-6">
        <label className="block text-sm font-semibold text-[color:var(--foreground)] mb-3">
          Sélectionnez un rôle
        </label>
        <select
          value={selectedRoleId}
          onChange={(e) => handleRoleChange(e.target.value)}
          className="w-full rounded-md border border-[color:var(--stroke)] bg-white px-4 py-3 text-[color:var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[color:var(--brand-green)]"
        >
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
        {selectedRole.description && (
          <p className="mt-2 text-sm text-[color:var(--foreground-muted)]">
            {selectedRole.description}
          </p>
        )}
      </div>

      {/* Permissions groupées */}
      <div className="space-y-4">
        {groupedPermissions.map((group) => (
          <div
            key={group.name}
            className="rounded-lg border border-[color:var(--stroke)] bg-white p-6"
          >
            <h3 className="mb-4 font-semibold text-[color:var(--foreground)]">
              {group.name}
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {group.permissions.map((perm) => (
                <label
                  key={perm.id}
                  className="flex items-start gap-3 cursor-pointer group hover:bg-[color:var(--surface-2)] p-3 rounded-md transition"
                >
                  <input
                    type="checkbox"
                    checked={selectedPermissions.has(perm.id)}
                    onChange={() => togglePermission(perm.id)}
                    className="mt-1 h-4 w-4 rounded border-[color:var(--stroke)] text-[color:var(--brand-green)] focus:ring-[color:var(--brand-green)] cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[color:var(--foreground)]">
                      {perm.resource}:{perm.action}
                    </p>
                    <p className="text-xs text-[color:var(--foreground-muted)] mt-0.5">
                      {perm.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bouton Sauvegarder */}
      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="rounded-md bg-[color:var(--brand-green)] px-6 py-3 font-medium text-white hover:bg-[color:var(--brand-green)]/90 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {isSaving ? "Enregistrement..." : "Enregistrer les permissions"}
        </button>
      </div>

      {/* Résumé */}
      <div className="rounded-lg border border-[color:var(--stroke)] bg-[color:var(--surface-2)] p-4">
        <p className="text-sm text-[color:var(--foreground-muted)]">
          <span className="font-semibold">{selectedRole.name}</span> a{" "}
          <span className="font-semibold text-[color:var(--brand-green)]">
            {selectedPermissions.size}
          </span>{" "}
          permission{selectedPermissions.size > 1 ? "s" : ""} sur{" "}
          <span className="font-semibold">{allPermissions.length}</span>
        </p>
      </div>
    </div>
  );
}
