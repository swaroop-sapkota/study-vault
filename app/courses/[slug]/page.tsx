"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { Chapter, Subject, Unit } from "../../data/types";
import type { ChapterFormData } from "../../components/ChapterForm";
import { Sidebar } from "../../components/Sidebar";
import { ChapterDetail } from "../../components/ChapterDetail";
import { ChapterForm } from "../../components/ChapterForm";
import { UnitForm } from "../../components/UnitForm";
import { ConfirmDeleteDialog } from "../../components/ConfirmDeleteDialog";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { logSupabaseError } from "../../lib/supabase-error";
import { uploadCourseFile } from "../../lib/storage-helpers";
import {
  addChapterToSupabase,
  addUnitToSupabase,
  fetchSubjectBySlugFromSupabase,
  removeChapterFromSupabase,
  removeUnitFromSupabase,
  syncChapterResourcesInSupabase,
  updateChapterInSupabase,
  updateUnitInSupabase,
} from "../../lib/supabase-course";

export default function CoursePage() {
  const params = useParams();
  const slug = typeof params.slug === "string" ? params.slug : null;
  const [supabase] = useState(() => createClient());
  const [subject, setSubject] = useState<Subject | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [unitFormOpen, setUnitFormOpen] = useState<"add" | "edit" | null>(null);
  const [editUnit, setEditUnit] = useState<Unit | null>(null);
  const [addChapterUnitId, setAddChapterUnitId] = useState<string | null>(null);
  const [editChapter, setEditChapter] = useState<Chapter | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: "chapter"; chapter: Chapter }
    | { type: "unit"; unit: Unit }
    | null
  >(null);

  const chaptersById = useMemo(() => {
    if (!subject) return {};
    return subject.chapters.reduce<Record<string, Chapter>>((acc, ch) => {
      acc[ch.id] = ch;
      return acc;
    }, {});
  }, [subject?.chapters]);

  const selectedChapter =
    selectedChapterId != null ? chaptersById[selectedChapterId] ?? null : null;

  const reloadSubject = useCallback(async (opts?: { keepSelected?: boolean }) => {
    if (!slug) return;
    setLoadError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoadError("Not signed in");
        setSubject(null);
        return;
      }
      console.log("[CoursePage] loading course for user", user.id, "slug", slug);
      const hydrated = await fetchSubjectBySlugFromSupabase(supabase, user.id, slug);
      setSubject(hydrated);
      if (!opts?.keepSelected) {
        setSelectedChapterId((prev) => {
          if (!hydrated) return null;
          if (prev && hydrated.chapters.some((c) => c.id === prev)) return prev;
          const firstChapterId =
            hydrated.units
              .slice()
              .sort((a, b) => a.order - b.order)[0]
              ?.chapterIds?.[0] ?? null;
          return firstChapterId;
        });
      }
    } catch (error) {
      logSupabaseError("[CoursePage] reloadSubject", error);
      setLoadError(error instanceof Error ? error.message : "Failed to load course.");
      setSubject(null);
    } finally {
      setLoading(false);
    }
  }, [slug, supabase]);

  useEffect(() => {
    setLoading(true);
    void reloadSubject();
  }, [slug, reloadSubject]);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session?.user) {
        setSubject(null);
        setSelectedChapterId(null);
        setLoadError("Not signed in");
        setLoading(false);
        console.log("[CoursePage] course state cleared (sign out)");
      } else if (event === "SIGNED_IN" || event === "USER_UPDATED" || event === "TOKEN_REFRESHED") {
        setLoading(true);
        void reloadSubject();
      }
    });
    return () => subscription.unsubscribe();
  }, [supabase, reloadSubject]);

  const pickValidChapter = (afterRemove: string): string | null => {
    if (!subject) return null;
    if (selectedChapterId !== afterRemove) return selectedChapterId;
    const remaining = subject.chapters
      .filter((ch) => ch.id !== afterRemove)
      .sort((a, b) => {
        const ua = subject.units.find((u) => u.id === a.unitId);
        const ub = subject.units.find((u) => u.id === b.unitId);
        return (ua?.order ?? 0) - (ub?.order ?? 0);
      });
    return remaining[0]?.id ?? null;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F9FAFB] px-4">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F9FAFB] px-4">
        <p className="text-gray-600">
          {loadError ? loadError : "Subject not found."}
        </p>
        <Link
          href="/"
          className="mt-4 text-sm font-medium text-[#7C3AED] hover:text-[#6D28D9]"
        >
          ← Back to subjects
        </Link>
      </div>
    );
  }

  const handleAddUnit = async (data: { title: string; description: string }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    console.log("[CoursePage] handleAddUnit", data);
    const order = (subject.units?.reduce((max, u) => Math.max(max, u.order), 0) ?? 0) + 1;
    await addUnitToSupabase(supabase, user.id, {
      subjectId: subject.id,
      title: data.title,
      description: data.description,
      order,
    });
    await reloadSubject({ keepSelected: true });
    setUnitFormOpen(null);
  };

  const handleEditUnit = async (
    unitId: string,
    data: { title: string; description: string }
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    await updateUnitInSupabase(supabase, user.id, {
      unitId,
      title: data.title,
      description: data.description,
    });
    await reloadSubject({ keepSelected: true });
    setUnitFormOpen(null);
    setEditUnit(null);
  };

  const handleAddChapter = async (unitId: string, data: ChapterFormData) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    console.log("[CoursePage] handleAddChapter", { unitId, data });
    const unitChapters = subject.chapters.filter((ch) => ch.unitId === unitId);
    const order = unitChapters.length + 1;
    const chapterId = await addChapterToSupabase(supabase, user.id, {
      subjectId: subject.id,
      unitId,
      title: data.title,
      description: data.description,
      order,
    });
    const preparedResources = await prepareResourcesForSave({
      userId: user.id,
      subjectId: subject.id,
      chapterId,
      data,
    });
    await syncChapterResourcesInSupabase(supabase, user.id, { chapterId, resources: preparedResources });
    await reloadSubject({ keepSelected: true });
    setSelectedChapterId(chapterId);
    setAddChapterUnitId(null);
  };

  const handleEditChapter = async (chapterId: string, data: ChapterFormData) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    const ch = chaptersById[chapterId];
    if (!ch) return;
    console.log("[CoursePage] handleEditChapter", { chapterId, data });
    await updateChapterInSupabase(supabase, user.id, {
      chapterId,
      title: data.title,
      description: data.description,
    });
    const preparedResources = await prepareResourcesForSave({
      userId: user.id,
      subjectId: subject.id,
      chapterId,
      data,
    });
    await syncChapterResourcesInSupabase(supabase, user.id, { chapterId, resources: preparedResources });
    await reloadSubject({ keepSelected: true });
    setEditChapter(null);
  };

  const handleDeleteChapter = async () => {
    if (!deleteTarget || deleteTarget.type !== "chapter") return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    const { chapter } = deleteTarget;
    const nextId = pickValidChapter(chapter.id);
    setSelectedChapterId(nextId);
    await removeChapterFromSupabase(supabase, user.id, chapter.id);
    await reloadSubject({ keepSelected: true });
    setDeleteTarget(null);
  };

  const handleDeleteUnit = async () => {
    if (!deleteTarget || deleteTarget.type !== "unit") return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    const { unit } = deleteTarget;
    if (selectedChapterId && unit.chapterIds.includes(selectedChapterId)) {
      const remaining = subject.chapters
        .filter((ch) => ch.unitId !== unit.id)
        .sort((a, b) => {
          const ua = subject.units.find((u) => u.id === a.unitId);
          const ub = subject.units.find((u) => u.id === b.unitId);
          return (ua?.order ?? 0) - (ub?.order ?? 0);
        });
      setSelectedChapterId(remaining[0]?.id ?? null);
    }
    await removeUnitFromSupabase(supabase, user.id, unit.id);
    await reloadSubject({ keepSelected: true });
    setDeleteTarget(null);
  };

  const unitForChapter = (ch: Chapter): Unit | undefined =>
    subject.units.find((u) => u.id === ch.unitId);

  return (
    <div className="flex min-h-screen bg-[#F9FAFB] text-gray-900">
      <div className="hidden w-72 shrink-0 md:block">
        <div className="sticky top-0 h-screen overflow-y-auto p-4">
          <Sidebar
            units={subject.units}
            chaptersById={chaptersById}
            selectedChapterId={selectedChapterId}
            onSelectChapter={setSelectedChapterId}
            onAddUnit={() => setUnitFormOpen("add")}
            onAddChapter={(unitId) => setAddChapterUnitId(unitId)}
            onEditChapter={(ch) => setEditChapter(ch)}
            onEditUnit={(u) => {
              setEditUnit(u);
              setUnitFormOpen("edit");
            }}
            onDeleteChapter={(ch) => setDeleteTarget({ type: "chapter", chapter: ch })}
            onDeleteUnit={(u) => setDeleteTarget({ type: "unit", unit: u })}
          />
        </div>
      </div>

      <main className="flex flex-1 flex-col">
        <div className="flex-1 px-4 py-6 md:px-6 lg:px-8">
          <header className="mb-6 space-y-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7C3AED] hover:text-[#6D28D9]"
            >
              ← Back to subjects
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7C3AED]">
              {subject.code} · Course Library
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl">
              {subject.title}
            </h1>
            <p className="max-w-xl text-sm text-gray-600">
              PDFs, slides, and YouTube playlists for each chapter, organized by
              unit.
            </p>
          </header>

          <div className="mb-4 md:hidden">
            <label className="mb-1.5 block text-xs font-medium text-gray-600">
              Chapter
            </label>
            <select
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20"
              value={selectedChapterId ?? ""}
              onChange={(e) =>
                setSelectedChapterId(
                  e.target.value === "" ? null : e.target.value
                )
              }
            >
              <option value="">Select a chapter</option>
              {subject.units
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((unit) => (
                  <optgroup key={unit.id} label={unit.title}>
                    {unit.chapterIds.map((chapterId) => {
                      const chapter = chaptersById[chapterId];
                      if (!chapter) return null;
                      return (
                        <option key={chapter.id} value={chapter.id}>
                          {chapter.title || "Untitled"}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
            </select>
          </div>

          <ChapterDetail
            subject={subject}
            chapter={selectedChapter}
            onEditChapter={selectedChapter ? () => setEditChapter(selectedChapter) : undefined}
          />
        </div>
      </main>

      <UnitForm
        open={unitFormOpen !== null}
        mode={unitFormOpen ?? "add"}
        unit={editUnit ?? undefined}
        onSave={(data) => {
          if (unitFormOpen === "edit" && editUnit) {
            void handleEditUnit(editUnit.id, data);
          } else {
            void handleAddUnit(data);
          }
        }}
        onCancel={() => {
          setUnitFormOpen(null);
          setEditUnit(null);
        }}
      />

      {addChapterUnitId && (
        <ChapterForm
          open={!!addChapterUnitId}
          mode="add"
          subjectId={subject.id}
          unitId={addChapterUnitId}
          unitTitle={subject.units.find((u) => u.id === addChapterUnitId)?.title ?? ""}
          onSave={(data) => void handleAddChapter(addChapterUnitId, data)}
          onCancel={() => setAddChapterUnitId(null)}
        />
      )}

      {editChapter && (
        <ChapterForm
          open={!!editChapter}
          mode="edit"
          subjectId={subject.id}
          unitId={editChapter.unitId}
          unitTitle={unitForChapter(editChapter)?.title ?? ""}
          chapter={editChapter}
          onSave={(data) => void handleEditChapter(editChapter.id, data)}
          onCancel={() => setEditChapter(null)}
        />
      )}

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        title={
          deleteTarget?.type === "chapter"
            ? "Delete chapter"
            : "Delete unit"
        }
        message={
          deleteTarget?.type === "chapter"
            ? `Delete "${deleteTarget.chapter.title}"? This cannot be undone.`
            : deleteTarget?.type === "unit"
              ? deleteTarget.unit.chapterIds.length > 0
                ? `Delete "${deleteTarget.unit.title}" and its ${deleteTarget.unit.chapterIds.length} chapter(s)? This cannot be undone.`
                : `Delete "${deleteTarget.unit.title}"?`
              : ""
        }
        onConfirm={() => {
          if (deleteTarget?.type === "chapter") void handleDeleteChapter();
          else if (deleteTarget?.type === "unit") void handleDeleteUnit();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

async function prepareResourcesForSave(params: {
  userId: string;
  subjectId: string;
  chapterId: string;
  data: ChapterFormData;
}) {
  const out = [];

  for (const r of params.data.resources) {
    const isUploadType = r.type === "pdf" || r.type === "powerpoint";
    const mode = params.data.resourceModes?.[r.id] ?? "url";
    const file = params.data.resourceFiles?.[r.id];

    if (!isUploadType) {
      out.push(r);
      continue;
    }

    if (mode === "upload") {
      if (file) {
        try {
          const uploaded = await uploadCourseFile({
            userId: params.userId,
            subjectId: params.subjectId,
            chapterId: params.chapterId,
            file,
          });
          out.push({
            ...r,
            url: "#",
            storagePath: uploaded.storage_path,
          });
        } catch (error) {
          logSupabaseError("[CoursePage] upload", error);
          throw error;
        }
      } else {
        // Keep existing uploaded file. Access via signed URL in UI; do not persist public URL.
        if (r.storagePath) {
          out.push({ ...r, url: "#" });
        } else {
          out.push(r);
        }
      }
    } else {
      // URL mode: clear storagePath so DB reflects external link.
      out.push({ ...r, storagePath: undefined });
    }
  }

  return out;
}
