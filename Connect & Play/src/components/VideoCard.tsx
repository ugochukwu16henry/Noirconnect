import { Link } from "@tanstack/react-router";
import { tierBadgeClass, type Tier } from "@/lib/tier";
import { CATALOG_CREATOR_HANDLE } from "@/lib/brand";
import { isPremiumLocked } from "@/lib/premium-gate";

export type VideoCardData = {
  id: string;
  title: string;
  thumbnail_url: string | null;
  tier: Tier;
  views_count: number;
  ratings_avg: number;
  ratings_count: number;
  profiles?: { handle: string } | null;
};

export function VideoCard({ v }: { v: VideoCardData }) {
  return (
    <Link to="/watch/$id" params={{ id: v.id }} className="group block">
      <div className="relative aspect-video overflow-hidden rounded-sm bg-secondary border border-border">
        {v.thumbnail_url ? (
          <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-display text-3xl text-muted-foreground/30">N</div>
        )}
        <span className={`absolute top-2 right-2 text-[10px] tracking-[0.2em] uppercase px-2 py-1 border rounded-sm ${tierBadgeClass(v.tier)}`}>
          {v.tier}
        </span>
        {isPremiumLocked(v.tier) && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
            <span className="text-xs tracking-[0.3em] text-primary uppercase">Premium · Locked</span>
          </div>
        )}
      </div>
      <div className="pt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-medium truncate group-hover:text-primary transition">{v.title}</h3>
          <p className="text-xs text-muted-foreground mt-1">@{v.profiles?.handle ?? CATALOG_CREATOR_HANDLE} · {v.views_count.toLocaleString()} views</p>
        </div>
        <span className="text-xs text-primary whitespace-nowrap">★ {v.ratings_avg.toFixed(1)}</span>
      </div>
    </Link>
  );
}
