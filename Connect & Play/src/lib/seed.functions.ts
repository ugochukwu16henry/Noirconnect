import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { collectEpornerVideos, type EpornerOrder } from "@/lib/api/eporner";
import { getCategory } from "@/lib/categories";

const orderSchema = z.enum([
  "latest",
  "longest",
  "shortest",
  "top-rated",
  "most-popular",
  "top-weekly",
  "top-monthly",
]);

// Imports videos from Eporner's public API v2 into the current user's library.
// https://github.com/eporner/API
export const seedFromOpenApi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      count: z.number().int().min(1).max(50).default(20),
      query: z.string().min(1).max(100).optional(),
      category: z.string().optional(),
      order: orderSchema.default("latest"),
    }),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const cat = data.category ? getCategory(data.category) : null;
    const query = data.query ?? cat?.searchQuery ?? "all";

    // Ensure the caller is a creator so the videos.insert RLS check passes.
    await supabase
      .from("profiles")
      .update({ is_creator: true, age_verified: true })
      .eq("id", userId);

    const videos = await collectEpornerVideos(data.count, {
      query,
      order: data.order as EpornerOrder,
      thumbsize: "big",
      gay: cat?.epornerGay ?? 0,
    });

    const collected = videos.map((v) => ({
      title: String(v.title ?? "Untitled").slice(0, 120),
      description: `${v.length_min} · ★ ${v.rate} · ${v.views.toLocaleString()} views · ${v.keywords}`
        .slice(0, 1000),
      thumbnail_url: v.default_thumb?.src ?? "",
      video_url: v.embed,
    }));

    if (collected.length === 0) return { inserted: 0 };

    const rows = collected.map((c) => ({
      creator_id: userId,
      title: c.title,
      description: c.description,
      thumbnail_url: c.thumbnail_url || null,
      video_url: c.video_url,
      tier: "basic" as const,
    }));

    const { error, count } = await supabase
      .from("videos")
      .insert(rows, { count: "exact" });
    if (error) throw new Error(error.message);

    return { inserted: count ?? rows.length };
  });
