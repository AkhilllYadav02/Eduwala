-- AlterTable
ALTER TABLE "TestResult" ADD COLUMN     "adminNote" TEXT,
ADD COLUMN     "recommendationStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "suggestedCourseId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "currentClass" TEXT,
ADD COLUMN     "medium" TEXT,
ADD COLUMN     "preferredLanguage" TEXT,
ADD COLUMN     "targetExam" TEXT;

-- AddForeignKey
ALTER TABLE "TestResult" ADD CONSTRAINT "TestResult_suggestedCourseId_fkey" FOREIGN KEY ("suggestedCourseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;
