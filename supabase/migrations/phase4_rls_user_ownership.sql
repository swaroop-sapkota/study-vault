-- Phase 4: User ownership and RLS
-- Run this in the Supabase SQL Editor
-- If policies already exist, drop them first or run on a fresh project

-- Optional: ensure slug is unique per user (allows each user to have chem-1411)
-- DROP INDEX IF EXISTS subjects_slug_key;  -- if you had UNIQUE(slug)
-- CREATE UNIQUE INDEX IF NOT EXISTS subjects_slug_user_id_key ON subjects(slug, user_id);
-- Ensure auth.users exists (Supabase Auth creates it)

-- 1. Add user_id columns
ALTER TABLE subjects
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE units
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE chapters
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE resources
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Backfill existing rows (optional: only if you have pre-auth data)
-- If all rows should belong to a specific user, set that user's id:
-- UPDATE subjects SET user_id = 'YOUR_USER_UUID' WHERE user_id IS NULL;
-- UPDATE units SET user_id = (SELECT user_id FROM subjects WHERE subjects.id = units.subject_id);
-- etc.
-- If you prefer to delete pre-auth data:
-- DELETE FROM resources; DELETE FROM chapters; DELETE FROM units; DELETE FROM subjects;

-- 3. Make user_id NOT NULL (run only after backfill)
ALTER TABLE subjects
  ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE units
  ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE chapters
  ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE resources
  ALTER COLUMN user_id SET NOT NULL;

-- 4. Enable RLS on all tables
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

-- 5. Policies: subjects
CREATE POLICY "Users can select own subjects"
  ON subjects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subjects"
  ON subjects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subjects"
  ON subjects FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own subjects"
  ON subjects FOR DELETE
  USING (auth.uid() = user_id);

-- 6. Policies: units
CREATE POLICY "Users can select own units"
  ON units FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own units"
  ON units FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own units"
  ON units FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own units"
  ON units FOR DELETE
  USING (auth.uid() = user_id);

-- 7. Policies: chapters
CREATE POLICY "Users can select own chapters"
  ON chapters FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chapters"
  ON chapters FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own chapters"
  ON chapters FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own chapters"
  ON chapters FOR DELETE
  USING (auth.uid() = user_id);

-- 8. Policies: resources
CREATE POLICY "Users can select own resources"
  ON resources FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resources"
  ON resources FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resources"
  ON resources FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own resources"
  ON resources FOR DELETE
  USING (auth.uid() = user_id);
