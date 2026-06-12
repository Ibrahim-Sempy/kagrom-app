import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PrintDownloadButtons } from "@/components/PrintDownloadButtons";

export default async function EmployeeRelievePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const training = await prisma.personalTraining.findUnique({
    where: { id },
    include: {
      employee: true,
      service: true,
      duree: true,
      personalNote: true,
    },
  });

  if (!training) {
    notFound();
  }

  const employee = training.employee;
  const note = training.personalNote;
  const theory = note?.scoreTheory ? Number(note.scoreTheory) : 0;
  const practical = note?.scorePractical ? Number(note.scorePractical) : 0;
  const average = (theory + practical) / 2;

  let mention = "NON VALIDÉ";
  if (average >= 16) mention = "TRÈS BIEN";
  else if (average >= 14) mention = "BIEN";
  else if (average >= 12) mention = "ASSEZ BIEN";
  else if (average >= 10) mention = "PASSABLE";

  return (
    <main className="min-h-screen bg-gray-200 p-8 print:bg-white print:p-0 flex flex-col items-center justify-center">
      <PrintDownloadButtons filename={`Releve_Employe_KAGROM_${employee.idNumber || employee.id}.pdf`} />

      <div className="relative mx-auto w-[210mm] h-[297mm] bg-white overflow-hidden shadow-2xl print:shadow-none print:border-none print:rounded-none print:mt-0 p-12">

        {/* Header */}
        <div className="text-center space-y-2 mb-8">
          <h1 className="text-2xl font-bold uppercase tracking-wide">KAGROM SARLU</h1>
          <p className="font-semibold text-[16px]">Centre de Formation</p>
          <p className="font-semibold text-[15px]">Relevé de Formation</p>
        </div>

        {/* Employee Info */}
        <div className="mb-8 bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-bold text-[#112240] mb-4 uppercase">Informations de l'Employé</h3>
          <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-[15px]">
            <div>
              <span className="font-semibold text-gray-600">Nom :</span>
              <span className="ml-2 font-normal">{employee.firstName} {employee.lastName}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">N° ID :</span>
              <span className="ml-2 font-normal">{employee.idNumber || employee.id}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Formation :</span>
              <span className="ml-2 font-normal">{training.service.label}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Durée :</span>
              <span className="ml-2 font-normal">{training.duree?.label || "Non spécifiée"}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-600">Date d'enregistrement :</span>
              <span className="ml-2 font-normal">{formatDate(training.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Grades Table */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-[#112240] mb-4 uppercase">Évaluations</h3>
          <table className="w-full border-collapse border border-gray-300 text-left">
            <thead>
              <tr className="bg-[#202b5d] text-white">
                <th className="border border-gray-300 px-4 py-3 font-semibold">Évaluation</th>
                <th className="border border-gray-300 px-4 py-3 font-semibold w-32 text-center">Note sur 20</th>
                <th className="border border-gray-300 px-4 py-3 font-semibold w-40 text-center">Observation</th>
              </tr>
            </thead>
            <tbody className="text-[15px]">
              <tr>
                <td className="border border-gray-300 px-4 py-4 font-medium">Évaluation Théorique</td>
                <td className="border border-gray-300 px-4 py-4 text-center font-bold">{theory > 0 ? theory.toFixed(2) : "-"}</td>
                <td className="border border-gray-300 px-4 py-4 text-center text-sm">{theory >= 10 ? "Validé" : "À repasser"}</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-4 font-medium">Évaluation Pratique</td>
                <td className="border border-gray-300 px-4 py-4 text-center font-bold">{practical > 0 ? practical.toFixed(2) : "-"}</td>
                <td className="border border-gray-300 px-4 py-4 text-center text-sm">{practical >= 10 ? "Validé" : "À repasser"}</td>
              </tr>
              <tr className="bg-[#f0f0f0]">
                <td className="border border-gray-300 px-4 py-4 font-bold">Moyenne Générale</td>
                <td className="border border-gray-300 px-4 py-4 text-center font-bold text-lg">{average.toFixed(2)}</td>
                <td className="border border-gray-300 px-4 py-4 text-center font-semibold">{mention}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Observation */}
        {note?.observation && (
          <div className="mb-8 bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm font-semibold text-blue-900 mb-2">Observations</p>
            <p className="text-sm text-blue-800">{note.observation}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-gray-600 border-t border-gray-300 pt-6">
          <p>KAGROM-SARLU RCCM:GN.TCC.2025.18254</p>
          <p>Tel:+224 612 50 36 48 / 663 22 31 31</p>
        </div>
      </div>
    </main>
  );
}
