import { createServiceAction } from "@/app/actions";
import { ServicesClientManager } from "./ServicesClientManager";
import { Field, PageHeader, Panel, SubmitButton, TextArea } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeData } from "@/lib/utils";
import { Role } from "@prisma/client";

export const revalidate = 0;

export default async function ServicesPage() {
  await requireRole([Role.ADMIN, Role.MANAGER, Role.HR]);

  const services = await prisma.service.findMany({ orderBy: { label: "asc" } });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Parametres"
        title="Services proposes"
        description="Gerez les types de services offerts par KAGROM pour les affectations et les formations."
      />

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Panel title="Nouveau service" description="Ajoutez un type de service dans le catalogue.">
          <form action={createServiceAction} className="grid gap-4">
            <Field label="Intitule du service" name="label" required />
            <TextArea label="Description" name="description" />
            <SubmitButton label="Ajouter le service" />
          </form>
        </Panel>

        <Panel
          title="Catalogue des services"
          description="Services disponibles pour les affectations et formations."
        >
          <ServicesClientManager services={serializeData(services)} />
        </Panel>
      </div>
    </div>
  );
}
