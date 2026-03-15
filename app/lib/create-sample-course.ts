/**
 * Sample course starter for Supabase.
 * Per-user only. Idempotent: skips if a matching sample course already exists for this user.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  addUnitToSupabase,
  addChapterToSupabase,
  addResourceToSupabase,
} from "./supabase-course";
import { insertSubjectToSupabase } from "./supabase-subjects";
import { logSupabaseError } from "./supabase-error";

const SAMPLE_STRUCTURE = {
  subject: {
    code: "COURSE 101",
    title: "Sample Course",
    description:
      "Example course structure to help you get started organizing materials.",
  },
  units: [
    {
      title: "Unit 1: Introduction",
      description: "Get oriented and understand the big picture for this course.",
      chapters: [
        {
          title: "Chapter 1: Overview",
          description: "High-level overview of the unit and expectations.",
        },
        {
          title: "Chapter 2: Key Concepts",
          description: "Key ideas and terminology you want students to remember.",
        },
      ],
    },
    {
      title: "Unit 2: Core Topics",
      description: "Core topics and concepts that form the heart of the course.",
      chapters: [
        {
          title: "Chapter 1: Overview",
          description: "Introduce the main topics covered in this unit.",
        },
        {
          title: "Chapter 2: Key Concepts",
          description: "Summarize the essential concepts and relationships.",
        },
      ],
    },
    {
      title: "Unit 3: Advanced Topics",
      description: "More advanced or optional topics for deeper exploration.",
      chapters: [
        {
          title: "Chapter 1: Overview",
          description: "Frame the advanced material and why it matters.",
        },
        {
          title: "Chapter 2: Key Concepts",
          description: "Capture the most important advanced ideas and connections.",
        },
      ],
    },
  ],
};

const PLACEHOLDER_RESOURCES = [
  {
    type: "pdf" as const,
    title: "Lecture Notes (PDF)",
    url: "",
    description: "",
  },
  {
    type: "powerpoint" as const,
    title: "Slides (PowerPoint)",
    url: "",
    description: "",
  },
  {
    type: "youtube" as const,
    title: "Video Playlist",
    url: "",
    description: "",
  },
];

export type SampleCourseResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

export async function createSampleCourse(
  supabase: SupabaseClient,
  userId: string
): Promise<SampleCourseResult> {
  try {
    const { data: existing, error: fetchError } = await supabase
      .from("subjects")
      .select("id")
      .eq("user_id", userId)
      .eq("code", SAMPLE_STRUCTURE.subject.code)
      .eq("title", SAMPLE_STRUCTURE.subject.title)
      .maybeSingle();

    if (fetchError) {
      logSupabaseError("[create-sample-course] fetch existing subject", fetchError);
      return { ok: false, error: fetchError.message };
    }

    if (existing) {
      return {
        ok: true,
        message: "You already have a Sample Course. No duplicate created.",
      };
    }

    await insertSubjectToSupabase(supabase, userId, {
      code: SAMPLE_STRUCTURE.subject.code,
      title: SAMPLE_STRUCTURE.subject.title,
      description: SAMPLE_STRUCTURE.subject.description,
    });

    const { data: insertedSubject, error: subjectFetchError } = await supabase
      .from("subjects")
      .select("id")
      .eq("user_id", userId)
      .eq("code", SAMPLE_STRUCTURE.subject.code)
      .eq("title", SAMPLE_STRUCTURE.subject.title)
      .single();

    if (subjectFetchError || !insertedSubject) {
      logSupabaseError("[create-sample-course] fetch inserted subject", subjectFetchError);
      return {
        ok: false,
        error: subjectFetchError?.message ?? "Failed to fetch inserted subject.",
      };
    }

    const subjectId = (insertedSubject as { id: string }).id;
    let chapterOrder = 0;

    for (let u = 0; u < SAMPLE_STRUCTURE.units.length; u++) {
      const unit = SAMPLE_STRUCTURE.units[u];
      const unitId = await addUnitToSupabase(supabase, userId, {
        subjectId,
        title: unit.title,
        description: unit.description,
        order: u + 1,
      });

      for (let c = 0; c < unit.chapters.length; c++) {
        const chapter = unit.chapters[c];
        chapterOrder += 1;
        const chapterId = await addChapterToSupabase(supabase, userId, {
          subjectId,
          unitId,
          title: chapter.title,
          description: chapter.description,
          order: chapterOrder,
        });

        for (const res of PLACEHOLDER_RESOURCES) {
          await addResourceToSupabase(supabase, userId, {
            chapterId,
            type: res.type,
            title: `${chapter.title} - ${res.title}`,
            url: res.url,
            description: res.description,
          });
        }
      }
    }

    return {
      ok: true,
      message: "Sample course created.",
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logSupabaseError("[create-sample-course]", err);
    return { ok: false, error: msg };
  }
}

