import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/Nav";
import { useEffect, useState } from "react";
import { tierBadgeClass, TIER_META } from "@/lib/tier";
import { toast } from "sonner";
import { detectEmbed } from "@/lib/embed";
import { getCatalogVideo } from "@/lib/api/catalog.functions";
import { SITE_NAME } from "@/lib/brand";
import { isCatalogId } from "@/lib/catalog-id";
import { isPremiumLocked } from "@/lib/premium-gate";

export const Route = createFileRoute("/watch/$id")({
  head: () => ({ meta: [{ title: `Watch — ${SITE_NAME}` }] }),
  component: Watch,
});

function Watch() {
  const { id } = Route.useParams();
  const catalog = isCatalogId(id);
  const qc = useQueryClient();
  const fetchCatalog = useServerFn(getCatalogVideo);
  const [userId, setUserId] = useState<string | null>(null);
  const [myRating, setMyRating] = useState<number | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null));
  }, []);

  const { data: v, isError, error } = useQuery({
    queryKey: ["video", id, catalog],
    queryFn: async () => {
      if (catalog) return fetchCatalog({ data: { id } });
      const { data, error } = await supabase
        .from("videos")
        .select("id,title,description,thumbnail_url,video_url,tier,views_count,ratings_avg,ratings_count,profiles(handle,bio)")
        .eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!userId || !v) return;
    if (catalog) {
      supabase.from("external_ratings").select("stars")
        .eq("external_id", id).eq("user_id", userId).maybeSingle()
        .then(({ data }) => setMyRating(data?.stars ?? null));
      return;
    }
    supabase.rpc("increment_video_views", { p_video_id: v.id });
    supabase.from("ratings").select("stars").eq("video_id", v.id).eq("user_id", userId).maybeSingle()
      .then(({ data }) => setMyRating(data?.stars ?? null));
  }, [userId, v, catalog, id]);

  const rate = async (stars: number) => {
    if (!userId) { toast.error("Sign in to rate"); return; }
    if (!v) return;
    if (catalog) {
      const { error } = await supabase.from("external_ratings").upsert(
        { external_id: id, video_title: v.title, user_id: userId, stars },
        { onConflict: "external_id,user_id" },
      );
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from("ratings").upsert(
        { video_id: v.id, user_id: userId, stars },
        { onConflict: "video_id,user_id" },
      );
      if (error) { toast.error(error.message); return; }
    }
    setMyRating(stars);
    toast.success(`Rated ${stars}★`);
    qc.invalidateQueries({ queryKey: ["video", id] });
  };

  if (isError) {
    return (
      <div className="min-h-screen">
        <Nav />
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <p className="font-display text-3xl mb-3">Video unavailable</p>
          <p className="text-sm text-muted-foreground mb-8">{(error as Error).message}</p>
          <Link to="/browse" className="text-primary text-xs tracking-[0.2em] uppercase hover:underline">Back to browse</Link>
        </div>
      </div>
    );
  }

  if (!v) return <div className="min-h-screen"><Nav /><p className="p-12 text-muted-foreground">Loading…</p></div>;

  const locked = isPremiumLocked(v.tier);

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="aspect-video bg-secondary rounded-sm overflow-hidden border border-border relative">
          {locked ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-background/70 backdrop-blur-md text-center px-6">
              <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-4">Premium · Locked</p>
              <p className="font-display text-3xl mb-4">A members-only piece.</p>
              <Link to="/premium" className="gold-gradient text-primary-foreground px-6 py-3 text-xs tracking-[0.25em] uppercase rounded-sm">
                Unlock with Premium
              </Link>
            </div>
          ) : (() => {
            const embed = detectEmbed(v.video_url);
            if (embed.embedUrl) {
              return (
                <iframe
                  src={embed.embedUrl}
                  className="w-full h-full"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              );
            }
            if (v.video_url && embed.kind === "file") {
              return <video src={v.video_url} poster={v.thumbnail_url ?? undefined} controls controlsList="nodownload" className="w-full h-full object-contain bg-black" />;
            }
            if (v.video_url) {
              // Unknown URL — try video tag as a last resort
              return <video src={v.video_url} poster={v.thumbnail_url ?? undefined} controls className="w-full h-full object-contain bg-black" />;
            }
            return v.thumbnail_url ? (
              <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-display text-6xl text-muted-foreground/30">N</div>
            );
          })()}
        </div>

        <div className="flex items-start justify-between gap-6 mt-8">
          <div className="min-w-0">
            <span className={`inline-block text-[10px] tracking-[0.2em] uppercase px-2 py-1 border rounded-sm mb-3 ${tierBadgeClass(v.tier)}`}>
              {v.tier} · {TIER_META[v.tier].description}
            </span>
            <h1 className="font-display text-4xl mb-2">{v.title}</h1>
            <p className="text-sm text-muted-foreground">
              @{(v as any).profiles?.handle} · {v.views_count.toLocaleString()} views · ★ {v.ratings_avg.toFixed(2)} ({v.ratings_count})
            </p>
          </div>
        </div>

        <div className="border border-border rounded-sm p-6 mt-8 bg-card">
          <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">Rate this video</p>
          <div className="flex gap-2">
            {[1,2,3,4,5].map((s) => (
              <button key={s} onClick={() => rate(s)}
                className={`text-2xl transition ${myRating && s <= myRating ? "text-primary" : "text-muted-foreground hover:text-primary"}`}>
                ★
              </button>
            ))}
          </div>
          {myRating && <p className="text-xs text-muted-foreground mt-3">You rated this {myRating}★</p>}
          {!userId && <p className="text-xs text-muted-foreground mt-3">Sign in to leave a rating.</p>}
        </div>

        {v.description && (
          <div className="mt-8">
            <p className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase mb-2">Description</p>
            <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{v.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
