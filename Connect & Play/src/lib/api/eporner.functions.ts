import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { VideoCardData } from "@/components/VideoCard";
import { getCategory } from "@/lib/categories";
import {
  getEpornerVideoById,
  searchEpornerVideos,
  type EpornerOrder,
  type EpornerVideo,
} from "@/lib/api/eporner";
import { CATALOG_CREATOR_HANDLE } from "@/lib/brand";

const orderSchema = z.enum([
  "latest",
  "longest",
  "shortest",
  "top-rated",
  "most-popular",
  "top-weekly",
  "top-monthly",
]);

export function epornerToCard(v: EpornerVideo): VideoCardData {
  return {
    id: v.id,
    title: v.title,
    thumbnail_url: v.default_thumb?.src ?? null,
    tier: "basic",
    views_count: v.views,
    ratings_avg: parseFloat(v.rate) || 0,
    ratings_count: 0,
    profiles: { handle: CATALOG_CREATOR_HANDLE },
  };
}

/** Browse videos live from Eporner, optionally filtered by site category slug. */
export const browseEpornerVideos = createServerFn({ method: "GET" })
  .inputValidator(
    z.object({
      category: z.string().optional(),
      page: z.number().int().min(1).default(1),
      perPage: z.number().int().min(1).max(60).default(60),
      order: orderSchema.default("most-popular"),
    }),
  )
  .handler(async ({ data }) => {
    const cat = data.category ? getCategory(data.category) : null;
    const query = cat?.searchQuery ?? "all";

    const res = await searchEpornerVideos({
      query,
      page: data.page,
      per_page: data.perPage,
      thumbsize: "big",
      order: data.order as EpornerOrder,
    });

    return {
      videos: res.videos.map(epornerToCard),
      page: res.page,
      totalPages: res.total_pages,
      totalCount: res.total_count,
      query,
    };
  });

/** Fetch a single Eporner video for the watch page (non-UUID ids). */
export const getEpornerVideo = createServerFn({ method: "GET" })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    const v = await getEpornerVideoById(data.id, "big");
    return {
      id: v.id,
      title: v.title,
      description: `${v.length_min} · ★ ${v.rate} · ${v.views.toLocaleString()} views · ${v.keywords}`,
      thumbnail_url: v.default_thumb?.src ?? null,
      video_url: v.embed,
      tier: "basic" as const,
      views_count: v.views,
      ratings_avg: parseFloat(v.rate) || 0,
      ratings_count: 0,
      profiles: { handle: CATALOG_CREATOR_HANDLE, bio: null },
    };
  });
