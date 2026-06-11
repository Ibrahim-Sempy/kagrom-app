/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { decimalToNumber, formatDate } from "@/lib/utils";
import { PrintDownloadButtons } from "@/components/PrintDownloadButtons";

export default async function CertificatePrintPage({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}) {
  const { certificateId } = await params;

  const certificate = await prisma.certificate.findUnique({
    where: { id: certificateId },
    include: {
      enrollment: {
        include: {
          learner: true,
          Session: true,
          durationOption: true,
          trainingLocation: true,
          enrollmentModules: {
            include: {
              trainingModule: {
                include: {
                  operatorType: true,
                  notes: true,
                },
              },
          },
        },
      },
    },
  }
});

  if (!certificate) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const qrCode = await QRCode.toDataURL(`${baseUrl}/verification/${certificate.verificationCode}`);
  
  const learner = certificate.enrollment.learner;
  const session = certificate.enrollment.Session;
  const duration = certificate.enrollment.durationOption?.label || "Formation";
  const location = certificate.enrollment.trainingLocation?.name || "Conakry/Boké";
  
  const formattedScore = 14;
  let mention = "PASSABLE";
  if (formattedScore >= 16) mention = "TRÈS BIEN";
  else if (formattedScore >= 14) mention = "BIEN";
  else if (formattedScore >= 12) mention = "ASSEZ BIEN";

  const dob = learner.birthDate ? formatDate(learner.birthDate) : "............";
  const pob = learner.birthPlace ? learner.birthPlace : "............";

  const learnerId = certificate.enrollment.learnerId;
  const validatedModules = certificate.enrollment.enrollmentModules
    .map((em) => {
      const note = em.trainingModule.notes.find((n) => n.learnerId === learnerId);
      return { module: em.trainingModule, note };
    })
    .filter(({ note }) => {
      if (!note) return false;
      const theory = note.scoreTheory ? Number(note.scoreTheory) : 0;
      const practical = note.scorePractical ? Number(note.scorePractical) : 0;
      return (theory + practical) / 2 >= 10;
    });

  const operatorTypeName = validatedModules[0]?.module.operatorType?.name || session?.label || "Formation";

  return (
    <main className="min-h-screen bg-gray-200 p-8 print:bg-white print:p-0 flex flex-col items-center justify-center">
      <PrintDownloadButtons filename={`Certificat_KAGROM_${certificate.certificateNo}.pdf`} />
      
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
            
            {/* Absolute positioning for corners elements */}
            <div className="absolute left-0 top-0 ml-12 flex items-center gap-3">
              <Image src="/logo.png" alt="KAGROM" width={50} height={50} />
              <span className="text-[#c49b38] font-bold text-lg font-serif">KAGROM SARLU</span>
            </div>
            
            {/* Medal image */}
            <div className="absolute right-36 top-[-10px] w-20 h-20">
              <Image src="/medail.png" alt="Médaille" width={64} height={64} className="w-full h-full object-contain drop-shadow-lg" />
            </div>

            {/* Learner photo */}
            {learner.photoUrl ? (
              <div className="absolute right-0 top-[-20px] w-[110px] h-[130px] overflow-hidden border-2 border-gray-300 shadow-md">
                <img src={learner.photoUrl} alt="Learner" className="w-full h-full object-cover" />
              </div>
            ) : (
               <div className="absolute right-0 top-[-20px] w-[110px] h-[130px] border-2 border-gray-300 bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                  Photo
               </div>
            )}

            <h2 className="text-[#202b5d] text-4xl font-bold uppercase pt-6">CERTIFICAT</h2>
            
            {/* Gold Ribbon wrapping text */}
            <div className="mt-4 relative bg-[#c49b38] px-10 py-2 inline-block">
               {/* left chevron cut */}
               {/* <div className="absolute left-[-20px] top-0 w-0 h-0 border-t-[23px] border-t-transparent border-b-[23px] border-b-transparent border-r-[20px] border-r-[#c49b38]"></div> */}
               {/* right chevron cut */}
               {/* <div className="absolute right-[-20px] top-0 w-0 h-0 border-t-[23px] border-t-transparent border-b-[23px] border-b-transparent border-l-[20px] border-l-[#c49b38]"></div> */}
               <p className="text-[#112240] text-[15px] font-bold text-center leading-snug">
                 D'APTITUDE PROFESSIONNELLE <br/>
                 EN CONDUITE D'ENGINS DE CHANTIER OU MINIER
               </p>
            </div>
          </div>

          {/* Body Content */}
          <div className="w-full mt-4 max-w-[90%] space-y-4">
            <p className="text-[17px] text-[#202b5d] font-bold text-center">
              Nous soussignés, direction de KAGROM SARLU, certifions que:
            </p>
            
            <h3 className="text-center text-3xl font-bold text-[#202b5d] uppercase tracking-wide my-4">
              {learner.firstName} {learner.lastName}
            </h3>

            <div className="flex justify-between items-center text-[16px] font-bold text-[#202b5d] ">
              <div>
                <span className="underline decoration-[#202b5d]">Date et lieu de naissance :</span>
                <span className="ml-2 font-normal text-black">{dob} à {pob}</span>
              </div>
              <div>
                <span className="underline decoration-[#202b5d]">NATIONALITE :</span>
                <span className="ml-2 font-normal text-black uppercase">GUINEENNE</span>
              </div>
            </div>

            <div className="text-[16px] font-bold text-[#202b5d] mt-2">
              <span className="underline decoration-[#202b5d] uppercase">MATRICULE:</span>
              <span className="ml-2 font-normal text-black">{certificate.enrollment.learner.registrationNo}</span>
            </div>

            <div className="text-[16px] font-bold text-[#202b5d]  mt-6">
              A SUIVI AVEC SUCCÈS LA FORMATION PROFESSIONNELLE EN : 
               {validatedModules.length > 0
                  ? validatedModules.map(({ module }) => (
                      <span key={module.id} className="text-[#c49b38]"> {module.name.toUpperCase()}</span>
                    ))
                  : <span className="text-[#c49b38]">FORMATION</span>
                }
              <br/>
              <span className="underline decoration-[#202b5d]">OPTION:</span> {operatorTypeName.toUpperCase() || "PARTICIPANT"}
              {/* A SUIVI AVEC SUCCÈS LA FORMATION PROFESSIONNELLE EN <span className="text-[#c49b38]">{session?.label?.toUpperCase() || "FORMATION"}</span>,
              <br/>
              <span className="underline decoration-[#202b5d]">OPTION:</span> {session?.label?.toUpperCase() || "PARTICIPANT"} */}
            </div>
                
            {/* Divider */}
            <div className="relative mt-2 mb-2 flex items-center">
               {/* <span className="text-[#202b5d] font-bold text-lg underline uppercase pr-4 whitespace-nowrap">DETAIL DE LA FORMATION</span> */}
               <div className="w-full border-t-2 border-[#202b5d]"></div>
            </div>

            {/* details & footer area */}
            <div className="w-full flex justify-around relative mt-4">
              <div className="space-y-1 text-[15px] font-bold text-[#202b5d]">
                <div><span className="underline">Lieu de formation</span> : <span className="font-normal text-black">{location}</span></div>
                <div><span className="underline">Durée:</span> <span className="font-normal text-black">{duration}</span></div>
                <div>
                  <span className="underline">Du :</span>
                  <span className="font-normal text-black ml-1">{session?.startDate ? formatDate(session.startDate) : "............"}</span>
                  <span className="underline ml-3">Au </span>
                  <span className="font-normal text-black ml-1">{session?.endDate ? formatDate(session.endDate) : "............"}</span>
                </div>
                <div><span className="underline">Type:</span> <span className="font-normal text-black">{operatorTypeName}</span></div>
                <div><span className="underline">Mention:</span> <span className="font-normal text-black">{mention}</span></div>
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
            <p>KAGROM-SARLU RCCM:GN.TCC.2025.18254 Adresse : T6,Conakry,Guinée</p>
            <p>Tel:+224 612 50 36 48 / 663 22 31 31</p>
          </div>
        </div>
      </div>
    </main>
  );
}
