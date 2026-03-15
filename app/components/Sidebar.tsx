"use client";

import type { Chapter, Unit } from "../data/types";
import { cn } from "../lib/cn";

export interface SidebarProps {
  units: Unit[];
  chaptersById: Record<string, Chapter>;
  selectedChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onAddUnit?: () => void;
  onAddChapter?: (unitId: string) => void;
  onEditChapter?: (chapter: Chapter) => void;
  onEditUnit?: (unit: Unit) => void;
  onDeleteChapter?: (chapter: Chapter) => void;
  onDeleteUnit?: (unit: Unit) => void;
}

export function Sidebar({
  units,
  chaptersById,
  selectedChapterId,
  onSelectChapter,
  onAddUnit,
  onAddChapter,
  onEditChapter,
  onEditUnit,
  onDeleteChapter,
  onDeleteUnit,
}: SidebarProps) {
  const sortedUnits = [...units].sort((a, b) => a.order - b.order);

  return (
    <aside className="flex h-full flex-col rounded-xl bg-[#1E1B4B] text-white shadow-lg">
      <div className="border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7C3AED]/30 text-lg">
            🎓
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Table of contents
          </span>
        </div>
      </div>
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {sortedUnits.map((unit) => (
          <div key={unit.id} className="space-y-1">
            <div className="group/unit flex items-center justify-between gap-1 px-2">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/70"
                title={unit.title}
              >
                {unit.title}
              </p>
              <div className="flex items-center gap-0.5 opacity-0 transition group-hover/unit:opacity-100">
                {onEditUnit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditUnit(unit);
                    }}
                    className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
                    title="Edit unit"
                    aria-label="Edit unit"
                  >
                    <span className="text-xs">✏</span>
                  </button>
                )}
                {onAddChapter && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddChapter(unit.id);
                    }}
                    className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
                    title="Add chapter"
                    aria-label="Add chapter"
                  >
                    <span className="text-xs font-bold">+</span>
                  </button>
                )}
                {onDeleteUnit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteUnit(unit);
                    }}
                    className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-red-300"
                    title="Delete unit"
                    aria-label="Delete unit"
                  >
                    <span className="text-xs">🗑</span>
                  </button>
                )}
              </div>
            </div>
            <ul className="space-y-0.5">
              {unit.chapterIds.map((chapterId) => {
                const chapter = chaptersById[chapterId];
                if (!chapter) return null;
                const isSelected = chapter.id === selectedChapterId;

                return (
                  <li key={chapter.id} className="group/chapter">
                    <div
                      className={cn(
                        "flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                        "hover:bg-white/10",
                        isSelected
                          ? "bg-[#7C3AED] text-white shadow-md"
                          : "text-white/90"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectChapter(chapter.id)}
                        className="group/btn flex min-w-0 flex-1 items-start gap-2 text-left"
                      >
                        <span
                          className={cn(
                            "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                            isSelected
                              ? "bg-white"
                              : "bg-white/50 group-hover/chapter:bg-white/70"
                          )}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block line-clamp-2 text-xs font-medium leading-snug">
                            {chapter.title || "Untitled chapter"}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-white/60">
                            {chapter.resources?.length ?? 0} resources
                          </span>
                        </span>
                      </button>
                      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover/chapter:opacity-100">
                        {onEditChapter && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditChapter(chapter);
                            }}
                            className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
                            title="Edit chapter"
                            aria-label="Edit chapter"
                          >
                            <span className="text-xs">✏</span>
                          </button>
                        )}
                        {onDeleteChapter && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteChapter(chapter);
                            }}
                            className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-red-300"
                            title="Delete chapter"
                            aria-label="Delete chapter"
                          >
                            <span className="text-xs">🗑</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {onAddUnit && (
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onAddUnit}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/30 px-3 py-2 text-xs font-medium text-white/80 hover:border-white/50 hover:bg-white/5 hover:text-white"
          >
            <span>+</span> Add unit
          </button>
        </div>
      )}
    </aside>
  );
}
