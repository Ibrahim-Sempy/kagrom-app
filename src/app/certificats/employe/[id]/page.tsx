/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PrintDownloadButtons } from "@/components/PrintDownloadButtons";

export default async function EmployeeCertificatePage({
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
      certificate: true,
    },
  });

  if (!training) notFound();

  const employee = training.employee;
  const note = training.personalNote;

  const theory = note?.scoreTheory ? Number(note.scoreTheory) : 0;
  const practical = note?.scorePractical ? Number(note.scorePractical) : 0;
  const average = (theory + practical) / 2;

  let mention = "PASSABLE";
  if (average >= 16) mention = "TRÈS BIEN";
  else if (average >= 14) mention = "BIEN";
  else if (average >= 12) mention = "ASSEZ BIEN";

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verificationUrl = training.certificate
    ? `${baseUrl}/verification/${training.certificate.verificationCode}`
    : `${baseUrl}/certificats/employe/${training.id}`;
  const qrCode = await QRCode.toDataURL(verificationUrl);

  const dob = employee.birthDate ? formatDate(employee.birthDate) : "............";
  const pob = employee.birthPlace || "............";
  const nationality = employee.nationality || "GUINEENNE";

  return (
    <main className="min-h-screen bg-gray-200 p-8 print:bg-white print:p-0 flex flex-col items-center justify-center">
      <PrintDownloadButtons filename={`Certificat_Employe_KAGROM_${training.certificate?.certificateNo || training.id}.pdf`} />

      {/* Certificate Container: Standard A4 Landscape */}
      <div className="relative mx-auto w-[297mm] h-[210mm] bg-[#FCFAF5] overflow-hidden shadow-2xl print:shadow-none bg-white font-display text-[#112240]">

        {/* Corner - Haut Gauche */}
        <div className="absolute top-0 left-0 w-120 h-57 pointer-events-none">
          <Image src="/hautGauche.png" alt="" fill className="object-cover" />
        </div>
        {/* Corner - Haut Droit */}
        <div className="absolute top-0 right-0 w-82 h-48 pointer-events-none">
          <Image src="/hautDroit.png" alt="" fill className="object-cover" />
        </div>
        {/* Corner - Bas Gauche */}
        <div className="absolute bottom-0 left-0 w-82 h-48 pointer-events-none">
          <Image src="/basGauche.png" alt="" fill className="object-cover" />
        </div>
        {/* Corner - Bas Droit */}
        <div className="absolute bottom-0 right-0 w-100 h-58 pointer-events-none">
          <Image src="/basDroit.png" alt="" fill className="object-cover" />
        </div>

        {/* Wheat branch - left */}
        <div className="absolute left-[-30px] top-1/2 -translate-y-1/2 w-[100px] h-[270px] pointer-events-none">
          <Image src="/episgauche.png" alt="épi gauche" fill className="object-contain" />
        </div>
        {/* Wheat branch - right */}
        <div className="absolute right-[-30px] top-1/2 -translate-y-1/2 w-[100px] h-[270px] pointer-events-none">
          <Image src="/episdroite.png" alt="épi droit" fill className="object-contain" />
        </div>

        <div className="relative z-10 w-full h-full px-16 py-12 flex flex-col items-center">

          {/* Main header text */}
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold uppercase tracking-wide">REPUBLIQUE DE GUINEE</h1>
            <p className="text-sm font-bold">
              <span className="text-[#a41034]">Travail</span>-
              <span className="text-[#fcd116]">Justice</span>-
              <span className="text-[#009460]">Solidarité</span>
            </p>
            <p className="font-semibold text-[16px] text-[#112240] pt-2">
              Ministère de l'Enseignement Technique De la Formation Professionnelle et de l'Emploi
            </p>
            <p className="font-semibold text-[15px] text-[#112240]">
              Centre de Formation en Conduite d'Engins Lourds
            </p>
          </div>

          {/* Sub Header row: Logo, Title, Ribbon, Photo */}
          <div className="w-full relative mt-3 flex flex-col items-center">

            <div className="absolute left-0 top-0 ml-12 flex items-center gap-3">
              <Image src="/logo.png" alt="KAGROM" width={50} height={50} />
              <span className="text-[#c49b38] font-bold text-lg font-serif">KAGROM SARLU</span>
            </div>

            {/* Medal */}
            <div className="absolute right-36 top-[-10px] w-20 h-20">
              <Image src="/medail.png" alt="Médaille" width={64} height={64} className="w-full h-full object-contain drop-shadow-lg" />
            </div>

            {/* Photo placeholder */}
            <div className="absolute right-0 top-[-20px] w-[110px] h-[130px] border-2 border-gray-300 bg-gray-100 flex items-center justify-center text-xs text-gray-400">
              Photo
            </div>

            <h2 className="text-[#202b5d] text-4xl font-bold uppercase pt-6">CERTIFICAT</h2>

            {/* Gold Ribbon */}
            <div className="mt-4 relative bg-[#c49b38] px-10 py-2 inline-block">
              <p className="text-[#112240] text-[15px] font-bold text-center leading-snug">
                D'APTITUDE PROFESSIONNELLE <br />
                EN SERVICES MÉNAGERS ET FORMATION CONTINUE
              </p>
            </div>
          </div>

          {/* Body Content */}
          <div className="w-full mt-4 max-w-[90%] space-y-4">
            <p className="text-[17px] text-[#202b5d] font-bold text-center">
              Nous soussignés, direction de KAGROM SARLU, certifions que:
            </p>

            <h3 className="text-center text-3xl font-bold text-[#202b5d] uppercase tracking-wide my-4">
              {employee.firstName} {employee.lastName}
            </h3>

            <div className="flex justify-between items-center text-[16px] font-bold text-[#202b5d]">
              <div>
                <span className="underline decoration-[#202b5d]">Date et lieu de naissance :</span>
                <span className="ml-2 font-normal text-black">{dob} à {pob}</span>
              </div>
              <div>
                <span className="underline decoration-[#202b5d]">NATIONALITE :</span>
                <span className="ml-2 font-normal text-black uppercase">{nationality}</span>
              </div>
            </div>

            <div className="text-[16px] font-bold text-[#202b5d] mt-2">
              <span className="underline decoration-[#202b5d] uppercase">MATRICULE:</span>
              <span className="ml-2 font-normal text-black">{employee.idNumber || employee.id}</span>
            </div>

            <div className="text-[16px] font-bold text-[#202b5d] mt-6">
              A SUIVI AVEC SUCCÈS LA FORMATION PROFESSIONNELLE EN :
              <span className="text-[#c49b38]"> {training.service.label.toUpperCase()}</span>
            </div>

            {/* Divider */}
            <div className="relative mt-2 mb-2 flex items-center">
              <div className="w-full border-t-2 border-[#202b5d]"></div>
            </div>

            {/* Details & footer area */}
            <div className="w-full flex justify-around relative mt-4">
              <div className="space-y-1 text-[15px] font-bold text-[#202b5d]">
                <div><span className="underline">Service :</span> <span className="font-normal text-black">{training.service.label}</span></div>
                <div><span className="underline">Durée :</span> <span className="font-normal text-black">{training.duree?.label || "Non spécifiée"}</span></div>
                <div><span className="underline">Théorie :</span> <span className="font-normal text-black">{theory > 0 ? `${theory.toFixed(2)}/20` : "............"}</span></div>
                <div><span className="underline">Pratique :</span> <span className="font-normal text-black">{practical > 0 ? `${practical.toFixed(2)}/20` : "............"}</span></div>
                <div><span className="underline">Mention :</span> <span className="font-normal text-black">{mention}</span></div>
              </div>

              <div className="absolute left-1/2 top-0 -translate-x-1/2 flex items-center justify-center p-1 bg-white border border-gray-300">
                <img src={qrCode} alt="QR Code" width={80} height={80} />
              </div>

              <div className="text-right text-[#202b5d] font-bold text-[16px]">
                <p>LE DIRECTEUR GENERAL</p>
                <div className="relative w-[140px] h-[90px] mx-auto">
                  <Image src="/cachet.png" alt="Cachet" fill className="object-contain" />
                </div>
                <p>ADRIEN KINOMY</p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 w-full text-center text-xs font-bold text-[#202b5d]">
            {training.certificate && (
              <p className="text-[#c49b38] mb-0.5">N° {training.certificate.certificateNo}</p>
            )}
            <p>KAGROM-SARLU RCCM:GN.TCC.2025.18254 Adresse : T6,Conakry,Guinée</p>
            <p>Tel:+224 612 50 36 48 / 663 22 31 31</p>
          </div>
        </div>
      </div>
    </main>
  );
}
