// XVideos API client — backed by xvideos-service (Python xvideos_api wrapper)

import { getXvideosServiceUrl } from "@/lib/config.server";

export type XvideosSearchItem = {
  id: string;
  link: string;
  title: string;
  image?: string;
  duration?: string;
  views?: string;
  rating?: string;
  video?: string;
};

export type XvideosSearchResponse = {
  success: boolean;
  data: XvideosSearchItem[];
  source: string;
  query?: string;
};

export type XvideosVideoResponse = {
  success: boolean;
  data: {
    title: string;
    id: string;
    image?: string;
    duration: string;
    views: string;
    rating?: string;
    uploaded: string;
    models: string[];
    tags: string[];
    embed?: string;
    url: string;
  };
  source: string;
  assets: string[];
};

const FETCH_TIMEOUT_MS = 45_000;

async function xvideosFetch<T>(path: string, params: Record<string, string>): Promise<T> {
  const base = getXvideosServiceUrl();
  const url = new URL(`${base}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url.toString(), {
      headers: { "User-Agent": "Noirconnect/1.0" },
      signal: controller.signal,
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(
        `Premium catalogue returned ${res.status}. Is xvideos-service running on ${base}? ${body}`.trim(),
      );
    }
    const json = (await res.json()) as T & { success?: boolean; detail?: string };
    if (json.success === false) {
      throw new Error(json.detail ?? "Premium catalogue request failed");
    }
    return json;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Premium catalogue timed out. Check xvideos-service at ${base}`);
    }
    if (err instanceof TypeError && String(err.message).includes("fetch")) {
      throw new Error(
        `Cannot reach xvideos-service at ${base}. Start it: cd xvideos-service && pip install -r requirements.txt && python server.py`,
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function searchXvideos(key: string, page = 1, perPage = 30): Promise<XvideosSearchResponse> {
  return xvideosFetch<XvideosSearchResponse>("search", {
    key,
    page: String(page),
    per_page: String(perPage),
  });
}

export function getXvideosVideo(id: string): Promise<XvideosVideoResponse> {
  return xvideosFetch<XvideosVideoResponse>("get", { id });
}

export function parseViewCount(raw: string | undefined): number {
  if (!raw || raw === "None") return 0;
  const s = raw.trim().toLowerCase().replace(/,/g, "").replace(/\s*views?$/i, "");
  const m = s.match(/^([\d.]+)\s*([kmb])?/);
  if (!m) return parseInt(s, 10) || 0;
  const n = parseFloat(m[1]);
  const mult = m[2] === "b" ? 1e9 : m[2] === "m" ? 1e6 : m[2] === "k" ? 1e3 : 1;
  return Math.round(n * mult);
}

export function parseRating(raw: string | undefined): number {
  if (!raw || raw === "None") return 0;
  const n = parseFloat(raw.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? Math.min(5, n) : 0;
}

export function isValidXvideosItem(item: XvideosSearchItem): boolean {
  return Boolean(item?.id && item.title);
}
