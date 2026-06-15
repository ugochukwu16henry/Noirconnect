// Eporner API v2 client — https://www.eporner.com/api/v2/
// Official examples: https://github.com/eporner/API

const BASE_URL = "https://www.eporner.com/api/v2/video";
const USER_AGENT = "Noirconnect/1.0";

export type EpornerThumbSize = "small" | "medium" | "big";
export type EpornerOrder =
  | "latest"
  | "longest"
  | "shortest"
  | "top-rated"
  | "most-popular"
  | "top-weekly"
  | "top-monthly";

export type EpornerThumb = {
  size: string;
  width: number;
  height: number;
  src: string;
};

export type EpornerVideo = {
  id: string;
  title: string;
  keywords: string;
  views: number;
  rate: string;
  url: string;
  added: string;
  length_sec: number;
  length_min: string;
  embed: string;
  default_thumb: EpornerThumb;
  thumbs: EpornerThumb[];
};

export type EpornerSearchResponse = {
  count: number;
  start: number;
  per_page: number;
  page: number;
  time_ms: number;
  total_count: number;
  total_pages: number;
  videos: EpornerVideo[];
};

export type EpornerSearchParams = {
  query?: string;
  per_page?: number;
  page?: number;
  thumbsize?: EpornerThumbSize;
  order?: EpornerOrder;
  gay?: 0 | 1 | 2;
  lq?: 0 | 1 | 2;
};

async function epornerFetch<T>(path: string, params: Record<string, string | number>): Promise<T> {
  const url = new URL(`${BASE_URL}/${path}/`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString(), { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Eporner API error: ${res.status}`);
  return res.json() as Promise<T>;
}

/** Search videos matching a query (use `all` for everything). */
export function searchEpornerVideos(params: EpornerSearchParams = {}): Promise<EpornerSearchResponse> {
  return epornerFetch<EpornerSearchResponse>("search", {
    query: params.query ?? "all",
    per_page: params.per_page ?? 30,
    page: params.page ?? 1,
    thumbsize: params.thumbsize ?? "big",
    order: params.order ?? "latest",
    gay: params.gay ?? 0,
    lq: params.lq ?? 1,
  });
}

/** Fetch a single video by id. */
export function getEpornerVideoById(
  id: string,
  thumbsize: EpornerThumbSize = "big",
): Promise<EpornerVideo> {
  return epornerFetch<EpornerVideo>("id", { id, thumbsize });
}

/** List all removed video ids. */
export function getEpornerRemovedIds(): Promise<{ removed: string[] }> {
  return epornerFetch<{ removed: string[] }>("removed", {});
}

/** Paginate search results until `limit` videos are collected. */
export async function collectEpornerVideos(
  limit: number,
  opts: Omit<EpornerSearchParams, "page" | "per_page"> = {},
): Promise<EpornerVideo[]> {
  const perPage = Math.min(limit, 50);
  const collected: EpornerVideo[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && collected.length < limit) {
    const res = await searchEpornerVideos({ ...opts, per_page: perPage, page });
    totalPages = res.total_pages;
    for (const video of res.videos) {
      collected.push(video);
      if (collected.length >= limit) break;
    }
    page++;
  }

  return collected;
}
