import type { Chapter, Subject, Unit } from "../data/types";
import { ResourceCard } from "./ResourceCard";

export interface ChapterDetailProps {
  subject: Subject;
  chapter: Chapter | null;
  onEditChapter?: (chapter: Chapter) => void;
}

export function ChapterDetail({ subject, chapter, onEditChapter }: ChapterDetailProps) {
  if (!chapter) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white px-8 py-16 text-center shadow-sm">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7C3AED]/10 text-2xl">
          📚
        </span>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          Course Library
        </p>
        <h2 className="mt-3 text-lg font-semibold text-gray-900">
          Choose a chapter to get started
        </h2>
        <p className="mt-2 max-w-md text-sm text-gray-500">
          Use the table of contents on the left to browse units and chapters.
          Each chapter shows a description plus PDF, PowerPoint, YouTube, and
          link resources.
        </p>
      </div>
    );
  }

  const unit: Unit | undefined = subject.units.find(
    (candidateUnit) => candidateUnit.id === chapter.unitId
  );

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <header className="mb-6 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7C3AED]">
              {subject.code} · {unit?.title}
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900">
              {chapter.title || "Untitled chapter"}
            </h1>
            <p className="max-w-2xl text-sm text-gray-600">
              {chapter.description || ""}
            </p>
          </div>
          {onEditChapter && (
            <button
              type="button"
              onClick={() => onEditChapter(chapter)}
              className="shrink-0 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:border-[#7C3AED]/30"
              title="Edit chapter"
            >
              Edit
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(chapter.resources ?? []).map((resource) => (
          <ResourceCard key={resource.id} resource={resource} />
        ))}
      </div>
    </section>
  );
}
