"use client";

import { useState, useEffect } from "react";
import type { Unit } from "../data/types";
import { cn } from "../lib/cn";

export interface UnitFormProps {
  open: boolean;
  mode: "add" | "edit";
  unit?: Unit | null;
  onSave: (data: { title: string; description: string }) => void;
  onCancel: () => void;
}

export function UnitForm({
  open,
  mode,
  unit,
  onSave,
  onCancel,
}: UnitFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      if (mode === "edit" && unit) {
        setTitle(unit.title);
        setDescription(unit.description ?? "");
      } else {
        setTitle("");
        setDescription("");
      }
      setError("");
    }
  }, [open, mode, unit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) {
      setError("Unit title is required");
      return;
    }
    onSave({ title: t, description: description.trim() });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={onCancel} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unit-form-title"
        className="relative z-10 w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-lg"
      >
        <h2 id="unit-form-title" className="text-lg font-semibold text-gray-900">
          {mode === "add" ? "Add unit" : "Edit unit"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700">
              Unit title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
              className={cn(
                "mt-1 w-full rounded-lg border px-3 py-2 text-sm",
                "border-gray-200 focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]",
                error && "border-red-500"
              )}
              placeholder="e.g. Unit 1: Learning the ABCs of Chemistry"
            />
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED]"
              placeholder="Short description for this unit"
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
              {mode === "add" ? "Add unit" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
