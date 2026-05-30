import { notFound } from "next/navigation";
import { PageHeader, Panel, SelectField, Field, SubmitButton } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FormationsEmployesToolbar } from "./FormationsEmployesToolbar";
import { createEmployeeTrainingAction } from "@/app/actions";
import Link from "next/link";
import { FileText, BadgeCheck } from "lucide-react";

type SearchParams = Promise<{
  search?: string;
  serviceId?: string;
  page?: string;
  pageSize?: string;
}>;

export const metadata = {
  title: "Formations des Employés",
};

export default async function FormationsEmployesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireRole(["Admin", "Manager", "HR", "Trainer"]);

  const params = await searchParams;
  const search = params.search ?? "";
  const serviceId = params.serviceId ?? "";
  const page = Math.max(1, parseInt(params.page ?? "1"));
  const pageSize = Math.max(1, Math.min(100, parseInt(params.pageSize ?? "10")));

  // Récupérer les services, durées et employés pour les formulaires
  const [services, durees, employees, formations, total] = await Promise.all([
    prisma.service.findMany({ orderBy: { label: "asc" } }),
    prisma.durationOption.findMany({ orderBy: { label: "asc" } }),
    prisma.employee.findMany({
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }]
    }),
    prisma.personalTraining.findMany({
      where: {
        ...(search && {
          OR: [
            { employee: { firstName: { contains: search, mode: "insensitive" } } },
            { employee: { lastName: { contains: search, mode: "insensitive" } } },
          ],
        }),
        ...(serviceId && { serviceId }),
      },
      include: {
        employee: true,
        service: true,
        duree: true,
        personalNote: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.personalTraining.count({
      where: {
        ...(search && {
          OR: [
            { employee: { firstName: { contains: search, mode: "insensitive" } } },
            { employee: { lastName: { contains: search, mode: "insensitive" } } },
          ],
        }),
        ...(serviceId && { serviceId }),
      },
    }),
  ]);

  const serviceOptions = services.map((s) => ({
    value: s.id,
    label: s.label,
  }));

  const dureeOptions = durees.map((d) => ({
    value: d.id,
    label: d.label,
  }));

  const employeeOptions = employees.map((e) => ({
    value: e.id,
    label: `${e.firstName} ${e.lastName}`,
  }));

  const totalPages = Math.ceil(total / pageSize);

  if (page > totalPages && total > 0) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Gestion des employés"
        title="Formations des Employés"
        description="Suivi des formations et compétences des employés."
      />

      {/* Formulaire d'ajout */}
      <Panel title="Ajouter une formation" description="Enregistrez une nouvelle formation pour un employé">
        <form action={createEmployeeTrainingAction} className="grid gap-4 md:grid-cols-3">
          <SelectField
            label="Employé"
            name="employeeId"
            options={employeeOptions}
            required
          />
          <SelectField
            label="Service/Formation"
            name="serviceId"
            options={serviceOptions}
            required
          />
          <SelectField
            label="Durée"
            name="dureeId"
            options={dureeOptions}
            required
          />
          <div className="md:col-span-3">
            <SubmitButton label="Ajouter la formation" />
          </div>
        </form>
      </Panel>

      {/* Tableau des formations */}
      <Panel title="Formations" description="Gérez et consultez les formations des employés.">
        <FormationsEmployesToolbar
          services={serviceOptions}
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
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">
                    Employé
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">
                    Service
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">
                    Durée
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">
                    Moyenne
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">
                    Relevé
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">
                    Certificat
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[color:var(--foreground)]">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {formations.map((formation) => {
                  const theory = formation.personalNote?.scoreTheory
                    ? Number(formation.personalNote.scoreTheory)
                    : null;
                  const practical = formation.personalNote?.scorePractical
                    ? Number(formation.personalNote.scorePractical)
                    : null;
                  const average = theory !== null && practical !== null
                    ? (theory + practical) / 2
                    : null;
                  const canHaveCert = average !== null && average >= 10;

                  return (
                    <tr key={formation.id} className="border-b border-[color:var(--stroke)] hover:bg-[color:var(--surface-2)]">
                      <td className="px-4 py-3 text-sm">
                        <span className="font-medium">
                          {formation.employee.firstName} {formation.employee.lastName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">{formation.service.label}</td>
                      <td className="px-4 py-3 text-sm">{formation.duree.label}</td>
                      <td className="px-4 py-3 text-sm font-semibold">
                        {average !== null ? average.toFixed(2) : "-"}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <Link
                          href={`/releves-employes/${formation.id}`}
                          target="_blank"
                          className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-[color:var(--stroke)] text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-2)]"
                          title="Voir relevé"
                        >
                          <FileText className="h-4 w-4" />
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {canHaveCert ? (
                          <span className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-[color:var(--stroke)] text-gray-400" title="Certificat en attente">
                            <BadgeCheck className="h-4 w-4" />
                          </span>
                        ) : (
                          <span className="text-xs text-[color:var(--foreground-muted)]">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-[color:var(--foreground-muted)]">
                        {new Date(formation.createdAt).toLocaleDateString("fr-FR")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 text-center py-12 text-[color:var(--foreground-muted)]">
            <p>Aucune formation trouvée.</p>
          </div>
        )}
      </Panel>
    </div>
  );
}
