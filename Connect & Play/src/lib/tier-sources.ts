import type { Tier } from "@/lib/tier";

/** Lustpress sources surfaced on the Standard floor (720p tier). */
export const LUSTPRESS_STANDARD_SOURCES = ["redtube", "xvideos", "youporn"] as const;

/** Lustpress sources surfaced on the Pro floor (1080p tier). */
export const LUSTPRESS_PRO_SOURCES = ["pornhub", "xhamster"] as const;

export type LustpressSource =
  | (typeof LUSTPRESS_STANDARD_SOURCES)[number]
  | (typeof LUSTPRESS_PRO_SOURCES)[number];

export function lustpressSourcesForTier(tier: Tier | "all"): LustpressSource[] {
  if (tier === "standard") return [...LUSTPRESS_STANDARD_SOURCES];
  if (tier === "pro") return [...LUSTPRESS_PRO_SOURCES];
  if (tier === "all") return [...LUSTPRESS_STANDARD_SOURCES, ...LUSTPRESS_PRO_SOURCES];
  return [];
}

export function usesEporner(tier: Tier | "all") {
  return tier === "all" || tier === "basic";
}

export function usesLustpress(tier: Tier | "all") {
  return tier === "all" || tier === "standard" || tier === "pro";
}

export function usesXvideosPremium(tier: Tier | "all") {
  return tier === "premium";
}
