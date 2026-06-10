-- Add nullable description to Module for short module summaries
ALTER TABLE "Module" ADD COLUMN IF NOT EXISTS "description" TEXT;
