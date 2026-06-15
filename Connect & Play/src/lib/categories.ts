export type Category = {
  slug: string;
  label: string;
  keywords: string[];
  searchQuery: string;
  /** Eporner API gay filter: 0 = straight (default), 1 = gay only */
  epornerGay?: 0 | 1 | 2;
};

export const CATEGORIES: Category[] = [
  { slug: "amateur", label: "Amateur", keywords: ["amateur", "homemade"], searchQuery: "amateur" },
  { slug: "couples", label: "Couples", keywords: ["couple", "couples"], searchQuery: "couple" },
  { slug: "solo", label: "Solo", keywords: ["solo", "masturbation"], searchQuery: "solo" },
  { slug: "lesbian", label: "Lesbian", keywords: ["lesbian"], searchQuery: "lesbian" },
  {
    slug: "gay",
    label: "Gay",
    keywords: ["gay", "m2m", "man on man", "twink", "bareback"],
    searchQuery: "gay",
    epornerGay: 1,
  },
  { slug: "milf", label: "MILF", keywords: ["milf", "mature"], searchQuery: "milf" },
  { slug: "teen", label: "18+ Teen", keywords: ["teen", "18+", "young"], searchQuery: "teen" },
  { slug: "anal", label: "Anal", keywords: ["anal"], searchQuery: "anal" },
  { slug: "pov", label: "POV", keywords: ["pov", "point of view"], searchQuery: "pov" },
  { slug: "bdsm", label: "BDSM", keywords: ["bdsm", "bondage", "fetish"], searchQuery: "bdsm" },
  { slug: "ebony", label: "Ebony", keywords: ["ebony", "black"], searchQuery: "ebony" },
  { slug: "asian", label: "Asian", keywords: ["asian", "japanese", "thai"], searchQuery: "asian" },
  { slug: "latina", label: "Latina", keywords: ["latina", "latin"], searchQuery: "latina" },
];

export const getCategory = (slug: string) =>
  CATEGORIES.find((c) => c.slug === slug);
