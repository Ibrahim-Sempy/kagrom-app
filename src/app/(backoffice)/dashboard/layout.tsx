import type { ReactNode } from "react";
import { logoutAction } from "@/app/actions";
import { DashboardShell } from "@/components/dashboard-shell";
import { requireSession, getUserPermissions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireSession();
  const permissions = await getUserPermissions(session.userId);
  const userPermissions = Array.from(permissions);

  return (
    <DashboardShell
      role={session.roleName}
      userName={session.name}
      logoutAction={logoutAction}
      userPermissions={userPermissions}
    >
      {children}
    </DashboardShell>
  );
}
