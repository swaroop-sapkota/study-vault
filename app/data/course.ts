export type ResourceType = "pdf" | "powerpoint" | "youtube" | "link";

export interface Resource {
  id: string;
  type: ResourceType;
  title: string;
  url: string;
  description?: string;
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

export interface Course {
  id: string;
  title: string;
  code: string;
  units: Unit[];
  chapters: Chapter[];
}

export const course: Course = {
  id: "chem-1411",
  title: "Chemistry 1411 Course Library",
  code: "CHEM 1411",
  units: [
    {
      id: "unit-1",
      title: "Unit 1: Learning the ABCs of Chemistry",
      description: "Foundational concepts that underpin all of general chemistry.",
      order: 1,
      chapterIds: ["ch-1", "ch-2", "ch-3"],
    },
    {
      id: "unit-2",
      title: "Unit 2: Stoichiometry and Energy",
      description: "Quantitative relationships and the energetics of chemical processes.",
      order: 2,
      chapterIds: ["ch-4", "ch-5", "ch-9"],
    },
    {
      id: "unit-3",
      title: "Unit 3: Electrons and Molecules",
      description: "Electronic structure, periodic trends, and chemical bonding.",
      order: 3,
      chapterIds: ["ch-6", "ch-7", "ch-8"],
    },
  ],
  chapters: [
    {
      id: "ch-1",
      unitId: "unit-1",
      title: "Chapter 1: Essential Ideas",
      description:
        "Core ideas such as measurements, classification of matter, and basic atomic theory.",
      resources: [
        {
          id: "ch1-pdf",
          type: "pdf",
          title: "Essential Ideas Notes (PDF)",
          description: "Printable notes covering key definitions and example problems.",
          url: "#",
        },
        {
          id: "ch1-ppt",
          type: "powerpoint",
          title: "Lecture Slides (PowerPoint)",
          description: "Slide deck used in class for Chapter 1.",
          url: "#",
        },
        {
          id: "ch1-yt",
          type: "youtube",
          title: "Essential Ideas YouTube Playlist",
          description: "Short videos reinforcing the main concepts from Chapter 1.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-2",
      unitId: "unit-1",
      title: "Chapter 2: Atoms, Molecules, and Ions",
      description:
        "Structure of atoms, formation of ions, and the basics of chemical formulas.",
      resources: [
        {
          id: "ch2-pdf",
          type: "pdf",
          title: "Atoms, Molecules, and Ions (PDF)",
          description: "Summary of particle-level models with worked examples.",
          url: "#",
        },
        {
          id: "ch2-ppt",
          type: "powerpoint",
          title: "Chapter 2 Slides",
          description: "Conceptual diagrams and practice problems.",
          url: "#",
        },
        {
          id: "ch2-yt",
          type: "youtube",
          title: "Structure of Matter Playlist",
          description: "Curated videos explaining atomic structure and bonding.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-3",
      unitId: "unit-1",
      title: "Chapter 3: Composition of Substances and Solution",
      description:
        "Chemical composition, molar mass, and solution concentration ideas.",
      resources: [
        {
          id: "ch3-pdf",
          type: "pdf",
          title: "Composition of Substances Notes",
          description: "Guided notes with practice calculating composition.",
          url: "#",
        },
        {
          id: "ch3-ppt",
          type: "powerpoint",
          title: "Composition & Solutions Slides",
          description: "Key examples for composition and solution calculations.",
          url: "#",
        },
        {
          id: "ch3-yt",
          type: "youtube",
          title: "Solutions and Concentration Playlist",
          description: "Video walkthroughs of concentration and dilution problems.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-4",
      unitId: "unit-2",
      title: "Chapter 4: Stoichiometry",
      description:
        "Mole ratios, limiting reactants, and percent yield in chemical reactions.",
      resources: [
        {
          id: "ch4-pdf",
          type: "pdf",
          title: "Stoichiometry Problem Set",
          description: "Practice problems on balanced equations and mole ratios.",
          url: "#",
        },
        {
          id: "ch4-ppt",
          type: "powerpoint",
          title: "Stoichiometry Lecture Slides",
          description: "Worked examples from lecture.",
          url: "#",
        },
        {
          id: "ch4-yt",
          type: "youtube",
          title: "Stoichiometry Playlist",
          description: "Step-by-step stoichiometry tutorials.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-5",
      unitId: "unit-2",
      title: "Chapter 5: Thermochemistry",
      description:
        "Heat, work, enthalpy, and calorimetry, with a focus on energy changes.",
      resources: [
        {
          id: "ch5-pdf",
          type: "pdf",
          title: "Thermochemistry Summary",
          description: "Formulas, sign conventions, and worked examples.",
          url: "#",
        },
        {
          id: "ch5-ppt",
          type: "powerpoint",
          title: "Thermochemistry Slides",
          description: "Visual explanations of energy flow and enthalpy.",
          url: "#",
        },
        {
          id: "ch5-yt",
          type: "youtube",
          title: "Thermochemistry Playlist",
          description: "Video demonstrations of calorimetry and energy problems.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-9",
      unitId: "unit-2",
      title: "Chapter 9: Gases",
      description:
        "Gas laws, kinetic molecular theory, and quantitative gas calculations.",
      resources: [
        {
          id: "ch9-pdf",
          type: "pdf",
          title: "Gas Laws Notes",
          description: "Summary tables for Boyle's, Charles's, and ideal gas law.",
          url: "#",
        },
        {
          id: "ch9-ppt",
          type: "powerpoint",
          title: "Gases Lecture Slides",
          description: "Concept checks and sample calculations.",
          url: "#",
        },
        {
          id: "ch9-yt",
          type: "youtube",
          title: "Gas Laws Playlist",
          description: "Video examples of common gas law problems.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-6",
      unitId: "unit-3",
      title:
        "Chapter 6: Electronic Structure and Periodic Properties of Elements",
      description:
        "Quantum ideas, electron configurations, and periodic trends in properties.",
      resources: [
        {
          id: "ch6-pdf",
          type: "pdf",
          title: "Electronic Structure Guide",
          description: "Orbital diagrams, configurations, and trend summaries.",
          url: "#",
        },
        {
          id: "ch6-ppt",
          type: "powerpoint",
          title: "Electronic Structure Slides",
          description: "Visuals for orbitals and periodic trends.",
          url: "#",
        },
        {
          id: "ch6-yt",
          type: "youtube",
          title: "Electronic Structure Playlist",
          description: "Explainers for quantum numbers and configurations.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-7",
      unitId: "unit-3",
      title: "Chapter 7: Chemical Bonding and Molecular Geometry",
      description:
        "Bond types, Lewis structures, VSEPR, and three-dimensional molecular shapes.",
      resources: [
        {
          id: "ch7-pdf",
          type: "pdf",
          title: "Bonding & Geometry Notes",
          description: "Lewis structures and geometry practice.",
          url: "#",
        },
        {
          id: "ch7-ppt",
          type: "powerpoint",
          title: "Bonding and Geometry Slides",
          description: "Shape visualizations and polarity examples.",
          url: "#",
        },
        {
          id: "ch7-yt",
          type: "youtube",
          title: "Molecular Geometry Playlist",
          description: "Video walkthroughs of shape prediction.",
          url: "#",
        },
      ],
    },
    {
      id: "ch-8",
      unitId: "unit-3",
      title: "Chapter 8: Advanced Bonding Theories",
      description:
        "Valence bond theory, hybridization, and molecular orbital theory.",
      resources: [
        {
          id: "ch8-pdf",
          type: "pdf",
          title: "Advanced Bonding Notes",
          description: "Concept summaries and practice problems.",
          url: "#",
        },
        {
          id: "ch8-ppt",
          type: "powerpoint",
          title: "Advanced Bonding Slides",
          description: "Diagrams for hybridization and molecular orbitals.",
          url: "#",
        },
        {
          id: "ch8-yt",
          type: "youtube",
          title: "Advanced Bonding Playlist",
          description: "Videos on hybridization and MO diagrams.",
          url: "#",
        },
      ],
    },
  ],
};

