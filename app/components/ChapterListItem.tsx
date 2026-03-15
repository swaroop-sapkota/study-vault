import type { Chapter, Unit } from "../data/types";
import { cn } from "../lib/cn";

export interface ChapterListItemProps {
  unit: Unit;
  chapter: Chapter;
  isSelected?: boolean;
  onSelect?: () => void;
}

export function ChapterListItem({
  unit,
  chapter,
  isSelected = false,
  onSelect,
}: ChapterListItemProps) {
  const Tag = onSelect ? "button" : "div";

  return (
    <Tag
      type={onSelect ? "button" : undefined}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition",
        "hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80",
        isSelected
          ? "bg-zinc-900 text-zinc-50 shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
          : "text-zinc-700 dark:text-zinc-300"
      )}
    >
      <div className="space-y-0.5">
        <p className="line-clamp-1 font-medium">{chapter.title}</p>
        <p className="line-clamp-1 text-[11px] text-zinc-500 dark:text-zinc-400">
          {unit.title}
        </p>
      </div>
      <span className="ml-2 shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
        {chapter.resources.length} res.
      </span>
    </Tag>
  );
}

