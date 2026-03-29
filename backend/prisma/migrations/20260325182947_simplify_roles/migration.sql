/*
  Warnings:

  - The values [SUPER_ADMIN,ACADEMIC_ADMIN,SALES_TEAM,SUPPORT_TEAM] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('STUDENT', 'ADMIN', 'MARKETING_MANAGER', 'INSTITUTION');
ALTER TABLE "Integration" ALTER COLUMN "visibleToRole" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TABLE "RolePermission" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TABLE "Integration" ALTER COLUMN "visibleToRole" TYPE "Role_new" USING ("visibleToRole"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "Role_old";
ALTER TABLE "Integration" ALTER COLUMN "visibleToRole" SET DEFAULT 'ADMIN';
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'STUDENT';
COMMIT;

-- AlterTable
ALTER TABLE "Integration" ALTER COLUMN "visibleToRole" SET DEFAULT 'ADMIN';
