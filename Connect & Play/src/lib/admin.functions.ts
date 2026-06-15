import { createServerFn } from "@tanstack/react-start";
import { createMiddleware } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

async function assertAdmin(
  supabase: SupabaseClient<Database>,
  userId: string,
  email?: string,
) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", userId)
    .maybeSingle();

  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const isAdmin =
    profile?.is_admin === true ||
    (!!adminEmail && !!email && email.toLowerCase() === adminEmail);

  if (!isAdmin) throw new Error("Forbidden: admin access required");
}

export const requireAdmin = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const email =
      typeof context.claims.email === "string" ? context.claims.email : undefined;
    await assertAdmin(context.supabase, context.userId, email);
    return next({ context });
  });

export const checkAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email =
      typeof context.claims.email === "string" ? context.claims.email : undefined;
    try {
      await assertAdmin(context.supabase, context.userId, email);
      return true;
    } catch {
      return false;
    }
  });

export type RatingRow = {
  id: string;
  stars: number;
  created_at: string;
  video_title: string;
  video_id: string | null;
  external_id: string | null;
  rater_id: string;
  rater_handle: string;
  source: "upload" | "catalog";
};

async function handlesFor(
  supabase: SupabaseClient<Database>,
  userIds: string[],
): Promise<Map<string, string>> {
  if (userIds.length === 0) return new Map();
  const { data } = await supabase.from("profiles").select("id, handle").in("id", userIds);
  return new Map((data ?? []).map((p) => [p.id, p.handle]));
}

/** All ratings across uploaded and catalogue videos — admin only. */
export const getRatingsDashboard = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const { supabase } = context;

    const [uploaded, catalog] = await Promise.all([
      supabase
        .from("ratings")
        .select("id, stars, created_at, user_id, video_id, videos(title)")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("external_ratings")
        .select("id, stars, created_at, user_id, external_id, video_title")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);

    if (uploaded.error) throw new Error(uploaded.error.message);
    // external_ratings table may not exist until migration is applied
    const catalogRows = catalog.error ? [] : (catalog.data ?? []);

    const userIds = [
      ...new Set([
        ...(uploaded.data ?? []).map((r) => r.user_id),
        ...catalogRows.map((r) => r.user_id),
      ]),
    ];
    const handles = await handlesFor(supabase, userIds);

    const rows: RatingRow[] = [];

    for (const r of uploaded.data ?? []) {
      const video = r.videos as { title: string } | null;
      rows.push({
        id: r.id,
        stars: r.stars,
        created_at: r.created_at,
        video_title: video?.title ?? "Unknown video",
        video_id: r.video_id,
        external_id: null,
        rater_id: r.user_id,
        rater_handle: handles.get(r.user_id) ?? "unknown",
        source: "upload",
      });
    }

    for (const r of catalogRows) {
      rows.push({
        id: r.id,
        stars: r.stars,
        created_at: r.created_at,
        video_title: r.video_title,
        video_id: null,
        external_id: r.external_id,
        rater_id: r.user_id,
        rater_handle: handles.get(r.user_id) ?? "unknown",
        source: "catalog",
      });
    }

    rows.sort((a, b) => b.created_at.localeCompare(a.created_at));

    return {
      ratings: rows.slice(0, 200),
      total: rows.length,
      uniqueRaters: new Set(rows.map((r) => r.rater_id)).size,
    };
  });
