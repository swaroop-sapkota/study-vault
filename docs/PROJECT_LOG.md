# Chemistry 1411 Course Library — Development Log

Developer documentation tracking implementation progress. Updated as features are added or changed.

---

## Project Overview

A personal course library web app for storing and organizing course materials (PDFs, slides, video playlists). Built for Chemistry 1411 initially, but structured to support multiple subjects. **Requires sign-in;** data is scoped per user.

- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend:** Supabase (PostgreSQL + Storage + Auth)
- **Main layout:** Fixed auth header, left sidebar (table of contents), main content area on the right, responsive design
- **Design:** Card-based UI, purple accent (`#7C3AED`), Geist fonts

---

## Phase 1 – Initial Dashboard

### Hardcoded Course Content

- **`app/data/course.ts`** — Original single-course structure using `Course` type (id, title, code, units, chapters). Chemistry 1411 with 3 units, 9 chapters, 3 resources per chapter (PDF, PowerPoint, YouTube).
- **`app/data/initial-data.ts`** — Subject-based structure with `Subject[]`, same Chemistry 1411 content.
- **`app/data/subjects.ts`** — Minimal subject list (id, slug, title, code, description).
- **`app/data/types.ts`** — Core types: `ResourceType`, `Resource`, `Chapter`, `Unit`, `Subject`. `Resource` includes `storagePath` for uploaded files.

### Sidebar Navigation

- **`app/components/Sidebar.tsx`** — Dark sidebar (`#1E1B4B`) with units sorted by `order`, chapters per unit, selection highlight, edit/add/delete actions, "Add unit" footer.
- **`UnitSection.tsx`**, **`ChapterListItem.tsx`** — Unit section and chapter list item (legacy/alternate).

### Chapter Display

- **`app/components/ChapterDetail.tsx`** — Main content: empty state, chapter title/description, Edit button, grid of resource cards.
- **`app/components/ResourceCard.tsx`** — Resource card: icon by type, title, description; for storage-backed PDF/PPT opens via **signed URL** on click; for links uses `<a>`.

---

## Phase 2 – Editable Structure

- **Subject CRUD:** SubjectForm, subject picker on home, ConfirmDeleteDialog.
- **Unit CRUD:** UnitForm, AddUnitForm.
- **Chapter CRUD:** ChapterForm (title, description, dynamic resources; PDF/PPT URL vs Upload).
- **Resource management:** Add/remove resources, four types (pdf, powerpoint, youtube, link); `syncChapterResourcesInSupabase`.
- **`app/lib/course-helpers.ts`**, **`app/lib/subject-helpers.ts`**, **`app/lib/id.ts`** — In-memory helpers and ID generation.

---

## Phase 3 – Supabase Integration

- **`app/lib/supabase.ts`** — Legacy singleton client (anon key); test page may still use it.
- **Tables:** `subjects`, `units`, `chapters`, `resources` (see Database Schema).
- **CRUD:** Subject and course operations in `supabase-subjects.ts` and `supabase-course.ts` (now take `SupabaseClient` and `userId` — see Phase 4).
- **File upload:** `storage-helpers.ts` — upload path and access method updated in Phase 4 (private bucket, signed URLs).

---

## Phase 4 – Authentication & User Ownership

### Authentication

- **Supabase Auth:** Email/password sign-in and sign-up.
- **`app/login/page.tsx`** — Sign-in form; redirect query param for post-login redirect.
- **`app/signup/page.tsx`** — Sign-up form; "Check your email to confirm" message.
- **`middleware.ts`** — Uses `@supabase/ssr` `createServerClient` to refresh session. Protects `/` and `/courses/*`; redirects unauthenticated users to `/login?redirect=...`. Redirects authenticated users away from `/login` and `/signup`.
- **`app/components/AuthHeader.tsx`** — Fixed header: "Course Library" link, user email, Sign out; on auth pages shows Sign up / Sign in links. Subscribes to `onAuthStateChange`.
- **`app/layout.tsx`** — Wraps app with `AuthHeader` and `main.pt-14`; then `AppProvider`.

### Supabase Client Split

- **`app/lib/supabase/client.ts`** — `createBrowserClient` for Client Components; cookies for session.
- **`app/lib/supabase/server.ts`** — `createServerClient` with Next.js cookies for Server Components and Route Handlers.
- All app CRUD and fetch use the client from `supabase/client` and pass it into lib functions along with `userId`.

### User-Scoped Data & RLS

- **Migration:** `supabase/migrations/phase4_rls_user_ownership.sql` — Adds `user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE` to `subjects`, `units`, `chapters`, `resources`. Enables RLS; policies: SELECT/INSERT/UPDATE/DELETE only where `auth.uid() = user_id`.
- **Docs:** `docs/PHASE4_SQL.md` — Describes migration, backfill options, and storage RLS.
- **CRUD API change:** All subject and course functions now take `(supabase: SupabaseClient, userId: string, ...)`. Inserts set `user_id`; reads/updates/deletes filter by `user_id` (and RLS enforces).
- **Slug uniqueness:** Slug is unique **per user** via `resolveUniqueSlug` in `supabase-subjects.ts` (e.g. each user can have `chem-1411`).

### AppContext & Course Page with Auth

- **AppContext:** Uses `createClient()` from `supabase/client`. `reloadSubjects` calls `supabase.auth.getUser()` then `fetchSubjectsFromSupabase(supabase, user.id)`. `addSubject` / `updateSubject` / `removeSubject` get user and pass `supabase`, `user.id`. `onAuthStateChange` clears subjects on sign out and reloads on user change. Exposes `reloadSubjects`.
- **Course page:** Holds `const [supabase] = useState(() => createClient())`. `reloadSubject` gets user, then `fetchSubjectBySlugFromSupabase(supabase, user.id, slug)`. All unit/chapter/resource handlers get user and call course lib with `(supabase, user.id, ...)`. `onAuthStateChange` clears subject on sign out. Shows "Not signed in" when no user.

### Sample Course API

- **POST `/api/create-sample-course`** — Requires auth (401 if not signed in). Uses server Supabase client; calls `createSampleCourse(supabase, user.id)`.
- **`app/lib/create-sample-course.ts`** — Idempotent: if a subject with code `COURSE 101`, title `Sample Course`, and matching `user_id` exists, returns success without duplicate. Otherwise creates a Sample Course subject, 3 units, 6 chapters, and placeholder resources (PDF, PPT, YouTube) per chapter. Uses `insertSubjectToSupabase`, `addUnitToSupabase`, `addChapterToSupabase`, `addResourceToSupabase` with `userId`.

### Storage: Private Bucket & Signed URLs

- **Path:** `users/{userId}/subjects/{subjectId}/chapters/{chapterId}/{safeFilename}` — RLS allows access only when path starts with `users/{auth.uid()}/`.
- **`app/lib/storage-helpers.ts`** — `uploadCourseFile` now takes `userId`; uses `buildUploadPath(userId, ...)`; returns `{ storage_path, url: "#" }` (no public URL stored). `getCourseFileSignedUrl(storage_path, expiresIn)` creates short-lived signed URL (default 300s). `getCourseFilePublicUrl` kept for optional public bucket use.
- **ResourceCard:** For PDF/PPT with `storagePath`, renders a button; on click calls `getCourseFileSignedUrl(resource.storagePath)` and opens in new tab. Shows "Opening…" and error message on failure.
- **prepareResourcesForSave:** Passes `userId` into `uploadCourseFile`; for existing uploads keeps `storagePath`, sets `url: "#"`; no longer writes public URL to DB for private files.

### Error Logging

- **`app/lib/supabase-error.ts`** — `logSupabaseError(prefix, error)` for structured console logs; `formatSupabaseErrorForUser(error)` for user-facing messages.

---

## Current Architecture

### Frontend Structure

```
app/
├── page.tsx                    # Home: subject picker (protected)
├── layout.tsx                  # Root layout, AuthHeader, AppProvider, fonts
├── globals.css
├── login/page.tsx              # Sign in
├── signup/page.tsx             # Sign up
├── courses/[slug]/page.tsx    # Course dashboard (protected)
├── test-supabase/page.tsx      # Supabase connectivity test
├── api/
│   └── create-sample-course/route.ts   # POST sample course starter for current user
├── components/
│   ├── AuthHeader.tsx          # Fixed header: branding, user, sign out
│   ├── Sidebar.tsx
│   ├── ChapterDetail.tsx
│   ├── ChapterForm.tsx
│   ├── ResourceCard.tsx        # Signed URL open for storage-backed PDF/PPT
│   ├── UnitForm.tsx, AddUnitForm.tsx, SubjectForm.tsx
│   ├── UnitSection.tsx, ChapterListItem.tsx
│   └── ConfirmDeleteDialog.tsx
├── context/AppContext.tsx     # subjects + CRUD; uses supabase client + auth
├── data/                       # types, course, initial-data, subjects
└── lib/
    ├── supabase/
    │   ├── client.ts           # createBrowserClient
    │   └── server.ts           # createServerClient (cookies)
    ├── supabase.ts             # Legacy singleton (e.g. test page)
    ├── supabase-subjects.ts    # Subject CRUD (supabase, userId, ...)
    ├── supabase-course.ts      # Unit/Chapter/Resource CRUD + fetch (supabase, userId, ...)
    ├── storage-helpers.ts      # uploadCourseFile(userId,...), getCourseFileSignedUrl
    ├── create-sample-course.ts   # Idempotent sample course starter
    ├── supabase-error.ts       # logSupabaseError, formatSupabaseErrorForUser
    ├── course-helpers.ts, subject-helpers.ts, id.ts, cn.ts
```

**Root:** `middleware.ts` — session refresh, route protection.

### State Management

- **AppContext:** Single Supabase client (useState). Subjects loaded when user is present; cleared on sign out. All mutations pass `(supabase, user.id)`.
- **Course page:** Own Supabase client. Subject loaded by `(slug, user.id)`; cleared when user is null or on sign out. Modal state local.

### Data Flow

1. **Auth:** Middleware ensures only signed-in users reach `/` and `/courses/*`. AppContext and course page get user via `supabase.auth.getUser()` and pass `userId` into all Supabase lib calls.
2. **Home:** `fetchSubjectsFromSupabase(supabase, user.id)` → subject cards → `/courses/[slug]`.
3. **Course:** `fetchSubjectBySlugFromSupabase(supabase, user.id, slug)` → hydrated subject; all CRUD includes `user_id` and uses passed-in client.
4. **Storage:** Upload uses `users/{userId}/...` path; access via `getCourseFileSignedUrl` in ResourceCard.

---

## Database Schema

All tables have **user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE**. RLS enabled; policies restrict to `auth.uid() = user_id`.

### subjects

| Column       | Type   | Notes                          |
|-------------|--------|--------------------------------|
| id          | uuid   | PK                             |
| user_id     | uuid   | FK → auth.users                |
| slug        | text   | Unique per user (resolveUniqueSlug) |
| code        | text   | e.g. "CHEM 1411"               |
| title       | text   |                                |
| description | text   | Optional                       |

### units

| Column       | Type   | Notes         |
|-------------|--------|---------------|
| id          | uuid   | PK            |
| user_id     | uuid   | FK → auth.users |
| subject_id  | uuid   | FK → subjects |
| title       | text   |               |
| description | text   |               |
| order       | int    | Sort order    |

### chapters

| Column       | Type   | Notes         |
|-------------|--------|---------------|
| id          | uuid   | PK            |
| user_id     | uuid   | FK → auth.users |
| subject_id  | uuid   | FK → subjects |
| unit_id     | uuid   | FK → units    |
| title       | text   |               |
| description | text   |               |
| order       | int    | Sort order    |

### resources

| Column       | Type   | Notes                      |
|-------------|--------|----------------------------|
| id          | uuid   | PK                         |
| user_id     | uuid   | FK → auth.users            |
| chapter_id  | uuid   | FK → chapters              |
| type        | text   | pdf, powerpoint, youtube, link |
| title       | text   |                            |
| url         | text   | External link or "#" for storage-backed |
| description | text   | Optional                   |
| storage_path| text   | Path in `course-files` (users/...) |

---

## Storage Implementation

- **Bucket:** `course-files` — **private**; access via signed URLs.
- **Path:** `users/{userId}/subjects/{subjectId}/chapters/{chapterId}/{safeFilename}`. RLS must allow INSERT/SELECT (and if needed UPDATE/DELETE) only when path starts with `users/{auth.uid()}/`.
- **Upload:** `uploadCourseFile({ userId, subjectId, chapterId, file })`; returns `storage_path` and `url: "#"`.
- **Access:** `getCourseFileSignedUrl(storage_path, expiresIn)` — default 300s; used by ResourceCard when opening PDF/PPT.
- **Public URL:** `getCourseFilePublicUrl` still available for a public bucket if switched later.

---

## Technical Notes

- **Routing:** `/`, `/login`, `/signup`, `/courses/[slug]`; middleware protects `/` and `/courses/*`.
- **Responsive:** Auth header full width; sidebar hidden on small screens; chapter dropdown on mobile.
- **IDs:** UUIDs in DB; client temp IDs via `generateId(prefix)`; sync uses `isUuid()` to decide update vs insert.
- **Styling:** Tailwind, `cn()`, accent `#7C3AED`, sidebar `#1E1B4B`.
- **Deletion:** Subject/unit/chapter delete; RLS and `user_id` ensure only own data. Storage RLS should align with row ownership.

---

## Changelog

_Entries are chronological (newest last)._

| Date       | Feature Added | Files Modified | Description |
|------------|---------------|----------------|-------------|
| 2025-03-14 | Phase 4 – Auth & RLS | middleware.ts, app/layout.tsx, app/login/page.tsx, app/signup/page.tsx, app/components/AuthHeader.tsx, app/lib/supabase/client.ts, app/lib/supabase/server.ts, app/context/AppContext.tsx, app/courses/[slug]/page.tsx, app/lib/supabase-subjects.ts, app/lib/supabase-course.ts, app/lib/storage-helpers.ts, app/components/ResourceCard.tsx, app/lib/create-sample-course.ts, app/api/create-sample-course/route.ts, app/lib/supabase-error.ts, supabase/migrations/phase4_rls_user_ownership.sql, docs/PHASE4_SQL.md | Authentication (login/signup), route protection, Supabase client split, user_id on all tables and RLS, per-user slug uniqueness, private storage with signed URLs, sample course starter API. |
