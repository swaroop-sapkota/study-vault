# Phase 4 SQL - User Ownership and RLS

Run the SQL in `supabase/migrations/phase4_rls_user_ownership.sql` in the Supabase SQL Editor.

## What the SQL Does

### 1. Add `user_id` columns

Each table gets a `user_id` column that references `auth.users(id)`:

- `subjects.user_id`
- `units.user_id`
- `chapters.user_id`
- `resources.user_id`

`ON DELETE CASCADE` means when a user is deleted, their rows are removed.

### 2. Backfill existing data (if any)

If you have rows created before auth, you must either:

- **Option A**: Assign them to a user, e.g. `UPDATE subjects SET user_id = 'your-user-uuid' WHERE user_id IS NULL;` and then backfill units/chapters/resources from their parent subject.
- **Option B**: Delete all data and start fresh.

Only set `user_id` to NOT NULL after backfill.

### 3. Enable RLS (Row Level Security)

RLS makes the database enforce that each query only sees and touches rows owned by the signed-in user.

### 4. Policies

Each table gets four policies:

- **SELECT**: `USING (auth.uid() = user_id)` — only rows where `user_id` equals the current user
- **INSERT**: `WITH CHECK (auth.uid() = user_id)` — inserts must use the current user’s `user_id`
- **UPDATE**: `USING` and `WITH CHECK` both require `auth.uid() = user_id`
- **DELETE**: `USING (auth.uid() = user_id)` — only delete your own rows

The app sends the user’s JWT with each request; Supabase sets `auth.uid()` from that JWT and applies these policies automatically.

### 5. Storage policies

File uploads use: `users/{userId}/subjects/{subjectId}/chapters/{chapterId}/{filename}`. In Supabase Storage for bucket `course-files`, add RLS policies so users can only INSERT/SELECT/UPDATE/DELETE objects whose path starts with `users/{auth.uid()}/`. Use `(storage.foldername(name))[2] = auth.uid()::text` (path segment index may vary).
