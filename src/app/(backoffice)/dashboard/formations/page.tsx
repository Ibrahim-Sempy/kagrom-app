import Link from "next/link";
import { createTrainingSessionAction, enrollLearnerAction } from "@/app/actions";
import { EnrollmentActions } from "./ClientModals";
import { SessionActions } from "./SessionActions";
import { EnrollmentsToolbar } from "./EnrollmentsToolbar";
import { DataTable, Field, PageHeader, Panel, SelectField, SubmitButton } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, serializeData } from "@/lib/utils";
import { EnrollmentStatus, Prisma, Role } from "@prisma/client";

export const revalidate = 0;

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

function readSearchParam(v: string | string[] | undefined) {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

function parsePositiveInt(v: string, fb: number) {
  const p = Number.parseInt(v, 10);
  return Number.isFinite(p) && p > 0 ? p : fb;
}

function resolvePageSize(v: string, fb: number) {
  const p = parsePositiveInt(v, fb);
  return PAGE_SIZE_OPTIONS.includes(p as (typeof PAGE_SIZE_OPTIONS)[number]) ? p : fb;
}

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TrainingsPage({ searchParams }: PageProps) {
  await requireRole([Role.ADMIN, Role.MANAGER, Role.TRAINER]);

  const params = await searchParams;

  // Session pagination
  const requestedSessionPage = parsePositiveInt(readSearchParam(params.sessionPage), 1);
  const sessionPageSize = resolvePageSize(readSearchParam(params.sessionPageSize), 5);

  // Enrollment pagination + filters
  const enrollmentSearch = readSearchParam(params.enrollmentSearch);
  const enrollmentStatus = readSearchParam(params.enrollmentStatus);
  const enrollmentSessionId = readSearchParam(params.enrollmentSessionId);
  const requestedEnrollmentPage = parsePositiveInt(readSearchParam(params.enrollmentPage), 1);
  const enrollmentPageSize = resolvePageSize(readSearchParam(params.enrollmentPageSize), 10);

  // Build enrollment where clause
  const enrollmentWhere: Prisma.EnrollmentWhereInput = {};
  if (enrollmentSearch) {
    enrollmentWhere.learner = {
      OR: [
        { firstName: { contains: enrollmentSearch, mode: "insensitive" } },
        { lastName: { contains: enrollmentSearch, mode: "insensitive" } },
        { registrationNo: { contains: enrollmentSearch, mode: "insensitive" } },
      ],
    };
  }
  if (enrollmentStatus) {
    enrollmentWhere.status = enrollmentStatus as EnrollmentStatus;
  }
  if (enrollmentSessionId) {
    enrollmentWhere.SessionId = enrollmentSessionId;
  }

  // Fetch counts + data in parallel
  const [
    sessionsTotal,
    allSessions,
    learners,
    modules,
    locations,
    durations,
    paymentModes,
    enrollmentsTotal,
  ] = await Promise.all([
    prisma.session.count(),
    prisma.session.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.learner.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.trainingModule.findMany({ orderBy: { name: "asc" } }),
    prisma.trainingLocation.findMany({ orderBy: { name: "asc" } }),
    prisma.durationOption.findMany({ orderBy: { label: "asc" } }),
    prisma.paymentModeOption.findMany({ orderBy: { label: "asc" } }),
    prisma.enrollment.count({ where: enrollmentWhere }),
  ]);

  // Resolve pages
  const sessionsTotalPages = Math.max(1, Math.ceil(sessionsTotal / sessionPageSize));
  const sessionPage = Math.min(requestedSessionPage, sessionsTotalPages);

  const enrollmentsTotalPages = Math.max(1, Math.ceil(enrollmentsTotal / enrollmentPageSize));
  const enrollmentPage = Math.min(requestedEnrollmentPage, enrollmentsTotalPages);

  // Fetch paginated sessions + enrollments
  const [sessions, enrollments] = await Promise.all([
    prisma.session.findMany({
      skip: (sessionPage - 1) * sessionPageSize,
      take: sessionPageSize,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { enrollments: true } } },
    }),
    prisma.enrollment.findMany({
      where: enrollmentWhere,
      skip: (enrollmentPage - 1) * enrollmentPageSize,
      take: enrollmentPageSize,
      orderBy: { createdAt: "desc" },
      include: {
        learner: true,
        Session: true,
        certificate: true,
        enrollmentModules: { include: { trainingModule: true } },
      },
    }),
  ]);

  const statusLabel: Record<EnrollmentStatus, string> = {
    PENDING: "En attente",
    IN_PROGRESS: "En cours",
    PASSED: "Reussi",
    FAILED: "Echec",
  };

  const statusBadge: Record<EnrollmentStatus, string> = {
    PENDING: "bg-gray-100 text-gray-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    PASSED: "bg-green-100 text-green-700",
    FAILED: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestion des formations"
        title="Sessions, inscriptions et suivi"
        description="Planifiez les sessions, gerez les inscriptions et suivez les resultats."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Panel 1: Nouvelle session */}
        <Panel title="Nouvelle session" description="Planifiez une session de formation.">
          <form action={createTrainingSessionAction} className="grid gap-4 md:grid-cols-2">
            <Field label="Nom de session" name="label" required />
            <Field label="Date de debut" name="startDate" type="date" required />
            <Field label="Date de fin" name="endDate" type="date" required />
            <Field label="Formateur" name="trainerName" />
            <div className="md:col-span-2">
              <SubmitButton label="Ouvrir la session" />
            </div>
          </form>
        </Panel>

        {/* Panel 2: Inscrire un apprenant */}
        <Panel title="Inscrire un apprenant" description="Affectation d'un apprenant a une session de formation.">
          <form action={enrollLearnerAction} className="grid gap-4">
            <SelectField
              label="Apprenant"
              name="learnerId"
              required
              options={learners.map((l) => ({
                value: l.id,
                label: `${l.firstName} ${l.lastName}`,
              }))}
            />
            <SelectField
              label="Session"
              name="sessionId"
              required
              options={allSessions.map((s) => ({
                value: s.id,
                label: s.label,
              }))}
            />
            <SelectField
              label="Modules de formation"
              name="trainingModuleIds"
              options={modules.map((m) => ({
                value: m.id,
                label: m.name,
              }))}
            />
            <SubmitButton label="Inscrire l'apprenant" />
          </form>
        </Panel>
      </div>

      {/* Panel 3: Sessions list */}
      <Panel title="Sessions de formation" description="Toutes les sessions planifiees avec leur nombre d'inscrits.">
        {sessions.length > 0 ? (
          <DataTable
            headers={["Session", "Formateur", "Dates", "Nb. inscrits", "Actions"]}
            rows={sessions.map((session) => [
              <div key="label">
                <p className="font-semibold">{session.label}</p>
              </div>,
              <span key="trainer">{session.trainerName || "-"}</span>,
              <div key="dates">
                <p>{session.startDate ? formatDate(session.startDate) : "-"}</p>
                {session.endDate && (
                  <p className="text-xs text-[color:var(--foreground-muted)]">
                    au {formatDate(session.endDate)}
                  </p>
                )}
              </div>,
              <span key="count">{session._count.enrollments}</span>,
              <SessionActions key="actions" session={serializeData(session)} />,
            ])}
          />
        ) : (
          <div className="rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
            Aucun element ne correspond aux criteres.
          </div>
        )}

        {/* Session pagination */}
        <div className="mt-4 flex flex-col gap-4 border-t border-[color:var(--stroke)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[color:var(--foreground-muted)]">
            {sessionsTotal} session{sessionsTotal > 1 ? "s" : ""} - page {sessionPage} / {sessionsTotalPages}
          </p>
          <div className="flex items-center gap-2">
            <Link
              href={`?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? (v[0] ?? "") : (v ?? "")])), sessionPage: String(Math.max(sessionPage - 1, 1)) }).toString()}`}
              className={`inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)] ${sessionPage <= 1 ? "pointer-events-none opacity-50" : ""}`}
            >
              Prec
            </Link>
            <Link
              href={`?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? (v[0] ?? "") : (v ?? "")])), sessionPage: String(Math.min(sessionPage + 1, sessionsTotalPages)) }).toString()}`}
              className={`inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)] ${sessionPage >= sessionsTotalPages ? "pointer-events-none opacity-50" : ""}`}
            >
              Suiv
            </Link>
          </div>
        </div>
      </Panel>

      {/* Panel 4: Inscriptions list */}
      <Panel title="Suivi des inscriptions" description="Consultez et filtrez toutes les inscriptions.">
        <EnrollmentsToolbar
          sessions={allSessions.map((s) => ({ value: s.id, label: s.label }))}
          filters={{ enrollmentSearch, enrollmentStatus, enrollmentSessionId }}
          page={enrollmentPage}
          pageSize={enrollmentPageSize}
          totalPages={enrollmentsTotalPages}
          totalItems={enrollmentsTotal}
          currentCount={enrollments.length}
        />

        {enrollments.length > 0 ? (
          <div className="mt-5">
            <DataTable
              headers={["Apprenant", "Session", "Modules", "Statut", "Paiement", "Documents", "Actions"]}
              rows={enrollments.map((enrollment) => [
                <div key="learner">
                  <p className="font-semibold">
                    {enrollment.learner.firstName} {enrollment.learner.lastName}
                  </p>
                  <p className="text-xs text-[color:var(--foreground-muted)]">
                    {enrollment.learner.registrationNo}
                  </p>
                </div>,
                <div key="session">
                  <p>{enrollment.Session?.label || "-"}</p>
                  <p className="text-xs text-[color:var(--foreground-muted)]">
                    {enrollment.Session?.startDate
                      ? formatDate(enrollment.Session.startDate)
                      : "-"}
                  </p>
                </div>,
                <div key="modules">
                  {enrollment.enrollmentModules.length > 0 ? (
                    <ul className="space-y-0.5">
                      {enrollment.enrollmentModules.map((em) => (
                        <li key={em.id} className="text-xs">
                          {em.trainingModule.name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-xs text-[color:var(--foreground-muted)]">-</span>
                  )}
                </div>,
                <span
                  key="status"
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge[enrollment.status]}`}
                >
                  {statusLabel[enrollment.status]}
                </span>,
                <div key="payment">
                  <p className="text-xs">{enrollment.paymentStatus}</p>
                </div>,
                <div key="docs" className="flex flex-wrap gap-1">
                  <Link
                    href={`/badges/${enrollment.id}`}
                    className="rounded-full border border-[color:var(--stroke)] px-2 py-1 text-xs font-semibold hover:bg-[color:var(--surface-2)]"
                  >
                    Badge
                  </Link>
                  <Link
                    href={`/releves/${enrollment.id}`}
                    className="rounded-full border border-[color:var(--stroke)] px-2 py-1 text-xs font-semibold hover:bg-[color:var(--surface-2)]"
                  >
                    Releve
                  </Link>
                  {enrollment.certificate && (
                    <Link
                      href={`/certificats/${enrollment.certificate.id}`}
                      className="rounded-full bg-[color:var(--brand-gold)] px-2 py-1 text-xs font-semibold text-white"
                    >
                      Certificat
                    </Link>
                  )}
                </div>,
                <EnrollmentActions
                  key="actions"
                  enrollment={serializeData(enrollment)}
                  sessions={serializeData(allSessions)}
                  modules={serializeData(modules)}
                  locations={serializeData(locations)}
                  durations={serializeData(durations)}
                  paymentModes={serializeData(paymentModes)}
                />,
              ])}
            />
          </div>
        ) : (
          <div className="mt-5 rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
            Aucun element ne correspond aux criteres.
          </div>
        )}
      </Panel>
    </div>
  );
}
