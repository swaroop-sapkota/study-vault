# Architecture

Technical documentation for the Chemistry 1411 Course Library app. Describes how the project is built and how its parts interact.

---

## 1. Project Purpose

### What the App Does

The app is a **personal course library** for storing and organizing course materials. Users can:

- Browse subjects (e.g., CHEM 1411)
- View units and chapters within each subject
- Attach resources to chapters: PDFs, PowerPoints, YouTube playlists, and generic links
- Upload PDF/PPT files or use external URLs
- Create, edit, and delete subjects, units, chapters, and resources

### Current Scope

- **Primary use case:** Chemistry 1411 course library
- **Data model:** Multi-subject (can have multiple subjects; each subject has units → chapters → resources)
- **No authentication:** Single-user, anonymous access
- **Backend:** Supabase (PostgreSQL + Storage)

### Intended Usage

Students and instructors can store and retrieve course materials (lecture slides, notes, videos) organized by unit and chapter. The app is designed for personal or classroom use.

---

## 2. Frontend Architecture

### Main App Structure

```
app/
├── page.tsx              # Home: subject picker
├── layout.tsx            # Root layout, fonts, AppProvider
├── globals.css
├── courses/[slug]/page.tsx   # Course dashboard
├── test-supabase/page.tsx    # Supabase connectivity test
├── components/           # UI components
├── context/              # React context (AppContext)
├── data/                 # Types, initial/mock data
└── lib/                  # Supabase, helpers, utils
```

- **Framework:** Next.js 16 with App Router
- **Routing:** Static `/` (home), dynamic `/courses/[slug]` (course by slug)
- **All pages are client components** (`"use client"`) for interactivity

### Page Layout

**Home (`/`):**

- Centered layout, light background (`#F9FAFB`)
- Header: "Course Library", "Choose a subject"
- Subject cards in a responsive grid (1–2 columns)
- Add subject button (dashed card)
- Modals: SubjectForm, ConfirmDeleteDialog

**Course (`/courses/[slug]`):**

- Two-column layout: sidebar (left) + main content (right)
- Header: "Back to subjects", subject code, title, short description
- Mobile: sidebar hidden (`hidden md:block`); chapter selector dropdown shown instead
- Loading and error states handled

### Sidebar / Content Layout

| Breakpoint | Sidebar | Main Content |
|------------|---------|--------------|
| Desktop (md+) | Fixed 72 (18rem), sticky, scrollable | Flex-1, padding |
| Mobile | Hidden | Full width; chapter dropdown at top |

**Sidebar (`Sidebar.tsx`):**

- Dark background (`#1E1B4B`)
- "Table of contents" header
- Units sorted by `order`
- Chapters per unit with selection highlight
- CRUD actions on hover (edit, add chapter, delete) for units and chapters
- "Add unit" footer button

**Main content:**

- `ChapterDetail` shows selected chapter (title, description, resource cards)
- Empty state when no chapter selected
- Edit chapter button in header when chapter is selected

### Component Organization

- **Page-level:** `page.tsx` (home), `courses/[slug]/page.tsx` (course)
- **Layout:** `Sidebar`, `ChapterDetail` (layout and content)
- **Forms:** `SubjectForm`, `UnitForm`, `AddUnitForm`, `ChapterForm` (modal dialogs)
- **Shared UI:** `ResourceCard`, `ConfirmDeleteDialog`, `ChapterListItem`, `UnitSection`
- **Utilities:** `cn` (className merge) in `lib/cn.ts`

### Reusable UI Patterns

- **Modal dialogs:** Fixed overlay + centered card, `aria-modal`, backdrop click to cancel
- **Forms:** Label + input/textarea, validation, primary/cancel buttons
- **Cards:** Border, rounded corners, hover effects, optional icon
- **Accent color:** `#7C3AED` (purple) for links, buttons, highlights

---

## 3. State Management

### Context Providers

**AppProvider** (in `layout.tsx`):

- Wraps the entire app
- Holds `subjects: Subject[]` (from Supabase)
- Exposes `addSubject`, `updateSubject`, `removeSubject`
- On mount: fetches subjects via `fetchSubjectsFromSupabase`
- After each mutation: `reloadSubjects()` to refresh list

Subject list is the only global shared state. Course data (units, chapters, resources) is **not** in context.

### Hooks Used

- **`useApp()`** — `subjects`, `addSubject`, `updateSubject`, `removeSubject` (from AppContext)
- **`useParams()`** — `slug` for course route
- **`useState`** — local state on both pages
- **`useEffect`** — fetch subjects (AppContext), fetch course (CoursePage)
- **`useCallback`** / **`useMemo`** — stable handlers and derived data (e.g. `chaptersById`)

### Local vs Shared State

| State | Scope | Location |
|-------|-------|----------|
| subjects | Global | AppContext |
| subject (hydrated course) | Course page | `useState` |
| selectedChapterId | Course page | `useState` |
| Modal states (form open, edit target, delete target) | Page | `useState` |
| Form fields (title, description, etc.) | Component | `useState` in each form |

### How Data Is Fetched and Updated

1. **Subjects:** Fetched in `AppContext` on mount; refetched after add/update/delete.
2. **Course:** Fetched in `useEffect` when `slug` changes; refetched after any course CRUD.
3. **No caching:** Each mutation triggers a full reload of the affected data.
4. **No optimistic updates:** UI updates only after successful API calls.

---

## 4. Data Model

### Entities

**Subject**

- `id`, `slug`, `code`, `title`, `description`
- `units: Unit[]`, `chapters: Chapter[]` (hydrated for display)

**Unit**

- `id`, `title`, `description`, `order`
- `chapterIds: string[]` (references to chapters)

**Chapter**

- `id`, `title`, `description`, `unitId`
- `resources: Resource[]`

**Resource**

- `id`, `type`, `title`, `url`, `description?`, `storagePath?`
- `type`: `"pdf" | "powerpoint" | "youtube" | "link"`

### Relationships

```
Subject 1 ──* Unit
Subject 1 ──* Chapter
Unit 1 ──* Chapter (via chapter.unitId)
Chapter 1 ──* Resource
```

- Subject owns units and chapters.
- Unit does not own chapters; chapters reference unit via `unitId`.
- On hydrate, `unit.chapterIds` is built from chapters by `unitId`.

### Ordering Logic

- **Units:** `order` (integer); sorted ascending in sidebar and elsewhere.
- **Chapters:** `order` in DB; frontend sorts by unit order, then chapter order.
- **Resources:** Sorted by `title` when fetched; no explicit `order` in UI.

---

## 5. Backend / Database Integration

### Supabase Client Setup

**`app/lib/supabase.ts`:**

- Creates client with `createClient(supabaseUrl, supabaseAnonKey)`
- Requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Single client instance, no auth configuration

### Database Connection Flow

- Client initialized at module load
- All calls are direct from the browser (no API routes)
- No server-side Supabase usage in the current codebase

### Tables Used

| Table | Columns | Purpose |
|-------|---------|---------|
| `subjects` | id, slug, code, title, description | Course metadata |
| `units` | id, subject_id, title, description, order | Units within a subject |
| `chapters` | id, subject_id, unit_id, title, description, order | Chapters within units |
| `resources` | id, chapter_id, type, title, url, description, storage_path | Links and file references |

- All primary keys are UUIDs (Supabase default).
- Foreign keys: `subject_id`, `unit_id`, `chapter_id`.

### CRUD Flow

**Subjects** (`lib/supabase-subjects.ts`):

- `fetchSubjectsFromSupabase()` → `select * from subjects order by code`
- `insertSubjectToSupabase` → insert; slug derived from code
- `updateSubjectInSupabase` → update by id; slug updated when code changes
- `removeSubjectFromSupabase` → delete by id

**Units, Chapters, Resources** (`lib/supabase-course.ts`):

- Add: `addUnitToSupabase`, `addChapterToSupabase`, `addResourceToSupabase`
- Update: `updateUnitInSupabase`, `updateChapterInSupabase`, `updateResourceInSupabase`
- Delete: `removeUnitFromSupabase`, `removeChapterFromSupabase`, `removeResourceFromSupabase`
- Sync: `syncChapterResourcesInSupabase` — diffs current vs new resources, updates/inserts/deletes as needed

**Full course load:**

- `fetchSubjectBySlugFromSupabase(slug)` — fetches subject, units, chapters, resources; assembles a hydrated `Subject` in memory

### Frontend Actions → Database Operations

| User Action | Frontend | Supabase |
|-------------|----------|----------|
| Add subject | `addSubject` | `insertSubjectToSupabase` |
| Edit subject | `updateSubject` | `updateSubjectInSupabase` |
| Delete subject | `removeSubject` | `removeSubjectFromSupabase` |
| Add unit | `handleAddUnit` | `addUnitToSupabase` |
| Edit unit | `handleEditUnit` | `updateUnitInSupabase` |
| Delete unit | `handleDeleteUnit` | `removeUnitFromSupabase` |
| Add chapter | `handleAddChapter` | `addChapterToSupabase` + `syncChapterResourcesInSupabase` |
| Edit chapter | `handleEditChapter` | `updateChapterInSupabase` + `syncChapterResourcesInSupabase` |
| Delete chapter | `handleDeleteChapter` | `removeChapterFromSupabase` |

---

## 6. File Storage Architecture

### Upload Flow

1. User selects PDF/PPT in ChapterForm (URL vs Upload mode).
2. File stored in component state (`resourceFiles[resourceId]`).
3. On save, `prepareResourcesForSave` runs before `syncChapterResourcesInSupabase`.
4. For each resource with `mode === "upload"` and a selected file:
   - `uploadCourseFile({ subjectId, chapterId, file })` is called.
   - Returns `{ storage_path, url }`; both saved to the resource.

### Storage Bucket

- **Bucket name:** `course-files`
- **Path format:** `subjects/{subjectId}/chapters/{chapterId}/{safeFilename}`
- **Filename sanitization:** `/[^a-zA-Z0-9._-]/g` replaced with `_`
- **Upsert:** `upsert: true` — same path overwrites existing file

### URL Handling

- **Public URLs:** `supabase.storage.from("course-files").getPublicUrl(path)` — no signed URLs
- **Assumption:** Bucket is public so URLs work directly
- **Fallback:** If `url` is missing but `storagePath` exists, `getCourseFilePublicUrl(storagePath)` is used to reconstruct the public URL

### Attaching Files to Resources

- `resources` table has `storage_path` and `url`.
- On upload: both are set.
- For external links: `storagePath` is cleared, only `url` is used.
- Resource types `pdf` and `powerpoint` support upload; `youtube` and `link` use URL only.

---

## 7. Data Flow

### Creating a Unit

1. User clicks "Add unit" in sidebar.
2. `UnitForm` opens (mode `add`).
3. User enters title/description, submits.
4. `handleAddUnit` runs:
   - `order = max(existing unit orders) + 1`
   - `addUnitToSupabase({ subjectId, title, description, order })`
   - `reloadSubject({ keepSelected: true })`
   - Modal closes.
5. `reloadSubject` fetches subject + units + chapters + resources and updates `subject` state.

### Editing a Chapter

1. User clicks Edit on chapter (sidebar or ChapterDetail).
2. `ChapterForm` opens (mode `edit`) with existing chapter data.
3. User edits title, description, resources (URL or upload).
4. User submits.
5. `handleEditChapter` runs:
   - `updateChapterInSupabase({ chapterId, title, description })`
   - `prepareResourcesForSave` (uploads new files, keeps existing uploads, fixes URLs)
   - `syncChapterResourcesInSupabase({ chapterId, resources })`
   - `reloadSubject({ keepSelected: true })`
   - Modal closes.

### Uploading a File

1. In ChapterForm, user selects Upload for a PDF/PPT resource and picks a file.
2. File stored in `resourceFiles[resourceId]`.
3. On save, `prepareResourcesForSave`:
   - For that resource: `uploadCourseFile({ subjectId, chapterId, file })`
   - Supabase Storage stores the file and returns `storage_path` and `url`
   - Resource object gets `url` and `storagePath`
   - `syncChapterResourcesInSupabase` persists them to `resources` table.

### Loading Course Data on Refresh

1. User navigates to `/courses/chem-1411` or refreshes.
2. `useEffect` runs when `slug` changes.
3. `reloadSubject` calls `fetchSubjectBySlugFromSupabase(slug)`.
4. Supabase queries: subject by slug; units by subject_id; chapters by subject_id; resources by chapter_ids.
5. Frontend assembles `Subject` with nested `units` and `chapters` and sets `subject` state.
6. `selectedChapterId` set to first chapter of first unit (or preserved if still valid).
7. Sidebar and ChapterDetail re-render with new data.

---

## 8. Key Components and Responsibilities

| File | Responsibility |
|------|----------------|
| `app/page.tsx` | Subject picker; renders subject cards, Add subject; opens SubjectForm, ConfirmDeleteDialog; uses `useApp()` |
| `app/courses/[slug]/page.tsx` | Course dashboard; fetches subject by slug; renders Sidebar + ChapterDetail; handles all unit/chapter CRUD; mobile chapter dropdown; modals (UnitForm, ChapterForm, ConfirmDeleteDialog) |
| `app/layout.tsx` | Root layout; Geist fonts; AppProvider; metadata |
| `app/context/AppContext.tsx` | Subject state; fetch on mount; add/update/remove subject; `useApp` hook |
| `app/components/Sidebar.tsx` | ToC; units (sorted by order); chapters with selection; CRUD actions; Add unit |
| `app/components/ChapterDetail.tsx` | Selected chapter content; title, description; resource grid; Edit button; empty state |
| `app/components/ChapterForm.tsx` | Add/Edit chapter; title, description; dynamic resources (add, remove, type); URL vs Upload for PDF/PPT; validation; `ChapterFormData` |
| `app/components/ResourceCard.tsx` | Display resource; icon by type; title, description; link or placeholder |
| `app/components/UnitForm.tsx` | Add/Edit unit; title, description |
| `app/components/SubjectForm.tsx` | Add/Edit subject; code, title, description |
| `app/components/ConfirmDeleteDialog.tsx` | Reusable confirmation modal; title, message, Cancel/Delete |
| `app/lib/supabase.ts` | Supabase client singleton |
| `app/lib/supabase-subjects.ts` | Subject CRUD against `subjects` table |
| `app/lib/supabase-course.ts` | Unit/chapter/resource CRUD; `fetchSubjectBySlugFromSupabase`; `syncChapterResourcesInSupabase` |
| `app/lib/storage-helpers.ts` | `uploadCourseFile`, `getCourseFilePublicUrl` |
| `app/data/types.ts` | `ResourceType`, `Resource`, `Chapter`, `Unit`, `Subject` interfaces |

---

## 9. Current Limitations

### Incomplete Features

- **No authentication** — anyone with the URL can access and mutate data
- **No reordering** — unit/chapter order cannot be changed via drag-and-drop
- **No search** — no way to find chapters/resources by keyword
- **No semester/filter** — no grouping by semester or term
- **No dark mode** — only light theme

### Known Weak Points

- **Console logging** — `console.log` used for debugging; should be removed or gated
- **Error handling** — basic; no user-facing error toasts or retry
- **No loading states on mutations** — forms show "Saving..." but no skeleton/loading for list updates
- **subject-helpers / course-helpers** — in-memory helpers exist but are mostly unused; Supabase is the source of truth
- **AddUnitForm** — exists alongside UnitForm; possible duplication

### Technical Debt

- **Course page size** — `courses/[slug]/page.tsx` is large; `prepareResourcesForSave` could move to a lib
- **Duplicate type definitions** — `course.ts` has a different `Course` shape vs `Subject`; legacy vs current
- **No cascade delete on subject** — DB may need triggers; current flow assumes cascade or manual cleanup
- **Test page** — `test-supabase/page.tsx` is for development; consider removing or protecting

---

## 10. Future Architecture Considerations

### Dark Mode

- Add `prefers-color-scheme` or explicit toggle
- CSS variables for colors; Tailwind dark variants
- Persist preference in `localStorage` if desired
- `UnitSection`, `ChapterListItem` already use `dark:` classes; extend to main UI

### Search

- Full-text search on chapter titles, descriptions, resource titles
- Options: Supabase `ilike`/`textsearch`, or Postgres FTS
- Search bar in header or sidebar; filter chapters/resources in place or via new route

### Semester Filter

- Add `semester` (or `term`) to subjects or a new `semesters` table
- Filter subjects or courses by semester in the subject picker
- Requires schema change and migration

### Drag-and-Drop Reordering

- Use a library (e.g., `@dnd-kit`, `react-beautiful-dnd`) for units and chapters
- Update `order` via `updateUnitInSupabase` / `updateChapterInSupabase` on drop
- Preserve `chapterIds` order within a unit to match drag order

### Migration from Supabase Storage

- Storage logic is isolated in `storage-helpers.ts` and `prepareResourcesForSave`
- To switch providers: implement `uploadCourseFile` and `getCourseFilePublicUrl` against the new backend
- `storage_path` and `url` in `resources` table can stay; only the generation of URLs changes
- Consider an abstraction layer (e.g., `StorageService`) if multiple backends are likely
