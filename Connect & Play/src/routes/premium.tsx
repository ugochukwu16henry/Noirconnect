import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Nav } from "@/components/Nav";
import { VideoCard, type VideoCardData } from "@/components/VideoCard";
import { browseCatalog } from "@/lib/api/catalog.functions";
import { CATEGORIES } from "@/lib/categories";
import { SITE_NAME } from "@/lib/brand";
import { useState } from "react";

export const Route = createFileRoute("/premium")({
  head: () => ({
    meta: [
      { title: `Premium — ${SITE_NAME}` },
      { name: "description", content: `${SITE_NAME} Premium membership.` },
    ],
  }),
  component: Premium,
});

function Premium() {
  const [cat, setCat] = useState<string | undefined>();
  const browse = useServerFn(browseCatalog);
  const category = cat ? CATEGORIES.find((c) => c.slug === cat) : null;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["premium-catalog", cat ?? "all"],
    queryFn: () =>
      browse({
        data: {
          tier: "premium",
          category: cat,
          perPage: 48,
        },
      }),
    retry: 1,
  });

  const videos = (data?.videos ?? []) as VideoCardData[];
  const warning = data?.warning;

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="max-w-3xl mx-auto text-center mb-14">
          <p className="text-[10px] tracking-[0.4em] text-primary uppercase mb-6">Members · Premium</p>
          <h1 className="font-display text-5xl md:text-6xl mb-6">The locked floor.</h1>
          <p className="text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Premium unlocks our curated catalogue — top-rated scenes surfaced through our premium feed.
            Membership billing ships after merchant approval; browse the floor below.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-10 justify-center">
          <button
            type="button"
            onClick={() => setCat(undefined)}
            className={`px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase border rounded-sm transition ${
              !cat ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCat(c.slug)}
              className={`px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase border rounded-sm transition ${
                cat === c.slug ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {category && (
          <p className="text-xs text-muted-foreground text-center mb-8">
            Showing {category.label} · Premium floor
          </p>
        )}

        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading premium catalogue…</p>
        ) : isError ? (
          <div className="text-center py-24 border border-dashed border-border rounded-sm max-w-lg mx-auto">
            <p className="font-display text-2xl mb-2">Could not load premium videos.</p>
            <p className="text-muted-foreground text-sm">{(error as Error).message}</p>
          </div>
        ) : !videos.length ? (
          <div className="text-center py-24 border border-dashed border-border rounded-sm max-w-lg mx-auto">
            <p className="font-display text-2xl mb-2">Premium floor is quiet.</p>
            <p className="text-muted-foreground text-sm">
              {warning ?? "Start the premium catalogue server: cd xvideos-service && python server.py"}
            </p>
          </div>
        ) : (
          <>
            {warning && (
              <p className="text-xs text-amber-500/90 mb-6 border border-amber-500/30 rounded-sm px-4 py-3 bg-amber-500/5 text-center max-w-2xl mx-auto">
                {warning}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {videos.map((v) => (
                <VideoCard key={v.id} v={v} />
              ))}
            </div>
          </>
        )}

        <div className="border border-primary/40 rounded-sm p-10 bg-card max-w-md mx-auto mt-16 text-center">
          <p className="text-[10px] tracking-[0.3em] uppercase text-primary mb-2">{SITE_NAME} Premium</p>
          <p className="font-display text-5xl text-gold-gradient mb-2">
            $24<span className="text-xl">/mo</span>
          </p>
          <p className="text-xs text-muted-foreground mb-8">Billed monthly · cancel anytime</p>
          <button
            disabled
            className="w-full gold-gradient text-primary-foreground py-3 text-xs tracking-[0.25em] uppercase rounded-sm opacity-60 cursor-not-allowed"
          >
            Coming soon
          </button>
        </div>

        <Link
          to="/browse"
          className="inline-block mt-10 text-xs tracking-[0.25em] uppercase text-muted-foreground hover:text-primary mx-auto block text-center"
        >
          ← Back to the floor
        </Link>
      </div>
    </div>
  );
}
