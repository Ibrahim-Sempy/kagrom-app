/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PrintDownloadButtons } from "@/components/PrintDownloadButtons";

export default async function BadgePrintPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const { enrollmentId } = await params;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      learner: true,
      Session: true,
    },
  });

  if (!enrollment) notFound();

  // Numéro de session : position dans la liste ordonnée par date de création
  const allSessions = await prisma.session.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  const sessionNumber =
    allSessions.findIndex((s) => s.id === enrollment.SessionId) + 1 || 1;

  const learner = enrollment.learner;
  const fullName = `${learner.firstName} ${learner.lastName}`;
  const occupation = learner.occupation || enrollment.Session?.label || "Apprenant";

  return (
    <main
      className="min-h-screen bg-[#888] p-8 print:bg-white print:p-0 flex flex-col items-center justify-center"
      style={{ fontFamily: "Trebuchet MS, Arial, sans-serif" }}
    >
      <PrintDownloadButtons filename={`Badge_KAGROM_${learner.registrationNo}.pdf`} />

      {/* ── BADGE: 380 × 600px ─────────────────────────────────────── */}
      <div
        className="relative mt-10 print:mt-0 overflow-hidden shadow-2xl print:shadow-none"
        style={{
          width: "380px",
          height: "600px",
          background: "#f0ebe0",
        }}
      >
        {/* ══ SECTION HAUTE – FOND CRÈME ══ */}
        <div
          className="relative z-20"
          style={{ paddingTop: "26px", paddingLeft: "20px", paddingRight: "20px" }}
        >
          {/* Logo + Nom entreprise */}
          <div className="flex items-center gap-3">
            <div
              style={{
                width: "58px",
                height: "58px",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid #ddd",
                padding: "4px",
                flexShrink: 0,
              }}
            >
              <Image src="/kagrom-mark.svg" alt="KAGROM" width={48} height={48} />
            </div>
            <h1
              className="font-bold"
              style={{ fontSize: "26px", color: "#4f7f3d", lineHeight: "1" }}
            >
              KAGROM SARLU
            </h1>
          </div>

          {/* Sous-titre formation */}
          <p
            className="text-center font-bold uppercase"
            style={{
              fontSize: "13px",
              color: "#4f7f3d",
              marginTop: "12px",
              lineHeight: "1.4",
            }}
          >
            FORMATION PROFESSIONNELLE EN
            <br />
            CONDUITE D'ENGINS LOURD
          </p>
        </div>

        {/* ══ BANDE ORANGE DIAGONALE ══ */}
        <div
          className="absolute"
          style={{
            top: "128px",
            left: "-80px",
            width: "560px",
            height: "195px",
            background: "#c8872a",
            transform: "rotate(-14deg)",
            transformOrigin: "top right",
            zIndex: 1,
          }}
        />

        {/* ══ SÉPARATEUR BLANC 1 ══ */}
        <div
          className="absolute"
          style={{
            top: "155px",
            left: "-80px",
            width: "560px",
            height: "5px",
            background: "white",
            transform: "rotate(-14deg)",
            transformOrigin: "top right",
            zIndex: 2,
          }}
        />

        {/* ══ BANDE VERTE DIAGONALE ══ */}
        <div
          className="absolute"
          style={{
            top: "196px",
            left: "-80px",
            width: "560px",
            height: "310px",
            background: "#4f7f3d",
            transform: "rotate(-3deg)",
            transformOrigin: "top left",
            zIndex: 1,
          }}
        />

        {/* ══ SÉPARATEUR BLANC 2 ══ */}
        <div
          className="absolute"
          style={{
            top: "213px",
            left: "-80px",
            width: "560px",
            height: "5px",
            background: "white",
            transform: "rotate(-3deg)",
            transformOrigin: "top left",
            zIndex: 2,
          }}
        />

        {/* ══ PHOTO CIRCULAIRE ══ */}
        <div
          className="absolute z-10"
          style={{
            top: "148px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "174px",
            height: "174px",
            borderRadius: "50%",
            border: "6px solid white",
            overflow: "hidden",
            background: "#e0d8c8",
            boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
          }}
        >
          {learner.photoUrl ? (
            <img
              src={learner.photoUrl}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center font-bold uppercase"
              style={{ fontSize: "36px", color: "#888", background: "#e8e3d8" }}
            >
              {learner.firstName[0]}
              {learner.lastName[0]}
            </div>
          )}
        </div>

        {/* ══ BLOC NOM (fond vert foncé) ══ */}
        <div
          className="absolute z-10 w-full text-center"
          style={{ top: "354px", background: "#395b2c", padding: "14px 16px 12px" }}
        >
          <h2
            className="font-bold text-white"
            style={{ fontSize: "28px", lineHeight: "1.1" }}
          >
            {learner.firstName}{" "}
            <span style={{ textTransform: "uppercase" }}>{learner.lastName}</span>
          </h2>
          <p
            style={{ fontSize: "16px", color: "#e8d5a3", fontWeight: 500, marginTop: "3px" }}
          >
            {occupation}
          </p>
        </div>

        {/* ══ SECTION INFO BAS ══ */}
        <div
          className="absolute w-full"
          style={{
            top: "444px",
            bottom: 0,
            background: "#f0ebe0",
            zIndex: 10,
            padding: "16px 28px 14px",
          }}
        >
          <div style={{ lineHeight: "1.75" }}>
            <p
              className="font-bold"
              style={{ fontSize: "14.5px", color: "#c8872a" }}
            >
              Type : {enrollment.Session?.label || "Formation"}
            </p>
            <p
              className="font-bold"
              style={{ fontSize: "14.5px", color: "#c8872a" }}
            >
              Matricule : {learner.registrationNo}
            </p>
            <p
              className="font-bold"
              style={{ fontSize: "14.5px", color: "#c8872a" }}
            >
              Session : {sessionNumber}
            </p>
          </div>

          {/* Séparateur pointillé */}
          <div
            style={{
              borderTop: "2px dashed #c8872a",
              opacity: 0.5,
              margin: "10px 0 8px",
            }}
          />

          <p
            className="font-bold"
            style={{ fontSize: "15px", color: "#c8872a" }}
          >
            Tel: {learner.phone}
          </p>
        </div>
      </div>
    </main>
  );
}
