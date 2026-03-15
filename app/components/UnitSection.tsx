import type { Chapter, Unit } from "../data/types";

export interface UnitSectionProps {
  unit: Unit;
  chapters: Chapter[];
}

export function UnitSection({ unit, chapters }: UnitSectionProps) {
  return (
    <section className="space-y-2 rounded-xl border border-zinc-200 bg-white/80 p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] dark:border-zinc-800 dark:bg-zinc-900/70">
      <header className="space-y-0.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">
          {unit.title}
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {unit.description}
        </p>
      </header>
      <ul className="mt-2 space-y-1.5">
        {chapters.map((chapter) => (
          <li
            key={chapter.id}
            className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-300"
          >
            <span className="line-clamp-1">{chapter.title}</span>
            <span className="ml-2 shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
              {chapter.resources.length} resources
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

