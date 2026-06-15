import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { VideoCardData } from "@/components/VideoCard";
import { browseCatalog } from "@/lib/api/catalog.functions";
import type { Tier } from "@/lib/tier";

const TIERS: Tier[] = ["basic", "standard", "pro", "premium"];

export function TrendingRail() {
  const [tier, setTier] = useState<Tier>("basic");
  const [activeIndex, setActiveIndex] = useState(0);
  const browse = useServerFn(browseCatalog);

  const { data, isLoading } = useQuery({
    queryKey: ["home-trending", tier],
    queryFn: () => browse({ data: { tier, perPage: 12 } }),
    retry: 1,
    staleTime: 60_000,
  });

  const videos = (data?.videos ?? []) as VideoCardData[];

  const scroll = useCallback(
    (dir: -1 | 1) => {
      if (!videos.length) return;
      setActiveIndex((i) => (i + dir + videos.length) % videos.length);
    },
    [videos.length],
  );

  useEffect(() => {
    if (videos.length < 2) return;
    const timer = setInterval(() => scroll(1), 5000);
    return () => clearInterval(timer);
  }, [videos.length, scroll]);

  useEffect(() => setActiveIndex(0), [tier]);

  const featured = videos[activeIndex];

  return (
    <section className="border-t border-border">
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-3">Live from the floor</p>
            <h2 className="font-display text-4xl md:text-5xl">Trending now.</h2>
          </div>
          <div className="flex gap-1 border border-border rounded-sm p-1">
            {TIERS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTier(t)}
                className={`px-3 py-2 text-[10px] tracking-[0.2em] uppercase rounded-sm transition ${
                  tier === t ? "gold-gradient text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8">
            <div className="aspect-video rounded-sm bg-secondary animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-video rounded-sm bg-secondary animate-pulse" />
              ))}
            </div>
          </div>
        ) : !videos.length ? (
          <div className="text-center py-20 border border-dashed border-border rounded-sm">
            <p className="font-display text-2xl mb-2">The floor is warming up.</p>
            <Link to="/browse" className="text-xs tracking-[0.2em] uppercase text-primary hover:underline">
              Browse anyway →
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 items-start">
            {featured && (
              <Link
                to="/watch/$id"
                params={{ id: featured.id }}
                className="group relative aspect-video overflow-hidden rounded-sm border border-border bg-secondary"
              >
                {featured.thumbnail_url ? (
                  <img
                    src={featured.thumbnail_url}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-display text-6xl text-muted-foreground/20">
                    N
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center shadow-lg">
                    <Play className="w-6 h-6 text-primary-foreground ml-1" fill="currentColor" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-[10px] tracking-[0.3em] text-primary uppercase mb-2">Featured · {tier}</p>
                  <h3 className="font-display text-2xl md:text-3xl line-clamp-2 group-hover:text-primary transition">
                    {featured.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2">
                    ★ {featured.ratings_avg.toFixed(1)} · {featured.views_count.toLocaleString()} views
                  </p>
                </div>
              </Link>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">Up next</p>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => scroll(-1)}
                    className="p-2 border border-border rounded-sm hover:border-primary/50 transition"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scroll(1)}
                    className="p-2 border border-border rounded-sm hover:border-primary/50 transition"
                    aria-label="Next"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {videos.slice(0, 4).map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={`text-left rounded-sm overflow-hidden transition-all duration-300 ${
                      activeIndex === i ? "ring-2 ring-primary scale-[1.02]" : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div className="relative aspect-video bg-secondary border border-border">
                      {v.thumbnail_url ? (
                        <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-display text-2xl text-muted-foreground/30">
                          N
                        </div>
                      )}
                    </div>
                    <p className="text-xs mt-2 truncate px-0.5">{v.title}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-primary hover:underline"
          >
            See the full floor <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
