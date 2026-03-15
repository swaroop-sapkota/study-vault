# Roadmap

Development plan for the Chemistry 1411 Course Library. Subject → Unit → Chapter → Resource hierarchy.

---

## Done

- Base UI (sidebar + main content, responsive, mobile dropdown)
- Sidebar navigation with unit/chapter display, selection highlight
- CRUD for subjects, units, chapters, resources
- Resource types: PDF, PowerPoint, YouTube, Link
- Modal forms (SubjectForm, UnitForm, ChapterForm, ConfirmDeleteDialog)
- Supabase integration (PostgreSQL + Storage)
- Database-backed persistence, load on refresh
- File upload for PDF/PPT; URL vs Upload toggle
- Storage bucket `course-files` with public URLs

---

## In Progress

_(None)_

---

## Next

- **Dark mode** — Theme toggle or system preference; extend `dark:` classes across UI
- **Drag-and-drop / reordering** — Reorder units and chapters; update `order` in DB
- **Search** — Search chapter titles, descriptions, resource titles (Supabase `ilike` or FTS)
- **Semester filter** — Add semester/term to schema; filter subjects on home page

---

## Later

- Notes per chapter
- Resource tags for filtering
- Better admin UX (inline edit, batch ops, clearer feedback)
- Better validation (duplicate slug, required fields)
- Better mobile responsiveness
- Error handling (toasts, retry, clearer messages)
- Remove or gate console logs

---

## Maybe

- Pinned resources, favorites
- Recent uploads list
- Analytics (views, upload counts)
- Role-based access (admin/editor)
- Import/export (JSON/CSV)
- Keyboard shortcuts
- Inline PDF preview
- Storage migration (R2, S3) if Supabase limits hit
- Separate DB and storage providers
- Authentication
