export type ResourceType = "pdf" | "powerpoint" | "youtube" | "link";

export interface Resource {
  id: string;
  type: ResourceType;
  title: string;
  url: string;
  description?: string;
  storagePath?: string;
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  unitId: string;
  resources: Resource[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  order: number;
  chapterIds: string[];
}

export interface Subject {
  id: string;
  slug: string;
  code: string;
  title: string;
  description: string;
  units: Unit[];
  chapters: Chapter[];
}

