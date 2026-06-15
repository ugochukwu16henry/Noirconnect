import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Nav } from "@/components/Nav";
import { VideoCard, type VideoCardData } from "@/components/VideoCard";
import { useState } from "react";
import type { Tier } from "@/lib/tier";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { browseEpornerVideos } from "@/lib/api/eporner.functions";
import { SITE_NAME } from "@/lib/brand";
import { z } from "zod";

const searchSchema = z.object({ cat: z.string().optional() });

export const Route = createFileRoute("/browse")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: `Browse — ${SITE_NAME}` },
      { name: "description", content: "Browse verified UGC by category and tier." },
    ],
  }),
  component: Browse,
});

const TIERS: Array<Tier | "all"> = ["all", "basic", "standard", "pro", "premium"];

function Browse() {
  const { cat } = Route.useSearch();
  const category = cat ? getCategory(cat) : null;
  const [tier, setTier] = useState<Tier | "all">("all");
  const browse = useServerFn(browseEpornerVideos);

  const { data, isLoading } = useQuery({
    queryKey: ["catalog-videos", tier, cat ?? "all"],
    queryFn: async () => {
      const res = await browse({ data: { category: cat, perPage: 60, order: "most-popular" } });
      let videos = res.videos as VideoCardData[];
      if (tier !== "all") videos = videos.filter((v) => v.tier === tier);
      return videos;
    },
  });

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">
              {category ? "Category" : "The Floor"}
            </p>
            <h1 className="font-display text-5xl">{category ? category.label : "Browse"}</h1>
          </div>
          <div className="flex gap-1 border border-border rounded-sm p-1">
            {TIERS.map((t) => (
              <button
                key={t}
                onClick={() => setTier(t)}
                className={`px-4 py-2 text-[10px] tracking-[0.2em] uppercase rounded-sm transition ${
                  tier === t ? "gold-gradient text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          <Link
            to="/browse"
            className={`px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase border rounded-sm transition ${
              !cat ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to="/browse"
              search={{ cat: c.slug }}
              className={`px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase border rounded-sm transition ${
                cat === c.slug ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </Link>
          ))}
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : !data || data.length === 0 ? (
          <div className="text-center py-32 border border-dashed border-border rounded-sm">
            <p className="font-display text-2xl mb-2">The floor is quiet.</p>
            <p className="text-muted-foreground text-sm">No videos here yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data.map((v) => <VideoCard key={v.id} v={v} />)}
          </div>
        )}
      </div>
    </div>
  );
}
