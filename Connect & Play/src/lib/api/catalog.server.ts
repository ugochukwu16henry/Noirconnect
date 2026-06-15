import type { VideoCardData } from "@/components/VideoCard";
import { CATALOG_CREATOR_HANDLE } from "@/lib/brand";
import { getCategory } from "@/lib/categories";
import { encodeLustpressId, encodeXvideosId, parseCatalogId } from "@/lib/catalog-id";
import {
  lustpressSourcesForTier,
  LUSTPRESS_PRO_SOURCES,
  usesEporner,
  usesLustpress,
  usesXvideosPremium,
  type LustpressSource,
} from "@/lib/tier-sources";
import type { Tier } from "@/lib/tier";
import { getLustpressBaseUrl, getXvideosServiceUrl } from "@/lib/config.server";
import {
  getLustpressVideo,
  isValidSearchItem,
  parseRating,
  parseViewCount,
  searchLustpress,
  type LustpressSearchItem,
} from "@/lib/api/lustpress";
import {
  getEpornerVideoById,
  searchEpornerVideos,
  type EpornerOrder,
  type EpornerVideo,
} from "@/lib/api/eporner";
import {
  getXvideosVideo,
  isValidXvideosItem,
  parseRating as parseXvideosRating,
  parseViewCount as parseXvideosViewCount,
  searchXvideos,
  type XvideosSearchItem,
} from "@/lib/api/xvideos";

export type BrowseCatalogInput = {
  tier: Tier | "all";
  category?: string;
  perPage: number;
};

export type BrowseCatalogResult = {
  videos: VideoCardData[];
  query: string;
  tier: Tier | "all";
  warning?: string;
};

function epornerToCard(v: EpornerVideo): VideoCardData {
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

function lustpressToCard(item: LustpressSearchItem, source: LustpressSource, tier: Tier): VideoCardData {
  return {
    id: encodeLustpressId(source, item.id),
    title: item.title,
    thumbnail_url: item.image && item.image !== "None" ? item.image : null,
    tier,
    views_count: parseViewCount(item.views),
    ratings_avg: parseRating(item.rating),
    ratings_count: 0,
    profiles: { handle: CATALOG_CREATOR_HANDLE },
  };
}

function xvideosToCard(item: XvideosSearchItem): VideoCardData {
  return {
    id: encodeXvideosId(item.link),
    title: item.title,
    thumbnail_url: item.image && item.image !== "None" ? item.image : null,
    tier: "premium",
    views_count: parseXvideosViewCount(item.views),
    ratings_avg: parseXvideosRating(item.rating),
    ratings_count: 0,
    profiles: { handle: CATALOG_CREATOR_HANDLE },
  };
}

function pickEmbedUrl(assets: string[], source: string, id: string, fallback?: string) {
  const video = assets.find((a) => a && a !== "None" && !/\.(jpg|jpeg|png|webp)(\?|$)/i.test(a));
  if (video) return video;
  if (fallback && fallback !== "None" && fallback.includes("/embed")) return fallback;
  if (source === "pornhub") return `https://www.pornhub.com/embed/${id}`;
  if (source === "redtube") return `https://embed.redtube.com/?id=${id}&bgcolor=000000`;
  if (source === "xhamster") return `https://xhamster.com/xembed.php?video=${encodeURIComponent(id)}`;
  if (source === "xvideos") {
    const numId = id.match(/video(\d+)/)?.[1] ?? id;
    return `https://www.xvideos.com/embedframe/${numId}`;
  }
  if (source === "youporn") return `https://www.youporn.com/embed/${id}`;
  return null;
}

async function fetchLustpressTier(sources: LustpressSource[], query: string, perSource: number) {
  const results = await Promise.allSettled(
    sources.map(async (source) => {
      const tier: Tier = (LUSTPRESS_PRO_SOURCES as readonly string[]).includes(source) ? "pro" : "standard";
      const sort = source === "pornhub" ? "mv" : undefined;
      const res = await searchLustpress(source, query, 1, sort);
      const items = Array.isArray(res.data) ? res.data : [];
      return items
        .filter(isValidSearchItem)
        .slice(0, perSource)
        .map((item) => lustpressToCard(item, source, tier));
    }),
  );

  const videos = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  const failures = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  const warning =
    failures.length > 0
      ? failures[0].reason instanceof Error
        ? failures[0].reason.message
        : String(failures[0].reason)
      : undefined;

  return { videos, warning };
}

async function fetchPremiumCatalog(query: string, perPage: number) {
  try {
    const res = await searchXvideos(query, 1, perPage);
    const items = Array.isArray(res.data) ? res.data : [];
    const videos = items.filter(isValidXvideosItem).map(xvideosToCard);
    const warning =
      videos.length === 0
        ? `Premium catalogue server not reachable at ${getXvideosServiceUrl()}. Run: cd xvideos-service && python server.py`
        : undefined;
    return { videos, warning };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      videos: [] as VideoCardData[],
      warning: message,
    };
  }
}

export async function browseCatalogHandler(data: BrowseCatalogInput): Promise<BrowseCatalogResult> {
  const cat = data.category ? getCategory(data.category) : null;
  const query = cat?.searchQuery ?? "milf";
  const tier = data.tier;
  const videos: VideoCardData[] = [];
  let warning: string | undefined;

  if (usesXvideosPremium(tier)) {
    const premium = await fetchPremiumCatalog(query, data.perPage);
    return { videos: premium.videos, query, tier, warning: premium.warning };
  }

  if (usesEporner(tier)) {
    const want = tier === "all" ? Math.ceil(data.perPage / 3) : data.perPage;
    try {
      const res = await searchEpornerVideos({
        query: tier === "all" && !cat ? "all" : query,
        per_page: Math.min(want, 30),
        thumbsize: "big",
        order: "most-popular" as EpornerOrder,
        gay: cat?.epornerGay ?? 0,
      });
      videos.push(...res.videos.map(epornerToCard));
    } catch {
      /* optional */
    }
  }

  if (usesLustpress(tier)) {
    const sources = lustpressSourcesForTier(tier);
    const perSource =
      tier === "all"
        ? Math.max(5, Math.ceil(data.perPage / sources.length))
        : Math.ceil(data.perPage / sources.length);
    const lp = await fetchLustpressTier(sources, query, perSource);
    videos.push(...lp.videos);
    if (lp.warning) warning = lp.warning;

    if ((tier === "standard" || tier === "pro") && lp.videos.length === 0) {
      warning =
        warning ??
        `Catalogue server not reachable at ${getLustpressBaseUrl()}. Run: cd lustpress && bun run start:prod`;
    }
  }

  return {
    videos: videos.slice(0, data.perPage),
    query,
    tier,
    warning,
  };
}

export async function getCatalogVideoHandler(data: { id: string }) {
  const parsed = parseCatalogId(data.id);

  if (parsed.kind === "lustpress") {
    const res = await getLustpressVideo(parsed.source as LustpressSource, parsed.id);
    const d = res.data;
    const embed = pickEmbedUrl(res.assets, parsed.source, d.id, res.source);
    const tier: Tier = (LUSTPRESS_PRO_SOURCES as readonly string[]).includes(parsed.source) ? "pro" : "standard";
    return {
      id: data.id,
      title: d.title,
      description: `${d.duration} · ${d.views} views · ${(d.tags ?? []).slice(0, 8).join(", ")}`,
      thumbnail_url: d.image && d.image !== "None" ? d.image : null,
      video_url: embed,
      tier,
      views_count: parseViewCount(d.views),
      ratings_avg: parseRating(d.rating),
      ratings_count: 0,
      profiles: { handle: CATALOG_CREATOR_HANDLE, bio: null },
    };
  }

  if (parsed.kind === "xvideos") {
    const res = await getXvideosVideo(parsed.id);
    const d = res.data;
    const embed =
      d.embed ??
      res.assets.find((a) => a && a.includes("/embed")) ??
      `https://www.xvideos.com/embedframe/${d.id}`;
    return {
      id: data.id,
      title: d.title,
      description: `${d.duration} · ${d.views} views · ${(d.tags ?? []).slice(0, 8).join(", ")}`,
      thumbnail_url: d.image && d.image !== "None" ? d.image : null,
      video_url: embed,
      tier: "premium" as const,
      views_count: parseXvideosViewCount(d.views),
      ratings_avg: parseXvideosRating(d.rating),
      ratings_count: 0,
      profiles: { handle: CATALOG_CREATOR_HANDLE, bio: null },
    };
  }

  const v = await getEpornerVideoById(parsed.id, "big");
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
}
