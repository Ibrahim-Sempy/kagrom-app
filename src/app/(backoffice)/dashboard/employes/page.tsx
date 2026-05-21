import { Prisma, Role } from "@prisma/client";
import { DataTable, PageHeader, Panel } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeData } from "@/lib/utils";
import { EmployeeForm } from "./EmployeeForm";
import { EmployeeActions } from "./ClientModals";
import { EmployeesToolbar } from "./EmployeesToolbar";

export const revalidate = 0;

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

function readSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parsePositiveInt(value: string, fallback: number) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function resolvePageSize(value: string, fallback: number) {
  const parsed = parsePositiveInt(value, fallback);
  return PAGE_SIZE_OPTIONS.includes(parsed as (typeof PAGE_SIZE_OPTIONS)[number]) ? parsed : fallback;
}

type EmployeesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EmployeesPage({ searchParams }: EmployeesPageProps) {
  await requireRole([Role.ADMIN, Role.MANAGER, Role.HR]);

  const params = await searchParams;
  const search = readSearchParam(params.search);
  const status = readSearchParam(params.status);
  const requestedPage = parsePositiveInt(readSearchParam(params.page), 1);
  const pageSize = resolvePageSize(readSearchParam(params.pageSize), 10);

  const where: Prisma.EmployeeWhereInput = {};

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { primaryPhone: { contains: search, mode: "insensitive" } },
    ];
  }

  const [services, availabilities, totalEmployees] = await Promise.all([
    prisma.service.findMany({ orderBy: { label: "asc" } }),
    prisma.availability.findMany({ orderBy: { label: "asc" } }),
    prisma.employee.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalEmployees / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const employees = await prisma.employee.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { createdAt: "desc" },
    include: { availability: true, competencies: true, posteDemanded: true },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Services Menagers"
        title="Gestion des Employes"
        description="Fiches du personnel, competences et suivi des disponibilites."
      />

      <EmployeeForm services={services} availabilities={availabilities} />

      <Panel
        title="Liste des Employes"
        description="Recherche et suivi des competences et statuts."
      >
        <EmployeesToolbar
          filters={{ search, status }}
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={totalEmployees}
          currentCount={employees.length}
        />

        <div className="mt-6">
          {employees.length ? (
            <DataTable
              headers={["Employe", "Telephone", "Adresse", "Competences", "Disponibilite", "Statut", "Actions"]}
              rows={employees.map((employee) => [
                <div key={`${employee.id}-name`}>
                  <p className="font-semibold">
                    {employee.firstName} {employee.lastName}
                  </p>
                  <p className="text-xs text-[color:var(--foreground-muted)]">{employee.primaryPhone}</p>
                </div>,
                employee.secondaryPhone || employee.primaryPhone,
                employee.address || "-",
                employee.competencies.map((c) => c.label).join(", ") || "-",
                employee.availability.map((a) => a.label).join(", ") || "-",
                <span key={`${employee.id}-status`} className="inline-flex rounded-full bg-[color:var(--surface-2)] px-3 py-1 text-xs font-semibold text-[color:var(--foreground-muted)]">-</span>,
                <EmployeeActions key={`${employee.id}-actions`} employee={serializeData(employee)} />,
              ])}
            />
          ) : (
            <div className="rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
              Aucun element ne correspond aux filtres.
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
