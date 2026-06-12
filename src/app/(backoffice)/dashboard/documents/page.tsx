import Link from "next/link";
import { redirect } from "next/navigation";
import { createEnrollmentInvoiceAction } from "@/app/actions";
import { DataTable, PageHeader, Panel } from "@/components/ui";
import { DocumentSelect } from "./DocumentSelect";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

function readParam(v: string | string[] | undefined) {
  return typeof v === "string" ? v : undefined;
}

export default async function DocumentsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requirePermission("certificates", "read");
  const searchParams = await props.searchParams;
  const activeTab = readParam(searchParams.tab) || "apprenants";

  const tabNav = (
    <div className="flex gap-1 border-b border-[color:var(--stroke)] mb-6">
      {[{ key: "apprenants", label: "Apprenants" }, { key: "employes", label: "Employés" }].map((t) => (
        <Link
          key={t.key}
          href={`/dashboard/documents?tab=${t.key}`}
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
    const personalTrainings = await prisma.personalTraining.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        employee: true,
        service: true,
        duree: true,
        personalNote: true,
      },
    });

    const selectedId = readParam(searchParams.trainingId);
    const selected = personalTrainings.find((t) => t.id === selectedId) || personalTrainings[0];
    const theory = selected?.personalNote?.scoreTheory ? Number(selected.personalNote.scoreTheory) : null;
    const practical = selected?.personalNote?.scorePractical ? Number(selected.personalNote.scorePractical) : null;
    const average = theory !== null && practical !== null ? (theory + practical) / 2 : null;
    const canHaveCert = average !== null && average >= 10;

    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Documents" title="Gestion des Documents" description="Accès centralisé aux documents apprenants et employés." />
        {tabNav}

        <div className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
          <Panel title="Sélectionner un Employé" description="Générez les documents liés à la formation d'un employé.">
            <DocumentSelect
              options={personalTrainings.map((t) => ({
                value: t.id,
                label: `${t.employee.firstName} ${t.employee.lastName} — ${t.service.label}`,
              }))}
              paramKey="trainingId"
              tabKey="employes"
            />

            {selected && (
              <>
                <div className="mt-6 rounded-md bg-[#b8e7f2] p-5 text-[#0b3850]">
                  <p><strong>Employé :</strong> {selected.employee.firstName} {selected.employee.lastName}</p>
                  <p><strong>Formation :</strong> {selected.service.label}</p>
                  <p><strong>Durée :</strong> {selected.duree.label}</p>
                  {average !== null && (
                    <p><strong>Moyenne :</strong> {average.toFixed(2)} / 20</p>
                  )}
                </div>

                <div className="mt-5 space-y-3">
                  <Link
                    href={`/badges/employe/${selected.id}`}
                    target="_blank"
                    className="flex justify-center rounded-md bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white hover:opacity-90"
                  >
                    Générer Badge
                  </Link>
                  <Link
                    href={`/releves/employe/${selected.id}`}
                    target="_blank"
                    className="flex justify-center rounded-md bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white hover:opacity-90"
                  >
                    Générer Relevé de Notes
                  </Link>
                  {canHaveCert ? (
                    <Link
                      href={`/certificats/employe/${selected.id}`}
                      target="_blank"
                      className="flex justify-center rounded-md bg-[#c49b38] px-4 py-3 text-sm font-semibold text-white hover:opacity-90"
                    >
                      Générer Certificat
                    </Link>
                  ) : (
                    <div className="flex justify-center rounded-md bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-400 cursor-not-allowed">
                      Certificat (moyenne insuffisante)
                    </div>
                  )}
                </div>
              </>
            )}
          </Panel>

          <Panel title="Formations des employés" description="Toutes les formations enregistrées pour les employés.">
            <DataTable
              headers={["Employé", "Formation", "Durée", "Moyenne", "Date"]}
              rows={personalTrainings.map((t) => {
                const th = t.personalNote?.scoreTheory ? Number(t.personalNote.scoreTheory) : null;
                const pr = t.personalNote?.scorePractical ? Number(t.personalNote.scorePractical) : null;
                const avg = th !== null && pr !== null ? (th + pr) / 2 : null;
                return [
                  `${t.employee.firstName} ${t.employee.lastName}`,
                  t.service.label,
                  t.duree.label,
                  avg !== null ? avg.toFixed(2) : "-",
                  formatDate(t.createdAt),
                ];
              })}
            />
          </Panel>
        </div>
      </div>
    );
  }

  // ─── Onglet Apprenants (défaut) ───────────────────────────────────────────────
  const [enrollments, documents] = await Promise.all([
    prisma.enrollment.findMany({
      orderBy: { registrationDate: "desc" },
      include: { learner: true, enrollmentModules: { include: { trainingModule: true } }, certificate: true, invoices: true },
    }),
    prisma.document.findMany({
      orderBy: { createdAt: "desc" },
      include: { enrollment: { include: { learner: true } }, invoice: true },
    }),
  ]);

  const selectedEnrollmentId = readParam(searchParams.enrollmentId);
  const selectedEnrollment = enrollments.find((e) => e.id === selectedEnrollmentId) || enrollments[0];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Documents" title="Gestion des Documents" description="Accès centralisé aux documents apprenants et employés." />
      {tabNav}

      <div className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
        <Panel title="Sélectionner un Apprenant" description="Générez directement les documents à partir d'un dossier apprenant.">
          <DocumentSelect
            options={enrollments.map((e) => ({
              value: e.id,
              label: `${e.learner.registrationNo} - ${e.learner.firstName} ${e.learner.lastName}`,
            }))}
          />

          {selectedEnrollment && (
            <>
              <div className="mt-6 rounded-md bg-[#b8e7f2] p-5 text-[#0b3850]">
                <p><strong>Numéro d'Inscription :</strong> {selectedEnrollment.learner.registrationNo}</p>
                <p><strong>Nom :</strong> {selectedEnrollment.learner.firstName} {selectedEnrollment.learner.lastName}</p>
                <p><strong>Module :</strong> {selectedEnrollment.enrollmentModules[0]?.trainingModule?.name || "-"}</p>
              </div>

              <div className="mt-5 space-y-3">
                <Link href={`/certificats/apprenant/${selectedEnrollment.certificate?.id ?? ""}`} className="flex justify-center rounded-md bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white hover:opacity-90">
                  Générer Certificat
                </Link>
                <Link href={`/badges/apprenant/${selectedEnrollment.id}`} className="flex justify-center rounded-md bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white hover:opacity-90">
                  Générer Badge
                </Link>
                <Link href={`/releves/apprenant/${selectedEnrollment.id}`} className="flex justify-center rounded-md bg-[#4f46e5] px-4 py-3 text-sm font-semibold text-white hover:opacity-90">
                  Générer Relevé de Notes
                </Link>

                {selectedEnrollment.invoices?.length > 0 ? (
                  <Link href={`/factures/apprenant/${selectedEnrollment.invoices[0].id}`} className="flex justify-center rounded-md bg-[#c49b38] px-4 py-3 text-sm font-semibold text-white hover:opacity-90">
                    Voir Facture
                  </Link>
                ) : (
                  <form action={async () => {
                    "use server";
                    const invoiceId = await createEnrollmentInvoiceAction(selectedEnrollment.id);
                    redirect(`/factures/apprenant/${invoiceId}`);
                  }}>
                    <button type="submit" className="w-full flex justify-center rounded-md bg-[#c49b38] px-4 py-3 text-sm font-semibold text-white hover:bg-[#a6802b]">
                      Générer Facture
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </Panel>

        <Panel title="Historique des Documents" description="Trace des documents déjà générés dans l'application.">
          <DataTable
            headers={["Date", "Apprenant", "Type", "Statut", "Actions"]}
            rows={documents.map((document) => [
              formatDate(document.createdAt),
              document.enrollment ? `${document.enrollment.learner.firstName} ${document.enrollment.learner.lastName}` : "-",
              document.type,
              document.status,
              <span key="action" className="text-xs text-[color:var(--foreground-muted)]">Archive</span>,
            ])}
          />
        </Panel>
      </div>
    </div>
  );
}
