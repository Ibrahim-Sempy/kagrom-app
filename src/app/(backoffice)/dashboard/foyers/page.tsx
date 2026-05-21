import { Prisma, Role } from "@prisma/client";
import { HouseholdForm } from "./HouseholdForm";
import { HouseholdActions } from "./ClientModals";
import { HouseholdsToolbar } from "./HouseholdsToolbar";
import { DataTable, PageHeader, Panel } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeData } from "@/lib/utils";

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

type HouseholdsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HouseholdsPage({ searchParams }: HouseholdsPageProps) {
  await requireRole([Role.ADMIN, Role.MANAGER, Role.HR]);

  const params = await searchParams;
  const search = readSearchParam(params.search);
  const requestedPage = parsePositiveInt(readSearchParam(params.page), 1);
  const pageSize = resolvePageSize(readSearchParam(params.pageSize), 10);

  const where: Prisma.HouseholdWhereInput = {};

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { primaryPhone: { contains: search, mode: "insensitive" } },
    ];
  }

  const totalHouseholds = await prisma.household.count({ where });

  const totalPages = Math.max(1, Math.ceil(totalHouseholds / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const households = await prisma.household.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Services Menagers"
        title="Gestion des Foyers"
        description="Clients et familles beneficiant de services de placement d'employes."
      />

      <HouseholdForm />

      <Panel
        title="Liste des Foyers"
        description="Vue d'ensemble des foyers disponibles pour les affectations."
      >
        <HouseholdsToolbar
          filters={{ search }}
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={totalHouseholds}
          currentCount={households.length}
        />

        <div className="mt-6">
          {households.length ? (
            <DataTable
              headers={["Foyer", "Telephone", "Adresse", "Quartier", "Email", "Actions"]}
              rows={households.map((household) => [
                <div key="household">
                  <p className="font-semibold">
                    {household.firstName} {household.lastName}
                  </p>
                  <p className="text-xs text-[color:var(--foreground-muted)]">{household.quartier || "-"}</p>
                </div>,
                household.primaryPhone,
                household.address || "-",
                household.quartier || "-",
                household.email || "-",
                <HouseholdActions key="actions" household={serializeData(household)} />,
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
