-- Run this in Supabase SQL Editor to add optional per-test custom academy branding columns
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS "academyName"  TEXT,
  ADD COLUMN IF NOT EXISTS "academyLogo"  TEXT,
  ADD COLUMN IF NOT EXISTS "academyPhone" TEXT;
