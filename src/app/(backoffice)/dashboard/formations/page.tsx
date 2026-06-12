import Link from "next/link";
import { createTrainingSessionAction, enrollLearnerAction, createEmployeeTrainingAction } from "@/app/actions";
import { EnrollmentActions } from "./ClientModals";
import { SessionActions } from "./SessionActions";
import { EnrollmentsToolbar } from "./EnrollmentsToolbar";
import { FormationsEmployesToolbar } from "../formations-employes/FormationsEmployesToolbar";
import { DataTable, Field, PageHeader, Panel, SelectField, SubmitButton } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, serializeData } from "@/lib/utils";
import { EnrollmentStatus, Prisma } from "@prisma/client";
import { BadgeCheck, FileText, UserSquare2 } from "lucide-react";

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

export default async function FormationsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const activeTab = readSearchParam(params.tab) || "apprenants";

  const tabNav = (
    <div className="flex gap-1 border-b border-[color:var(--stroke)] mb-6">
      {[{ key: "apprenants", label: "Apprenants" }, { key: "employes", label: "Employés" }].map((t) => (
        <Link
          key={t.key}
          href={`/dashboard/formations?tab=${t.key}`}
          className={`px-5 py-2.5 text-sm font-semibold transition rounded-t-md border-b-2 ${
            activeTab === t.key
              ? "border-[color:var(--brand-gold)] text-[color:var(--foreground)]"
              : "border-transparent text-[color:var(--foreground-muted)] hover:text-[color:var(--foreground)]"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );

  // ─── Onglet Employés ──────────────────────────────────────────────────────────
  if (activeTab === "employes") {
    await requirePermission("employees", "read");

    const search = readSearchParam(params.search);
    const serviceId = readSearchParam(params.serviceId);
    const page = Math.max(1, parseInt(readSearchParam(params.page) || "1"));
    const pageSize = Math.max(1, Math.min(100, parseInt(readSearchParam(params.pageSize) || "10")));

    const whereClause = {
      ...(search && {
        OR: [
          { employee: { firstName: { contains: search, mode: "insensitive" as const } } },
          { employee: { lastName: { contains: search, mode: "insensitive" as const } } },
        ],
      }),
      ...(serviceId && { serviceId }),
    };

    const [services, durees, employees, formations, total] = await Promise.all([
      prisma.service.findMany({ orderBy: { label: "asc" } }),
      prisma.durationOption.findMany({ orderBy: { label: "asc" } }),
      prisma.employee.findMany({ orderBy: [{ firstName: "asc" }, { lastName: "asc" }] }),
      prisma.personalTraining.findMany({
        where: whereClause,
        include: { employee: true, service: true, duree: true, personalNote: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.personalTraining.count({ where: whereClause }),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Gestion des formations" title="Sessions & Formation Continue" description="Apprenants, sessions de formation et formations des employés." />
        {tabNav}

        <Panel title="Ajouter une formation" description="Enregistrez une nouvelle formation pour un employé.">
          <form action={createEmployeeTrainingAction} className="grid gap-4 md:grid-cols-3">
            <SelectField label="Employé" name="employeeId" options={employees.map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} required />
            <SelectField label="Service / Formation" name="serviceId" options={services.map((s) => ({ value: s.id, label: s.label }))} required />
            <SelectField label="Durée" name="dureeId" options={durees.map((d) => ({ value: d.id, label: d.label }))} required />
            <div className="md:col-span-3"><SubmitButton label="Ajouter la formation" /></div>
          </form>
        </Panel>

        <Panel title="Formations des employés" description="Gérez et consultez les formations des employés.">
          <FormationsEmployesToolbar
            services={services.map((s) => ({ value: s.id, label: s.label }))}
            filters={{ search, serviceId }}
            page={page}
            pageSize={pageSize}
            totalPages={totalPages}
            totalItems={total}
            currentCount={formations.length}
          />
          {formations.length > 0 ? (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-[color:var(--stroke)]">
                  <tr>
                    {["Employé", "Service", "Durée", "Moyenne", "Badge", "Relevé", "Certificat", "Date"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {formations.map((f) => {
                    const theory = f.personalNote?.scoreTheory ? Number(f.personalNote.scoreTheory) : null;
                    const practical = f.personalNote?.scorePractical ? Number(f.personalNote.scorePractical) : null;
                    const average = theory !== null && practical !== null ? (theory + practical) / 2 : null;
                    const canHaveCert = average !== null && average >= 10;
                    return (
                      <tr key={f.id} className="border-b border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]">
                        <td className="px-4 py-3 text-sm font-medium">{f.employee.firstName} {f.employee.lastName}</td>
                        <td className="px-4 py-3 text-sm">{f.service.label}</td>
                        <td className="px-4 py-3 text-sm">{f.duree.label}</td>
                        <td className="px-4 py-3 text-sm font-semibold">{average !== null ? average.toFixed(2) : "-"}</td>
                        <td className="px-4 py-3 text-sm">
                          <Link href={`/badges/employe/${f.id}`} target="_blank" className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]" title="Voir badge">
                            <UserSquare2 className="h-4 w-4" />
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <Link href={`/releves/employe/${f.id}`} target="_blank" className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]" title="Voir relevé">
                            <FileText className="h-4 w-4" />
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {canHaveCert ? (
                            <Link href={`/certificats/employe/${f.id}`} target="_blank" className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]" title="Voir certificat">
                              <BadgeCheck className="h-4 w-4 text-[color:var(--brand-gold)]" />
                            </Link>
                          ) : (
                            <span className="text-xs text-[color:var(--foreground-muted)]">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-[color:var(--foreground-muted)]">
                          {new Date(f.createdAt).toLocaleDateString("fr-FR")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-6 text-center py-12 text-[color:var(--foreground-muted)]">Aucune formation trouvée.</div>
          )}
        </Panel>
      </div>
    );
  }

  // ─── Onglet Apprenants (défaut) ───────────────────────────────────────────────
  await requirePermission("training_sessions", "read");

  const requestedSessionPage = parsePositiveInt(readSearchParam(params.sessionPage), 1);
  const sessionPageSize = resolvePageSize(readSearchParam(params.sessionPageSize), 5);
  const enrollmentSearch = readSearchParam(params.enrollmentSearch);
  const enrollmentStatus = readSearchParam(params.enrollmentStatus);
  const enrollmentSessionId = readSearchParam(params.enrollmentSessionId);
  const requestedEnrollmentPage = parsePositiveInt(readSearchParam(params.enrollmentPage), 1);
  const enrollmentPageSize = resolvePageSize(readSearchParam(params.enrollmentPageSize), 10);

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
  if (enrollmentStatus) enrollmentWhere.status = enrollmentStatus as EnrollmentStatus;
  if (enrollmentSessionId) enrollmentWhere.SessionId = enrollmentSessionId;

  const [sessionsTotal, allSessions, learners, modules, locations, durations, paymentModes, enrollmentsTotal] =
    await Promise.all([
      prisma.session.count(),
      prisma.session.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.learner.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.trainingModule.findMany({ orderBy: { name: "asc" } }),
      prisma.trainingLocation.findMany({ orderBy: { name: "asc" } }),
      prisma.durationOption.findMany({ orderBy: { label: "asc" } }),
      prisma.paymentModeOption.findMany({ orderBy: { label: "asc" } }),
      prisma.enrollment.count({ where: enrollmentWhere }),
    ]);

  const sessionsTotalPages = Math.max(1, Math.ceil(sessionsTotal / sessionPageSize));
  const sessionPage = Math.min(requestedSessionPage, sessionsTotalPages);
  const enrollmentsTotalPages = Math.max(1, Math.ceil(enrollmentsTotal / enrollmentPageSize));
  const enrollmentPage = Math.min(requestedEnrollmentPage, enrollmentsTotalPages);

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
      include: { learner: true, Session: true, certificate: true, enrollmentModules: { include: { trainingModule: true } } },
    }),
  ]);

  const statusLabel: Record<EnrollmentStatus, string> = { PENDING: "En attente", IN_PROGRESS: "En cours", PASSED: "Reussi", FAILED: "Echec" };
  const statusBadge: Record<EnrollmentStatus, string> = { PENDING: "bg-gray-100 text-gray-700", IN_PROGRESS: "bg-blue-100 text-blue-700", PASSED: "bg-green-100 text-green-700", FAILED: "bg-red-100 text-red-700" };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Gestion des formations" title="Sessions & Formation Continue" description="Apprenants, sessions de formation et formations des employés." />
      {tabNav}

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Nouvelle session" description="Planifiez une session de formation.">
          <form action={createTrainingSessionAction} className="grid gap-4 md:grid-cols-2">
            <Field label="Nom de session" name="label" required />
            <Field label="Date de debut" name="startDate" type="date" required />
            <Field label="Date de fin" name="endDate" type="date" required />
            <Field label="Formateur" name="trainerName" />
            <div className="md:col-span-2"><SubmitButton label="Ouvrir la session" /></div>
          </form>
        </Panel>

        <Panel title="Inscrire un apprenant" description="Affectation d'un apprenant à une session de formation.">
          <form action={enrollLearnerAction} className="grid gap-4">
            <SelectField label="Apprenant" name="learnerId" required options={learners.map((l) => ({ value: l.id, label: `${l.firstName} ${l.lastName}` }))} />
            <SelectField label="Session" name="sessionId" required options={allSessions.map((s) => ({ value: s.id, label: s.label }))} />
            <SelectField label="Modules de formation" name="trainingModuleIds" options={modules.map((m) => ({ value: m.id, label: m.name }))} />
            <SubmitButton label="Inscrire l'apprenant" />
          </form>
        </Panel>
      </div>

      <Panel title="Sessions de formation" description="Toutes les sessions planifiées avec leur nombre d'inscrits.">
        {sessions.length > 0 ? (
          <DataTable
            headers={["Session", "Formateur", "Dates", "Nb. inscrits", "Actions"]}
            rows={sessions.map((session) => [
              <div key="label"><p className="font-semibold">{session.label}</p></div>,
              <span key="trainer">{session.trainerName || "-"}</span>,
              <div key="dates">
                <p>{session.startDate ? formatDate(session.startDate) : "-"}</p>
                {session.endDate && <p className="text-xs text-[color:var(--foreground-muted)]">au {formatDate(session.endDate)}</p>}
              </div>,
              <span key="count">{session._count.enrollments}</span>,
              <SessionActions key="actions" session={serializeData(session)} />,
            ])}
          />
        ) : (
          <div className="rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
            Aucun élément ne correspond aux critères.
          </div>
        )}
        <div className="mt-4 flex flex-col gap-4 border-t border-[color:var(--stroke)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[color:var(--foreground-muted)]">
            {sessionsTotal} session{sessionsTotal > 1 ? "s" : ""} — page {sessionPage} / {sessionsTotalPages}
          </p>
          <div className="flex items-center gap-2">
            <Link href={`?tab=apprenants&sessionPage=${Math.max(sessionPage - 1, 1)}`} className={`inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium transition hover:bg-[color:var(--surface-2)] ${sessionPage <= 1 ? "pointer-events-none opacity-50" : ""}`}>Préc</Link>
            <Link href={`?tab=apprenants&sessionPage=${Math.min(sessionPage + 1, sessionsTotalPages)}`} className={`inline-flex h-10 items-center justify-center rounded-md border border-[color:var(--stroke)] px-4 text-sm font-medium transition hover:bg-[color:var(--surface-2)] ${sessionPage >= sessionsTotalPages ? "pointer-events-none opacity-50" : ""}`}>Suiv</Link>
          </div>
        </div>
      </Panel>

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
                  <p className="font-semibold">{enrollment.learner.firstName} {enrollment.learner.lastName}</p>
                  <p className="text-xs text-[color:var(--foreground-muted)]">{enrollment.learner.registrationNo}</p>
                </div>,
                <div key="session">
                  <p>{enrollment.Session?.label || "-"}</p>
                  <p className="text-xs text-[color:var(--foreground-muted)]">{enrollment.Session?.startDate ? formatDate(enrollment.Session.startDate) : "-"}</p>
                </div>,
                <div key="modules">
                  {enrollment.enrollmentModules.length > 0
                    ? <ul className="space-y-0.5">{enrollment.enrollmentModules.map((em) => <li key={em.id} className="text-xs">{em.trainingModule.name}</li>)}</ul>
                    : <span className="text-xs text-[color:var(--foreground-muted)]">-</span>}
                </div>,
                <span key="status" className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge[enrollment.status]}`}>{statusLabel[enrollment.status]}</span>,
                <div key="payment"><p className="text-xs">{enrollment.paymentStatus}</p></div>,
                <div key="docs" className="flex flex-wrap gap-1">
                  <Link href={`/badges/apprenant/${enrollment.id}`} className="rounded-full border border-[color:var(--stroke)] px-2 py-1 text-xs font-semibold hover:bg-[color:var(--surface-2)]">Badge</Link>
                  <Link href={`/releves/apprenant/${enrollment.id}`} className="rounded-full border border-[color:var(--stroke)] px-2 py-1 text-xs font-semibold hover:bg-[color:var(--surface-2)]">Relevé</Link>
                  {enrollment.certificate && (
                    <Link href={`/certificats/apprenant/${enrollment.certificate.id}`} className="rounded-full bg-[color:var(--brand-gold)] px-2 py-1 text-xs font-semibold text-white">Certificat</Link>
                  )}
                </div>,
                <EnrollmentActions key="actions" enrollment={serializeData(enrollment)} sessions={serializeData(allSessions)} modules={serializeData(modules)} locations={serializeData(locations)} durations={serializeData(durations)} paymentModes={serializeData(paymentModes)} />,
              ])}
            />
          </div>
        ) : (
          <div className="mt-5 rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
            Aucun élément ne correspond aux critères.
          </div>
        )}
      </Panel>
    </div>
  );
}
