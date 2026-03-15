import { createClient } from "./supabase/client";

const BUCKET = "course-files";

/**
 * Storage errors can have message, code, etc. Log with bucket and path for RLS debugging.
 */
function logStorageError(
  prefix: string,
  error: unknown,
  opts: { bucket: string; path?: string }
): void {
  const e = error as { message?: string; code?: string; details?: string; hint?: string } | null;
  const parts = [
    prefix,
    `bucket: ${opts.bucket}`,
    opts.path != null ? `path: ${opts.path}` : null,
    `message: ${e?.message ?? String(error)}`,
    e?.code != null ? `code: ${e.code}` : null,
    e?.details != null ? `details: ${e.details}` : null,
    e?.hint != null ? `hint: ${e.hint}` : null,
  ].filter(Boolean);
  console.error(parts.join(" | "));
}

/** Signed URL expiration in seconds (5 min). Short-lived for security. */
export const SIGNED_URL_EXPIRES_IN = 300;

/**
 * Public URL. Only use when the bucket is PUBLIC.
 * For private buckets we use getCourseFileSignedUrl only.
 */
export function getCourseFilePublicUrl(storage_path: string): string {
  const supabase = createClient();
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storage_path);
  return data.publicUrl;
}

/**
 * Signed URL for a file in the private bucket. Access is checked via RLS.
 * Use this when opening PDF/PowerPoint so the URL is short-lived.
 * @throws on failure (e.g. RLS denial, missing file)
 */
export async function getCourseFileSignedUrl(
  storage_path: string,
  expiresIn = SIGNED_URL_EXPIRES_IN
): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storage_path, expiresIn);
  if (error) {
    logStorageError("[storage] getCourseFileSignedUrl", error, { bucket: BUCKET, path: storage_path });
    throw error;
  }
  if (!data?.signedUrl) {
    logStorageError("[storage] getCourseFileSignedUrl no URL", new Error("No signed URL returned"), {
      bucket: BUCKET,
      path: storage_path,
    });
    throw new Error("Could not generate secure link");
  }
  return data.signedUrl;
}

/**
 * Upload path shape for RLS: users/{userId}/subjects/{subjectId}/chapters/{chapterId}/{filename}
 * Storage RLS policies must allow INSERT/SELECT only when path starts with users/{auth.uid()}/
 */
function buildUploadPath(userId: string, subjectId: string, chapterId: string, filename: string): string {
  return `users/${userId}/subjects/${subjectId}/chapters/${chapterId}/${filename}`;
}

/**
 * Upload a file to user-scoped storage.
 * Path: users/{userId}/subjects/{subjectId}/chapters/{chapterId}/{filename}
 * Standard upload is fine for small files; for larger files (e.g. > 6MB),
 * consider switching to resumable uploads for better performance and reliability.
 */
export async function uploadCourseFile(params: {
  userId: string;
  subjectId: string;
  chapterId: string;
  file: File;
}): Promise<{ storage_path: string; url: string }> {
  const supabase = createClient();
  const safeName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = buildUploadPath(params.userId, params.subjectId, params.chapterId, safeName);

  console.log("[storage] uploadCourseFile path:", path);

  const { error } = await supabase.storage.from(BUCKET).upload(path, params.file, {
    upsert: true,
  });

  if (error) {
    logStorageError("[storage] uploadCourseFile", error, { bucket: BUCKET, path });
    throw error;
  }

  // Private bucket: do not persist a public URL. Access via getCourseFileSignedUrl when opening.
  return {
    storage_path: path,
    url: "#",
  };
}
