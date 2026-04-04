-- AlterTable
ALTER TABLE "User" ALTER COLUMN "credits" SET DEFAULT 20;

-- Update existing users who have 0 credits to 20
UPDATE "User" SET "credits" = 20 WHERE "credits" = 0;
