-- CreateTable
CREATE TABLE "StudyAbroadDestination" (
    "id" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,
    "fees" TEXT,
    "visaRequirements" TEXT,
    "scholarships" TEXT,
    "universities" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudyAbroadDestination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyAbroadProgram" (
    "id" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "universityName" TEXT NOT NULL,
    "programName" TEXT NOT NULL,
    "duration" TEXT,
    "fees" DOUBLE PRECISION,
    "description" TEXT,
    "requirements" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudyAbroadProgram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyAbroadLead" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "preferredDestination" TEXT,
    "currentEducation" TEXT,
    "targetExam" TEXT,
    "budget" TEXT,
    "interestedIn" TEXT,
    "preferredCountries" TEXT[],
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "userId" TEXT,
    "assignedTo" TEXT,
    "lastFollowUp" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudyAbroadLead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudyAbroadConversion" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "conversionType" TEXT NOT NULL,
    "destinationId" TEXT,
    "notes" TEXT,
    "conversionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudyAbroadConversion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StudyAbroadDestination_country_key" ON "StudyAbroadDestination"("country");

-- CreateIndex
CREATE INDEX "StudyAbroadLead_email_idx" ON "StudyAbroadLead"("email");

-- CreateIndex
CREATE INDEX "StudyAbroadLead_status_idx" ON "StudyAbroadLead"("status");

-- CreateIndex
CREATE INDEX "StudyAbroadLead_createdAt_idx" ON "StudyAbroadLead"("createdAt");

-- CreateIndex
CREATE INDEX "StudyAbroadConversion_leadId_idx" ON "StudyAbroadConversion"("leadId");

-- CreateIndex
CREATE INDEX "StudyAbroadConversion_destinationId_idx" ON "StudyAbroadConversion"("destinationId");

-- AddForeignKey
ALTER TABLE "StudyAbroadProgram" ADD CONSTRAINT "StudyAbroadProgram_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "StudyAbroadDestination"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyAbroadConversion" ADD CONSTRAINT "StudyAbroadConversion_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "StudyAbroadLead"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyAbroadConversion" ADD CONSTRAINT "StudyAbroadConversion_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "StudyAbroadDestination"("id") ON DELETE SET NULL ON UPDATE CASCADE;
