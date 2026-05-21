import Link from "next/link";
import { DataTable, PageHeader, Panel } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Prisma, Role } from "@prisma/client";
import { CertificatsToolbar } from "./CertificatsToolbar";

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

type CertificatsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CertificatesPage({ searchParams }: CertificatsPageProps) {
  await requireRole([Role.ADMIN, Role.MANAGER, Role.TRAINER]);

  const params = await searchParams;
  const search = readSearchParam(params.search);
  const requestedPage = parsePositiveInt(readSearchParam(params.page), 1);
  const pageSize = resolvePageSize(readSearchParam(params.pageSize), 10);

  // Build where clause
  const where: Prisma.CertificateWhereInput = {};
  if (search) {
    where.enrollment = {
      learner: {
        OR: [
          { firstName: { contains: search, mode: "insensitive" } },
          { lastName: { contains: search, mode: "insensitive" } },
          { registrationNo: { contains: search, mode: "insensitive" } },
        ],
      },
    };
  }

  const total = await prisma.certificate.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const certificates = await prisma.certificate.findMany({
    where,
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { issuedAt: "desc" },
    include: {
      enrollment: {
        include: {
          learner: true,
          Session: true,
        },
      },
    },
  });

  // Fetch notes separately for these enrollments
  const enrollmentIds = certificates.map((c) => c.enrollmentId);
  const notes = await prisma.note.findMany({
    where: { enrollmentId: { in: enrollmentIds } },
  });

  // Group notes by enrollmentId
  const notesByEnrollment = new Map<string, typeof notes>();
  for (const note of notes) {
    if (note.enrollmentId) {
      const existing = notesByEnrollment.get(note.enrollmentId) ?? [];
      notesByEnrollment.set(note.enrollmentId, [...existing, note]);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Certifications"
        title="Registre des certificats"
        description="Emission automatique apres validation des resultats. Verification par QR code."
      />

      <Panel
        title="Certificats delivres"
        description="Filtrez par apprenant et consultez les documents imprimables."
      >
        <CertificatsToolbar
          filters={{ search }}
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={total}
          currentCount={certificates.length}
        />

        {certificates.length > 0 ? (
          <div className="mt-5">
            <DataTable
              headers={["Certificat", "Apprenant", "Session", "Score moyen", "Emis le", "Actions"]}
              rows={certificates.map((cert) => {
                const certNotes = notesByEnrollment.get(cert.enrollmentId) ?? [];
                const avg =
                  certNotes.length > 0
                    ? certNotes.reduce(
                        (s, n) =>
                          s +
                          (Number(n.scoreTheory ?? 0) + Number(n.scorePractical ?? 0)) / 2,
                        0,
                      ) / certNotes.length
                    : null;

                return [
                  <div key="cert">
                    <p className="font-semibold">{cert.certificateNo}</p>
                    <p className="text-xs text-[color:var(--foreground-muted)]">
                      {cert.verificationCode}
                    </p>
                  </div>,
                  <div key="learner">
                    <p>
                      {cert.enrollment.learner.firstName} {cert.enrollment.learner.lastName}
                    </p>
                    <p className="text-xs text-[color:var(--foreground-muted)]">
                      {cert.enrollment.learner.registrationNo}
                    </p>
                  </div>,
                  <div key="session">
                    <p>{cert.enrollment.Session?.label || "-"}</p>
                    <p className="text-xs text-[color:var(--foreground-muted)]">
                      {cert.enrollment.Session?.startDate
                        ? formatDate(cert.enrollment.Session.startDate)
                        : "-"}
                    </p>
                  </div>,
                  avg !== null ? `${avg.toFixed(2)} / 20` : "-",
                  formatDate(cert.issuedAt),
                  <div key="actions" className="flex flex-wrap gap-2">
                    <Link
                      href={`/certificats/${cert.id}`}
                      className="rounded-md bg-[color:var(--brand-green)] px-3 py-2 text-xs font-semibold text-white"
                    >
                      Imprimer
                    </Link>
                    <Link
                      href={`/verification/${cert.verificationCode}`}
                      className="rounded-md border border-[color:var(--stroke)] px-3 py-2 text-xs font-semibold"
                    >
                      Verifier
                    </Link>
                  </div>,
                ];
              })}
            />
          </div>
        ) : (
          <div className="mt-5 rounded-md border border-dashed border-[color:var(--stroke)] bg-[color:var(--surface-2)] px-5 py-8 text-center text-sm text-[color:var(--foreground-muted)]">
            Aucun certificat ne correspond aux criteres.
          </div>
        )}
      </Panel>
    </div>
  );
}
