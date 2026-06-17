-- Add JSON/JSONB fields to InstitutionProfile (safe: IF NOT EXISTS)
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "rankings" JSONB;
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "benefits" JSONB;
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "hiringPartners" JSONB;
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "faq" JSONB;
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "admissionProcess" JSONB;
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "fees" JSONB;
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "degreeCertificate" JSONB;
ALTER TABLE "InstitutionProfile" ADD COLUMN IF NOT EXISTS "isPublished" BOOLEAN NOT NULL DEFAULT false;
