import type { SupabaseClient } from "@supabase/supabase-js";
import type { Subject } from "../data/types";
import { logSupabaseError } from "./supabase-error";

function makeSlug(code: string): string {
  return code.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

/**
 * Returns a slug unique for this user. If base slug exists, appends -2, -3, etc.
 * When updating, pass excludeSubjectId so the current subject doesn't count as conflict.
 */
async function resolveUniqueSlug(
  supabase: SupabaseClient,
  userId: string,
  baseSlug: string,
  excludeSubjectId?: string
): Promise<string> {
  const slug = baseSlug || `subject-${Date.now()}`;
  let q = supabase
    .from("subjects")
    .select("id")
    .eq("user_id", userId)
    .eq("slug", slug);
  if (excludeSubjectId) {
    q = q.neq("id", excludeSubjectId);
  }
  const { data: existing } = await q.maybeSingle();

  if (!existing) return slug;

  let n = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const candidate = `${baseSlug}-${n}`;
    const { data: conflict } = await supabase
      .from("subjects")
      .select("id")
      .eq("user_id", userId)
      .eq("slug", candidate)
      .maybeSingle();
    if (!conflict) return candidate;
    n += 1;
  }
}

export async function fetchSubjectsFromSupabase(
  supabase: SupabaseClient,
  userId: string
): Promise<Subject[]> {
  const { data, error } = await supabase
    .from("subjects")
    .select("*")
    .eq("user_id", userId)
    .order("code", { ascending: true });

  if (error) {
    logSupabaseError("[supabase-subjects] fetchSubjectsFromSupabase", error);
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    description: row.description ?? "",
    units: [],
    chapters: [],
  }));
}

export async function insertSubjectToSupabase(
  supabase: SupabaseClient,
  userId: string,
  data: { code: string; title: string; description: string }
): Promise<void> {
  const baseSlug = makeSlug(data.code);
  const slug = await resolveUniqueSlug(supabase, userId, baseSlug || "subject");

  const payload = {
    user_id: userId,
    slug,
    code: data.code,
    title: data.title,
    description: data.description,
  };

  const { error } = await supabase.from("subjects").insert(payload);

  if (error) {
    logSupabaseError("[supabase-subjects] insertSubjectToSupabase", error);
    throw error;
  }
}

export async function updateSubjectInSupabase(
  supabase: SupabaseClient,
  userId: string,
  subjectId: string,
  data: Partial<Pick<Subject, "code" | "title" | "description">>
): Promise<void> {
  const updates: {
    code?: string;
    title?: string;
    description?: string;
    slug?: string;
  } = { ...data };

  if (data.code !== undefined) {
    const newSlug = makeSlug(data.code);
    if (newSlug) {
      updates.slug = await resolveUniqueSlug(supabase, userId, newSlug, subjectId);
    }
  }

  const { error } = await supabase
    .from("subjects")
    .update(updates)
    .eq("id", subjectId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-subjects] updateSubjectInSupabase", error);
    throw error;
  }
}

export async function removeSubjectFromSupabase(
  supabase: SupabaseClient,
  userId: string,
  subjectId: string
): Promise<void> {
  const { error } = await supabase
    .from("subjects")
    .delete()
    .eq("id", subjectId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-subjects] removeSubjectFromSupabase", error);
    throw error;
  }
}
