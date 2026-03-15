import { NextResponse } from "next/server";
import { createClient } from "@/app/lib/supabase/server";
import { createSampleCourse } from "@/app/lib/create-sample-course";

export const dynamic = "force-dynamic";

/**
 * POST /api/create-sample-course
 * Creates a sample course for the current user.
 * Idempotent: if a matching sample course already exists, no duplicate is created.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { success: false, error: "Not signed in" },
      { status: 401 }
    );
  }

  const result = await createSampleCourse(supabase, user.id);

  if (result.ok) {
    return NextResponse.json({ success: true, message: result.message }, { status: 200 });
  }

  return NextResponse.json(
    { success: false, error: result.error },
    { status: 500 }
  );
}

