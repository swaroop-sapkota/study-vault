import type { SupabaseClient } from "@supabase/supabase-js";
import type { Chapter, Resource, ResourceType, Subject, Unit } from "../data/types";
import { logSupabaseError } from "./supabase-error";

type SubjectRow = {
  id: string;
  slug: string;
  code: string;
  title: string;
  description: string | null;
};

type UnitRow = {
  id: string;
  subject_id: string;
  title: string;
  description: string | null;
  order: number;
};

type ChapterRow = {
  id: string;
  subject_id: string;
  unit_id: string;
  title: string;
  description: string | null;
  order: number;
};

type ResourceRow = {
  id: string;
  chapter_id: string;
  type: ResourceType;
  title: string;
  url: string;
  description: string | null;
  storage_path: string | null;
};

function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id
  );
}

export async function addUnitToSupabase(
  supabase: SupabaseClient,
  userId: string,
  params: {
    subjectId: string;
    title: string;
    description: string;
    order: number;
  }
): Promise<string> {
  const { data, error } = await supabase
    .from("units")
    .insert({
      user_id: userId,
      subject_id: params.subjectId,
      title: params.title,
      description: params.description,
      order: params.order,
    })
    .select("id")
    .single();

  if (error) {
    logSupabaseError("[supabase-course] addUnit", error);
    throw error;
  }

  return (data as { id: string }).id;
}

export async function updateUnitInSupabase(
  supabase: SupabaseClient,
  userId: string,
  params: {
    unitId: string;
    title?: string;
    description?: string;
    order?: number;
  }
): Promise<void> {
  const { unitId, ...updates } = params;

  const { error } = await supabase
    .from("units")
    .update(updates)
    .eq("id", unitId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-course] updateUnit", error);
    throw error;
  }
}

export async function removeUnitFromSupabase(
  supabase: SupabaseClient,
  userId: string,
  unitId: string
): Promise<void> {
  const { error } = await supabase
    .from("units")
    .delete()
    .eq("id", unitId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-course] removeUnit", error);
    throw error;
  }
}

export async function addChapterToSupabase(
  supabase: SupabaseClient,
  userId: string,
  params: {
    subjectId: string;
    unitId: string;
    title: string;
    description: string;
    order: number;
  }
): Promise<string> {
  const { data, error } = await supabase
    .from("chapters")
    .insert({
      user_id: userId,
      subject_id: params.subjectId,
      unit_id: params.unitId,
      title: params.title,
      description: params.description,
      order: params.order,
    })
    .select("id")
    .single();

  if (error) {
    logSupabaseError("[supabase-course] addChapter", error);
    throw error;
  }

  return (data as { id: string }).id;
}

export async function updateChapterInSupabase(
  supabase: SupabaseClient,
  userId: string,
  params: {
    chapterId: string;
    title?: string;
    description?: string;
    order?: number;
    unitId?: string;
  }
): Promise<void> {
  const { chapterId, unitId, ...rest } = params;

  const updates: Record<string, unknown> = { ...rest };
  if (unitId !== undefined) updates.unit_id = unitId;

  const { error } = await supabase
    .from("chapters")
    .update(updates)
    .eq("id", chapterId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-course] updateChapter", error);
    throw error;
  }
}

export async function removeChapterFromSupabase(
  supabase: SupabaseClient,
  userId: string,
  chapterId: string
): Promise<void> {
  const { error } = await supabase
    .from("chapters")
    .delete()
    .eq("id", chapterId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-course] removeChapter", error);
    throw error;
  }
}

export async function addResourceToSupabase(
  supabase: SupabaseClient,
  userId: string,
  params: {
    chapterId: string;
    type: ResourceType;
    title: string;
    url: string;
    description?: string;
    storagePath?: string;
  }
): Promise<string> {
  const { data, error } = await supabase
    .from("resources")
    .insert({
      user_id: userId,
      chapter_id: params.chapterId,
      type: params.type,
      title: params.title,
      url: params.url,
      description: params.description ?? null,
      storage_path: params.storagePath ?? null,
    })
    .select("id")
    .single();

  if (error) {
    logSupabaseError("[supabase-course] addResource", error);
    throw error;
  }

  return (data as { id: string }).id;
}

export async function updateResourceInSupabase(
  supabase: SupabaseClient,
  userId: string,
  params: {
    resourceId: string;
    type?: ResourceType;
    title?: string;
    url?: string;
    description?: string | null;
    storagePath?: string | null;
  }
): Promise<void> {
  const { resourceId, storagePath, ...rest } = params;

  const updates: Record<string, unknown> = { ...rest };
  if (storagePath !== undefined) updates.storage_path = storagePath;

  const { error } = await supabase
    .from("resources")
    .update(updates)
    .eq("id", resourceId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-course] updateResource", error);
    throw error;
  }
}

export async function removeResourceFromSupabase(
  supabase: SupabaseClient,
  userId: string,
  resourceId: string
): Promise<void> {
  const { error } = await supabase
    .from("resources")
    .delete()
    .eq("id", resourceId)
    .eq("user_id", userId);

  if (error) {
    logSupabaseError("[supabase-course] removeResource", error);
    throw error;
  }
}

export async function syncChapterResourcesInSupabase(
  supabase: SupabaseClient,
  userId: string,
  params: {
    chapterId: string;
    resources: Resource[];
  }
): Promise<void> {
  const { data: existing, error: existingError } = await supabase
    .from("resources")
    .select("id")
    .eq("chapter_id", params.chapterId)
    .eq("user_id", userId);

  if (existingError) {
    logSupabaseError("[supabase-course] syncChapterResources fetch", existingError);
    throw existingError;
  }

  const existingIds = new Set((existing ?? []).map((r) => (r as { id: string }).id));
  const nextUuidIds = new Set(params.resources.filter((r) => isUuid(r.id)).map((r) => r.id));

  const toDelete = [...existingIds].filter((id) => !nextUuidIds.has(id));
  for (const id of toDelete) {
    await removeResourceFromSupabase(supabase, userId, id);
  }

  for (const r of params.resources) {
    const payload = {
      type: r.type,
      title: r.title,
      url: r.url,
      description: r.description ?? null,
      storagePath: r.storagePath ?? null,
    };

    if (isUuid(r.id)) {
      await updateResourceInSupabase(supabase, userId, {
        resourceId: r.id,
        type: payload.type,
        title: payload.title,
        url: payload.url,
        description: payload.description,
        storagePath: payload.storagePath,
      });
    } else {
      await addResourceToSupabase(supabase, userId, {
        chapterId: params.chapterId,
        type: payload.type,
        title: payload.title,
        url: payload.url,
        description: payload.description ?? undefined,
        storagePath: payload.storagePath ?? undefined,
      });
    }
  }
}

export async function fetchSubjectBySlugFromSupabase(
  supabase: SupabaseClient,
  userId: string,
  slug: string
): Promise<Subject | null> {
  const { data: subjectRow, error: subjectError } = await supabase
    .from("subjects")
    .select("id,slug,code,title,description")
    .eq("slug", slug)
    .eq("user_id", userId)
    .maybeSingle();

  if (subjectError) {
    logSupabaseError("[supabase-course] fetchSubjectBySlug subject", subjectError);
    throw subjectError;
  }

  if (!subjectRow) {
    return null;
  }

  const subject = subjectRow as SubjectRow;

  const { data: unitRows, error: unitsError } = await supabase
    .from("units")
    .select("id,subject_id,title,description,order")
    .eq("subject_id", subject.id)
    .eq("user_id", userId)
    .order("order", { ascending: true });

  if (unitsError) {
    logSupabaseError("[supabase-course] fetchSubjectBySlug units", unitsError);
    throw unitsError;
  }

  const { data: chapterRows, error: chaptersError } = await supabase
    .from("chapters")
    .select("id,subject_id,unit_id,title,description,order")
    .eq("subject_id", subject.id)
    .eq("user_id", userId)
    .order("order", { ascending: true });

  if (chaptersError) {
    logSupabaseError("[supabase-course] fetchSubjectBySlug chapters", chaptersError);
    throw chaptersError;
  }

  const chapters = (chapterRows ?? []) as ChapterRow[];
  const chapterIds = chapters.map((ch) => ch.id);

  let resourceRows: ResourceRow[] = [];
  if (chapterIds.length > 0) {
    const { data: resourcesData, error: resourcesError } = await supabase
      .from("resources")
      .select("id,chapter_id,type,title,url,description,storage_path")
      .in("chapter_id", chapterIds)
      .eq("user_id", userId)
      .order("title", { ascending: true });

    if (resourcesError) {
      logSupabaseError("[supabase-course] fetchSubjectBySlug resources", resourcesError);
      throw resourcesError;
    }
    resourceRows = (resourcesData ?? []) as ResourceRow[];
  }

  const resourcesByChapterId = resourceRows.reduce<Record<string, Resource[]>>((acc, row) => {
    const res: Resource = {
      id: row.id,
      type: row.type,
      title: row.title,
      url: row.url,
      description: row.description ?? undefined,
      storagePath: row.storage_path ?? undefined,
    };
    (acc[row.chapter_id] ??= []).push(res);
    return acc;
  }, {});

  const frontendChapters: Chapter[] = chapters.map((row) => ({
    id: row.id,
    unitId: row.unit_id,
    title: row.title,
    description: row.description ?? "",
    resources: resourcesByChapterId[row.id] ?? [],
  }));

  const unitIdToChapterIds = frontendChapters.reduce<Record<string, string[]>>((acc, ch) => {
    (acc[ch.unitId] ??= []).push(ch.id);
    return acc;
  }, {});

  const frontendUnits: Unit[] = ((unitRows ?? []) as UnitRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    order: row.order,
    chapterIds: unitIdToChapterIds[row.id] ?? [],
  }));

  return {
    id: subject.id,
    slug: subject.slug,
    code: subject.code,
    title: subject.title,
    description: subject.description ?? "",
    units: frontendUnits,
    chapters: frontendChapters,
  };
}
