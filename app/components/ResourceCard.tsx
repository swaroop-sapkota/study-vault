"use client";

import { useState } from "react";
import type { Resource } from "../data/types";
import { getCourseFileSignedUrl } from "../lib/storage-helpers";

export interface ResourceCardProps {
  resource: Resource;
}

const iconByType: Record<Resource["type"], string> = {
  pdf: "📄",
  powerpoint: "📊",
  youtube: "▶️",
  link: "🔗",
};

const labelByType: Record<Resource["type"], string> = {
  pdf: "PDF",
  powerpoint: "PowerPoint",
  youtube: "YouTube playlist",
  link: "Link",
};

/** PDF/PowerPoint with storagePath are opened via signed URL (private bucket). */
function isStorageBacked(resource: Resource): boolean {
  return (
    (resource.type === "pdf" || resource.type === "powerpoint") &&
    !!resource.storagePath?.trim()
  );
}

export function ResourceCard({ resource }: ResourceCardProps) {
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);

  const icon = iconByType[resource.type];
  const label = labelByType[resource.type];
  const url = (resource.url ?? "").trim();
  const useStorageSignedUrl = isStorageBacked(resource);
  const hasLink = useStorageSignedUrl || (url && url !== "#");

  const handleOpen = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!resource.storagePath?.trim()) return;
    setOpenError(null);
    setOpening(true);
    try {
      const signedUrl = await getCourseFileSignedUrl(resource.storagePath);
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not open file.";
      setOpenError(msg);
      console.error("[ResourceCard] getCourseFileSignedUrl failed", err);
    } finally {
      setOpening(false);
    }
  };

  const handleMissingOpen = (e: React.MouseEvent) => {
    e.preventDefault();
    setOpenError("Add a file or link in Edit before opening this resource.");
  };

  const baseClass =
    "group flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#7C3AED]/30 hover:shadow-md";

  const content = (
    <>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED]/10 text-lg text-[#7C3AED]">
          {icon}
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#7C3AED]">
            {label}
          </p>
          <p className="line-clamp-2 text-sm font-medium text-gray-900">
            {resource.title || "Untitled"}
          </p>
          <p className="line-clamp-2 text-xs text-gray-500">
            {resource.description || ""}
          </p>
        </div>
      </div>
      {openError && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {openError}
        </p>
      )}
      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#7C3AED] group-hover:gap-2">
        {hasLink
          ? opening
            ? "Opening…"
            : "Open resource"
          : "Add link in Edit"}
        {hasLink && !opening && <span aria-hidden="true">→</span>}
      </span>
    </>
  );

  if (useStorageSignedUrl) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        disabled={opening}
        className={`${baseClass} w-full cursor-pointer text-left disabled:opacity-70`}
      >
        {content}
      </button>
    );
  }

  if (url && url !== "#") {
    return (
      <a href={url} target="_blank" rel="noreferrer" className={baseClass}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={handleMissingOpen}
      className={`${baseClass} w-full cursor-pointer text-left`}
    >
      {content}
    </button>
  );
}
