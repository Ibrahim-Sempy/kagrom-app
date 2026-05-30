import { PermissionGuard } from "@/components/PermissionGuard";

type ActionButtonsProps = {
  resource: string;
  children: React.ReactNode;
};

export async function CreateButton({ resource, children }: ActionButtonsProps) {
  return (
    <PermissionGuard resource={resource} action="manage">
      {children}
    </PermissionGuard>
  );
}

export async function DeleteButton({ resource, children }: ActionButtonsProps) {
  return (
    <PermissionGuard resource={resource} action="manage">
      {children}
    </PermissionGuard>
  );
}

export async function ManageButton({ resource, children }: ActionButtonsProps) {
  return (
    <PermissionGuard resource={resource} action="manage">
      {children}
    </PermissionGuard>
  );
}

export async function ReadOnly({ resource, children }: ActionButtonsProps) {
  return (
    <PermissionGuard resource={resource} action="read" fallback={null}>
      {children}
    </PermissionGuard>
  );
}
