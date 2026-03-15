import type { Subject } from "../data/types";
import { generateId } from "./id";

export function addSubject(
  subjects: Subject[],
  data: { code: string; title: string; description: string }
): Subject[] {
  const slug = data.code.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  const newSubject: Subject = {
    id: generateId("subject"),
    slug: slug || generateId("s"),
    code: data.code,
    title: data.title,
    description: data.description,
    units: [],
    chapters: [],
  };
  return [...subjects, newSubject];
}

export function updateSubject(
  subjects: Subject[],
  subjectId: string,
  data: Partial<Pick<Subject, "code" | "title" | "description">>
): Subject[] {
  return subjects.map((s) => {
    if (s.id !== subjectId) return s;
    const updated = { ...s, ...data };
    if (data.code !== undefined) {
      updated.slug = data.code.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") || s.slug;
    }
    return updated;
  });
}

export function removeSubject(subjects: Subject[], subjectId: string): Subject[] {
  return subjects.filter((s) => s.id !== subjectId);
}
