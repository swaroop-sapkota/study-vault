/**
 * Log Supabase/PostgREST errors with message, code, details, and hint.
 */
type SupabaseLikeError = {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
};

export function logSupabaseError(prefix: string, error: unknown): void {
  const e = error as SupabaseLikeError | null | undefined;
  const parts = [
    prefix,
    `message: ${e?.message ?? String(error)}`,
    e?.code != null ? `code: ${e.code}` : null,
    e?.details != null ? `details: ${e.details}` : null,
    e?.hint != null ? `hint: ${e.hint}` : null,
  ].filter(Boolean);
  console.error(parts.join(" | "));
}

export function formatSupabaseErrorForUser(error: unknown): string {
  const e = error as SupabaseLikeError | null | undefined;
  return e?.message ?? (error instanceof Error ? error.message : String(error));
}
