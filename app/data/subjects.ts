export interface Subject {
  id: string;
  slug: string;
  title: string;
  code: string;
  description: string;
}

export const subjects: Subject[] = [
  {
    id: "chem-1411",
    slug: "chem-1411",
    title: "Chemistry 1411",
    code: "CHEM 1411",
    description:
      "General chemistry. PDFs, slides, and video playlists organized by unit and chapter.",
  },
];
