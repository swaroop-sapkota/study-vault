"use client";

import { useState, useEffect } from "react";
import type { Subject } from "../data/types";
import { cn } from "../lib/cn";

export interface SubjectFormProps {
  open: boolean;
  mode: "add" | "edit";
  subject?: Subject | null;
  onSave: (data: { code: string; title: string; description: string }) => void;
  onCancel: () => void;
}

export function SubjectForm({
  open,
  mode,
  subject,
  onSave,
  onCancel,
}: SubjectFormProps) {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      if (mode === "edit" && subject) {
        setCode(subject.code);
        setTitle(subject.title);
        setDescription(subject.description ?? "");
      } else {
        setCode("");
        setTitle("");
        setDescription("");
      }
      setErrors({});
    }
  }, [open, mode, subject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!code.trim()) next.code = "Code is required";
    if (!title.trim()) next.title = "Title is required";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSave({
      code: code.trim(),
      title: title.trim(),
      description: description.trim(),
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={onCancel} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="subject-form-title"
        className="relative z-10 w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-lg"
      >
        <h2 id="subject-form-title" className="text-lg font-semibold text-gray-900">
          {mode === "add" ? "Add subject" : "Edit subject"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700">
              Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={cn(
                "mt-1 w-full rounded-lg border px-3 py-2 text-sm",
                "border-gray-200 focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]",
                errors.code && "border-red-500"
              )}
              placeholder="e.g. CHEM 1411"
            />
            {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700">
              Title <span className="text-red-500">*</span>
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
              placeholder="e.g. COURSE 101 – Sample Course"
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]"
              placeholder="Brief description"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-medium text-white hover:bg-[#6D28D9]"
            >
              {mode === "add" ? "Add subject" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
