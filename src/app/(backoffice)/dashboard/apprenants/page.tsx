import Link from "next/link";
import { Prisma, Role, LearnerStatus } from "@prisma/client";
import { LearnerActions } from "./ClientModals";
import { LearnersToolbar } from "./LearnersToolbar";
import { serializeData, formatDate } from "@/lib/utils";
import { DataTable, PageHeader, Panel } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

type LearnersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LearnersPage({ searchParams }: LearnersPageProps) {
  await requireRole([Role.ADMIN, Role.MANAGER, Role.TRAINER, Role.HR]);

  const params = await searchParams;
  const search = readSearchParam(params.search);
  const status = readSearchParam(params.status);
  const moduleId = readSearchParam(params.moduleId);
  const requestedPage = parsePositiveInt(readSearchParam(params.page), 1);
  const pageSize = resolvePageSize(readSearchParam(params.pageSize), 10);

  const where: Prisma.LearnerWhereInput = {};

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { registrationNo: { contains: search, mode: "insensitive" } },
    ];
  }

  if (status) {
    where.status = status as LearnerStatus;
  }

  if (moduleId) {
    where.enrollments = {
      some: { enrollmentModules: { some: { trainingModuleId: moduleId } } },
    };
  }

  const [totalLearners, modules] = await Promise.all([
    prisma.learner.count({ where }),
    prisma.trainingModule.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalLearners / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const learners = await prisma.learner.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { createdAt: "desc" },
    include: {
      enrollments: {
        include: {
          Session: {},
        },
      },
    },
  });

  const moduleOptions = modules.map((m) => ({ value: m.id, label: m.name }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestion des apprenants"
        title="Liste des apprenants"
        description="Recherche, filtrage et suivi des dossiers apprenants."
        action={
          <Link
            href="/dashboard/inscriptions"
            className="inline-flex h-12 items-center gap-2 rounded-md bg-[color:var(--brand-green)] px-5 text-sm font-semibold text-white"
          >
            + Nouvel apprenant
          </Link>
        }
      />

      <Panel
        title="Liste des apprenants"
        description="Recherchez et filtrez les apprenants par matricule, statut ou module."
      >
        <LearnersToolbar
          modules={moduleOptions}
          filters={{ search, status, moduleId }}
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={totalLearners}
          currentCount={learners.length}
        />

        <div className="mt-6">
          {learners.length ? (
            <DataTable
              headers={["Matricule", "Apprenant", "Telephone", "Statut", "Derniere session", "Badge", "Actions"]}
              rows={learners.map((learner) => {
                const latestEnrollment = learner.enrollments[0];

                return [
                  <span key="reg" className="font-semibold">
                    {learner.registrationNo}
                  </span>,
                  <div key="name">
                    <p className="font-semibold">
                      {learner.firstName} {learner.lastName}
                    </p>
                    <p className="text-xs text-[color:var(--foreground-muted)]">{learner.email || "Sans email"}</p>
                  </div>,
                  learner.phone,
                  learner.status,
                  latestEnrollment ? (
                    <div key="session">
                      <p>{latestEnrollment.Session.label}</p>
                      <p className="text-xs text-[color:var(--foreground-muted)]">{formatDate(latestEnrollment.createdAt)}</p>
                    </div>
                  ) : (
                    "Aucune inscription"
                  ),
                  latestEnrollment ? (
                    <Link
                      key="badge"
                      href={`/badges/${latestEnrollment.id}`}
                      className="inline-flex rounded-full bg-[color:var(--brand-green)] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Imprimer
                    </Link>
                  ) : (
                    "-"
                  ),
                  <LearnerActions key="actions" learner={serializeData(learner)} />,
                ];
              })}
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
