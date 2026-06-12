-- CreateTable
CREATE TABLE "CertificateEmployee" (
    "id" TEXT NOT NULL,
    "personalTrainingId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "certificateNo" TEXT NOT NULL,
    "verificationCode" TEXT NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CertificateEmployee_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CertificateEmployee_personalTrainingId_key" ON "CertificateEmployee"("personalTrainingId");

-- CreateIndex
CREATE UNIQUE INDEX "CertificateEmployee_certificateNo_key" ON "CertificateEmployee"("certificateNo");

-- CreateIndex
CREATE UNIQUE INDEX "CertificateEmployee_verificationCode_key" ON "CertificateEmployee"("verificationCode");

-- AddForeignKey
ALTER TABLE "CertificateEmployee" ADD CONSTRAINT "CertificateEmployee_personalTrainingId_fkey" FOREIGN KEY ("personalTrainingId") REFERENCES "PersonalTraining"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificateEmployee" ADD CONSTRAINT "CertificateEmployee_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;
