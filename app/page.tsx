"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useApp } from "./context/AppContext";
import { SubjectForm } from "./components/SubjectForm";
import { ConfirmDeleteDialog } from "./components/ConfirmDeleteDialog";
import { useState } from "react";
import { createClient } from "./lib/supabase/client";

const IS_DEV = process.env.NODE_ENV === "development";

export default function Home() {
  const { subjects, addSubject, updateSubject, removeSubject, reloadSubjects } = useApp();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      console.log("[Dashboard] load for user", user?.id ?? "null", "subjects:", subjects.length);
    });
  }, [subjects.length]);
  const [subjectFormOpen, setSubjectFormOpen] = useState<"add" | "edit" | null>(null);
  const [seedStatus, setSeedStatus] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState<(typeof subjects)[number] | null>(null);
  const [deleteSubjectId, setDeleteSubjectId] = useState<string | null>(null);

  const subjectToDelete = deleteSubjectId ? subjects.find((s) => s.id === deleteSubjectId) : null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F9FAFB] px-4 pb-16 pt-12 text-gray-900">
      <div className="mx-auto w-full max-w-2xl space-y-10 text-center">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#7C3AED]">
            Course Library
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            My Courses
          </h1>
          <p className="mx-auto max-w-md text-sm text-gray-600">
            Select a course to browse PDFs, slides, and video playlists for each
            chapter.
          </p>
          {IS_DEV && (
            <div className="pt-2">
              <button
                type="button"
                onClick={async () => {
                  setSeedStatus("Creating sample course…");
                  try {
                    const res = await fetch("/api/create-sample-course", {
                      method: "POST",
                    });
                    const json = await res.json();
                    if (json.success) {
                      setSeedStatus(json.message);
                      await reloadSubjects();
                    } else {
                      setSeedStatus(`Error: ${json.error}`);
                    }
                  } catch (e) {
                    setSeedStatus(`Error: ${String(e)}`);
                  }
                }}
                className="rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
              >
                Create sample course
              </button>
              {seedStatus && (
                <p className="mt-2 text-xs text-gray-500">{seedStatus}</p>
              )}
            </div>
          )}
        </header>

        {subjects.length === 0 ? (
          <section className="space-y-6 rounded-2xl border-2 border-dashed border-gray-200 bg-white/50 p-10 text-center">
            <p className="text-sm text-gray-600">
              You don&apos;t have any courses yet. Add your first subject or use a sample course structure to get started.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditSubject(null);
                  setSubjectFormOpen("add");
                }}
                className="rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#6D28D9]"
              >
                Add subject
              </button>
              <button
                type="button"
                onClick={async () => {
                  setSeedStatus("Creating sample course…");
                  try {
                    const res = await fetch("/api/create-sample-course", {
                      method: "POST",
                    });
                    const json = await res.json();
                    if (json.success) {
                      setSeedStatus(json.message);
                      await reloadSubjects();
                    } else {
                      setSeedStatus(`Error: ${json.error}`);
                    }
                  } catch (e) {
                    setSeedStatus(`Error: ${String(e)}`);
                  }
                }}
                className="rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/5 px-4 py-2.5 text-sm font-medium text-[#7C3AED] transition hover:bg-[#7C3AED]/10"
              >
                Use sample course structure
              </button>
            </div>
            {seedStatus && (
              <p className="text-sm text-gray-500">{seedStatus}</p>
            )}
          </section>
        ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className="group relative flex flex-col rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#7C3AED]/30 hover:shadow-md"
            >
              <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setEditSubject(subject);
                    setSubjectFormOpen("edit");
                  }}
                  className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  title="Edit subject"
                >
                  ✏
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setDeleteSubjectId(subject.id);
                  }}
                  className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                  title="Delete subject"
                >
                  🗑
                </button>
              </div>
              <Link href={`/courses/${subject.slug}`} className="flex flex-1 flex-col">
                <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#7C3AED]/10 text-xl text-[#7C3AED]">
                  🧪
                </span>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#7C3AED]">
                  {subject.code}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-gray-900 group-hover:text-[#7C3AED]">
                  {subject.title}
                </h2>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-gray-600">
                  {subject.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#7C3AED] group-hover:gap-2">
                  Open library
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setEditSubject(null);
              setSubjectFormOpen("add");
            }}
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 p-6 text-gray-500 transition hover:border-[#7C3AED]/40 hover:bg-[#7C3AED]/5 hover:text-[#7C3AED]"
          >
            <span className="text-2xl">+</span>
            <span className="mt-2 text-sm font-medium">Add subject</span>
          </button>
        </section>
        )}
      </div>

      <SubjectForm
        open={subjectFormOpen !== null}
        mode={subjectFormOpen ?? "add"}
        subject={editSubject ?? undefined}
        onSave={async (data) => {
          if (subjectFormOpen === "edit" && editSubject) {
            await updateSubject(editSubject.id, data);
          } else {
            await addSubject(data);
          }
          setSubjectFormOpen(null);
          setEditSubject(null);
        }}
        onCancel={() => {
          setSubjectFormOpen(null);
          setEditSubject(null);
        }}
      />

      <ConfirmDeleteDialog
        open={!!deleteSubjectId && !!subjectToDelete}
        title="Delete subject"
        message={
          subjectToDelete
            ? `Delete "${subjectToDelete.title}"? This will remove all units and chapters. This cannot be undone.`
            : ""
        }
        onConfirm={async () => {
          if (deleteSubjectId) {
            await removeSubject(deleteSubjectId);
            setDeleteSubjectId(null);
          }
        }}
        onCancel={() => setDeleteSubjectId(null)}
      />
    </div>
  );
}
