import type { Chapter, Resource, ResourceType, Subject, Unit } from "../data/types";
import { generateId } from "./id";

export function addUnit(subject: Subject, unit: { title: string; description?: string }): Subject {
  const newUnit: Unit = {
    id: generateId("unit"),
    title: unit.title,
    description: unit.description ?? "",
    order: subject.units.length + 1,
    chapterIds: [],
  };
  return {
    ...subject,
    units: [...subject.units, newUnit],
  };
}

export function removeUnit(subject: Subject, unitId: string): Subject {
  return {
    ...subject,
    units: subject.units.filter((u) => u.id !== unitId),
    chapters: subject.chapters.filter((ch) => ch.unitId !== unitId),
  };
}

export function addChapter(
  subject: Subject,
  unitId: string,
  chapter: {
    title: string;
    description: string;
    resources?: Resource[];
  }
): Subject {
  const newChapter: Chapter = {
    id: generateId("ch"),
    unitId,
    title: chapter.title,
    description: chapter.description,
    resources: chapter.resources ?? [],
  };
  const unit = subject.units.find((u) => u.id === unitId);
  if (!unit) return subject;
  return {
    ...subject,
    units: subject.units.map((u) =>
      u.id === unitId
        ? { ...u, chapterIds: [...u.chapterIds, newChapter.id] }
        : u
    ),
    chapters: [...subject.chapters, newChapter],
  };
}

export function removeChapter(subject: Subject, chapterId: string): Subject {
  const chapter = subject.chapters.find((c) => c.id === chapterId);
  if (!chapter) return subject;
  return {
    ...subject,
    units: subject.units.map((u) =>
      u.id === chapter.unitId
        ? { ...u, chapterIds: u.chapterIds.filter((id) => id !== chapterId) }
        : u
    ),
    chapters: subject.chapters.filter((c) => c.id !== chapterId),
  };
}

export function updateChapter(
  subject: Subject,
  chapterId: string,
  updates: Partial<Pick<Chapter, "title" | "description" | "resources">>
): Subject {
  return {
    ...subject,
    chapters: subject.chapters.map((ch) =>
      ch.id === chapterId ? { ...ch, ...updates } : ch
    ),
  };
}

export function updateUnit(
  subject: Subject,
  unitId: string,
  updates: Partial<Pick<Unit, "title" | "description" | "order">>
): Subject {
  return {
    ...subject,
    units: subject.units.map((u) => (u.id === unitId ? { ...u, ...updates } : u)),
  };
}

export function deepCloneSubject(subject: Subject): Subject {
  return JSON.parse(JSON.stringify(subject));
}

export function createEmptyResource(type: ResourceType = "link"): Resource {
  return {
    id: generateId("res"),
    type,
    title: "",
    url: "",
  };
}
