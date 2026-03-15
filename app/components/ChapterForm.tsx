"use client";

import { useState, useEffect } from "react";
import type { Chapter, Resource, ResourceType } from "../data/types";
import { createEmptyResource } from "../lib/course-helpers";
import { cn } from "../lib/cn";
import { formatSupabaseErrorForUser, logSupabaseError } from "../lib/supabase-error";

const RESOURCE_TYPES: { value: ResourceType; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "powerpoint", label: "PowerPoint" },
  { value: "youtube", label: "YouTube" },
  { value: "link", label: "Link" },
];

export type ChapterFormData = {
  title: string;
  description: string;
  resources: Resource[];
  resourceModes: Record<string, "url" | "upload">;
  resourceFiles: Record<string, File | undefined>;
};

export interface ChapterFormProps {
  open: boolean;
  mode: "add" | "edit";
  subjectId: string;
  unitId: string;
  unitTitle: string;
  chapter?: Chapter | null;
  onSave: (data: ChapterFormData) => void | Promise<void>;
  onCancel: () => void;
}

export function ChapterForm({
  open,
  mode,
  subjectId,
  unitTitle,
  chapter,
  onSave,
  onCancel,
}: ChapterFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [resources, setResources] = useState<Resource[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [resourceModes, setResourceModes] = useState<Record<string, "url" | "upload">>({});
  const [resourceFiles, setResourceFiles] = useState<Record<string, File | undefined>>({});

  useEffect(() => {
    if (open) {
      if (mode === "edit" && chapter) {
        setTitle(chapter.title);
        setDescription(chapter.description || "");
        setResources(
          (chapter.resources ?? []).length > 0
            ? chapter.resources.map((r) => ({ ...r }))
            : []
        );
      } else {
        setTitle("");
        setDescription("");
        setResources([]);
      }
      setErrors({});
      setSaving(false);
      setSaveError(null);
      setResourceFiles({});
      setResourceModes(() => {
        const next: Record<string, "url" | "upload"> = {};
        const initial = mode === "edit" && chapter ? chapter.resources ?? [] : [];
        for (const r of initial) {
          const isUploadType = r.type === "pdf" || r.type === "powerpoint";
          next[r.id] = isUploadType && r.storagePath ? "upload" : "url";
        }
        return next;
      });
    }
  }, [open, mode, chapter]);

  const addResource = (type: ResourceType = "link") => {
    const created = createEmptyResource(type);
    setResources((prev) => [...prev, created]);
    if (type === "pdf" || type === "powerpoint") {
      setResourceModes((m) => ({ ...m, [created.id]: "url" }));
    }
  };

  const updateResource = (id: string, updates: Partial<Resource>) => {
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  };

  const removeResource = (id: string) => {
    setResources((prev) => prev.filter((r) => r.id !== id));
    setResourceModes((m) => {
      const next = { ...m };
      delete next[id];
      return next;
    });
    setResourceFiles((f) => {
      const next = { ...f };
      delete next[id];
      return next;
    });
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Chapter title is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setSaveError(null);
    const cleaned = resources.map((r) => ({
      ...r,
      title: (r.title ?? "").trim() || "Untitled",
      url: (r.url ?? "").trim() || "#",
      description: (r.description ?? "").trim() || undefined,
    }));
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        resources: cleaned,
        resourceModes,
        resourceFiles,
      });
    } catch (error) {
      logSupabaseError("[ChapterForm] save", error);
      setSaveError(formatSupabaseErrorForUser(error) || "Save failed.");
      setSaving(false);
      return;
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        aria-hidden="true"
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chapter-form-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col rounded-xl border border-gray-200 bg-white shadow-lg"
      >
        <div className="shrink-0 border-b border-gray-200 px-6 py-4">
          <h2
            id="chapter-form-title"
            className="text-lg font-semibold text-gray-900"
          >
            {mode === "add" ? "Add chapter" : "Edit chapter"}
          </h2>
          <p className="mt-1 text-xs text-gray-500">{unitTitle}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {saveError && (
              <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {saveError}
              </p>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700">
                  Chapter title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={cn(
                    "mt-1 w-full rounded-lg border px-3 py-2 text-sm",
                    "border-gray-200 focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]",
                    errors.title && "border-red-500"
                  )}
                  placeholder="e.g. Chapter 1: Essential Ideas"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-500">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]"
                  placeholder="Brief chapter description"
                />
              </div>

              <hr className="border-gray-200" />

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-gray-700">
                    Resources
                  </label>
                  <div className="flex gap-1">
                    {RESOURCE_TYPES.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => addResource(value)}
                        className="rounded border border-gray-200 px-2 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-50"
                      >
                        + {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 space-y-3">
                  {resources.map((resource) => (
                    <ResourceFormRow
                      key={resource.id}
                      resource={resource}
                      mode={mode}
                      subjectId={subjectId}
                      chapterId={chapter?.id}
                      inputMode={resourceModes[resource.id] ?? "url"}
                      selectedFile={resourceFiles[resource.id]}
                      onChange={(updates) =>
                        updateResource(resource.id, updates)
                      }
                      onChangeMode={(nextMode) => {
                        setResourceModes((m) => ({ ...m, [resource.id]: nextMode }));
                        if (nextMode === "url") {
                          setResourceFiles((f) => ({ ...f, [resource.id]: undefined }));
                        }
                      }}
                      onSelectFile={(file) =>
                        setResourceFiles((f) => ({ ...f, [resource.id]: file }))
                      }
                      onRemove={() => removeResource(resource.id)}
                      types={RESOURCE_TYPES}
                    />
                  ))}
                  {resources.length === 0 && (
                    <p className="rounded-lg border border-dashed border-gray-200 bg-gray-50/50 px-3 py-4 text-center text-xs text-gray-500">
                      No resources. Click a type above to add one.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 justify-end gap-2 border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-medium text-white hover:bg-[#6D28D9]"
            >
              {saving ? "Saving..." : mode === "add" ? "Add chapter" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ResourceFormRow({
  resource,
  mode,
  subjectId,
  chapterId,
  inputMode,
  selectedFile,
  onChange,
  onChangeMode,
  onSelectFile,
  onRemove,
  types,
}: {
  resource: Resource;
  mode: "add" | "edit";
  subjectId: string;
  chapterId?: string;
  inputMode: "url" | "upload";
  selectedFile?: File;
  onChange: (updates: Partial<Resource>) => void;
  onChangeMode: (mode: "url" | "upload") => void;
  onSelectFile: (file: File | undefined) => void;
  onRemove: () => void;
  types: { value: ResourceType; label: string }[];
}) {
  const isUploadCapable = resource.type === "pdf" || resource.type === "powerpoint";

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <select
              value={resource.type}
              onChange={(e) =>
                onChange({ type: e.target.value as ResourceType })
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]"
            >
              {types.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={resource.title ?? ""}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="Title *"
              className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]"
            />
          </div>

          {isUploadCapable ? (
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-gray-500">
                {resource.type === "pdf" ? "PDF" : "PowerPoint"} source
              </p>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => onChangeMode("url")}
                  className={cn(
                    "rounded border px-2 py-1 text-[11px] font-medium",
                    inputMode === "url"
                      ? "border-[#7C3AED]/40 bg-[#7C3AED]/10 text-[#7C3AED]"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  )}
                >
                  URL
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode("upload")}
                  className={cn(
                    "rounded border px-2 py-1 text-[11px] font-medium",
                    inputMode === "upload"
                      ? "border-[#7C3AED]/40 bg-[#7C3AED]/10 text-[#7C3AED]"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  )}
                >
                  Upload
                </button>
              </div>
            </div>
          ) : null}

          {(!isUploadCapable || inputMode === "url") && (
            <input
              type="url"
              value={(resource.url ?? "") === "#" ? "" : (resource.url ?? "")}
              onChange={(e) => onChange({ url: e.target.value.trim() || "#" })}
              placeholder="URL (optional)"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]"
            />
          )}

          {isUploadCapable && inputMode === "upload" && (
            <div className="space-y-1">
              <input
                type="file"
                accept={
                  resource.type === "pdf"
                    ? "application/pdf"
                    : ".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                }
                onChange={(e) => onSelectFile(e.target.files?.[0])}
                className="block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-gray-500">
                {selectedFile
                  ? `Selected: ${selectedFile.name}`
                  : resource.storagePath
                    ? "Current file is already uploaded. Choose a file to replace it."
                    : mode === "add"
                      ? "The file will be uploaded when you save."
                      : "Choose a file to upload when you save."}
              </p>
            </div>
          )}

          <input
            type="text"
            value={resource.description ?? ""}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Description (optional)"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]"
          />
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-red-600"
          title="Remove resource"
          aria-label="Remove resource"
        >
          🗑
        </button>
      </div>
    </div>
  );
}
