// Permission resources and actions
export const PERMISSIONS = {
  LEARNERS_READ: "learners:read",
  LEARNERS_MANAGE: "learners:manage",
  EMPLOYEES_READ: "employees:read",
  EMPLOYEES_MANAGE: "employees:manage",
  AFFECTATIONS_READ: "affectations:read",
  AFFECTATIONS_MANAGE: "affectations:manage",
  FORMATIONS_READ: "formations:read",
  FORMATIONS_MANAGE: "formations:manage",
  INVOICES_READ: "invoices:read",
  INVOICES_MANAGE: "invoices:manage",
  ROLES_READ: "roles:read",
  ROLES_MANAGE: "roles:manage",
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Helper functions for permission checking
export function parsePermission(permission: string): { resource: string; action: string } | null {
  const [resource, action] = permission.split(":");
  if (!resource || !action) return null;
  return { resource, action };
}

export function canRead(resource: string): string {
  return `${resource}:read`;
}

export function canManage(resource: string): string {
  return `${resource}:manage`;
}

// Resource list
export const RESOURCES = [
  "learners",
  "employees",
  "affectations",
  "formations",
  "invoices",
  "roles",
] as const;

export type Resource = typeof RESOURCES[number];

export const ACTIONS = ["read", "manage"] as const;
export type Action = typeof ACTIONS[number];
