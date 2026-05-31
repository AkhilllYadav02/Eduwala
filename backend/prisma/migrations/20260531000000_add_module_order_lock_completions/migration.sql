-- Add orderNumber and isLocked to Module (safe: uses IF NOT EXISTS / column check)
ALTER TABLE "Module" ADD COLUMN IF NOT EXISTS "orderNumber" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Module" ADD COLUMN IF NOT EXISTS "isLocked" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable ModuleCompletion (idempotent)
CREATE TABLE IF NOT EXISTS "ModuleCompletion" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ModuleCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "ModuleCompletion_userId_moduleId_key" ON "ModuleCompletion"("userId", "moduleId");
CREATE INDEX IF NOT EXISTS "ModuleCompletion_userId_courseId_idx" ON "ModuleCompletion"("userId", "courseId");

-- AddForeignKey (safe: only add if constraint doesn't already exist)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ModuleCompletion_userId_fkey'
  ) THEN
    ALTER TABLE "ModuleCompletion" ADD CONSTRAINT "ModuleCompletion_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ModuleCompletion_moduleId_fkey'
  ) THEN
    ALTER TABLE "ModuleCompletion" ADD CONSTRAINT "ModuleCompletion_moduleId_fkey"
      FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ModuleCompletion_courseId_fkey'
  ) THEN
    ALTER TABLE "ModuleCompletion" ADD CONSTRAINT "ModuleCompletion_courseId_fkey"
      FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
