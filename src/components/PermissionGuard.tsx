import { getCurrentUser, hasPermission } from "@/lib/auth";

type PermissionGuardProps = {
  resource: string;
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

export async function PermissionGuard({
  resource,
  action,
  children,
  fallback,
}: PermissionGuardProps) {
  const user = await getCurrentUser();

  if (!user) {
    return fallback ?? null;
  }

  const hasAccess = await hasPermission(user.id, resource, action);

  if (!hasAccess) {
    return fallback ?? null;
  }

  return <>{children}</>;
}
