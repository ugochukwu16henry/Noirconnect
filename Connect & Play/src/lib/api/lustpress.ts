// Lustpress client — https://github.com/sinkaroid/lustpress
// Self-host: cd lustpress && bun run start:prod  (port 3000)

import { getLustpressBaseUrl } from "@/lib/config.server";

export type LustpressSearchItem = {
  link: string;
  id: string;
  title: string;
  image?: string;
  duration?: string;
  views?: string;
  rating?: string;
  video?: string;
};

export type LustpressSearchResponse = {
  success: boolean;
  data: LustpressSearchItem[];
  source: string;
};

export type LustpressVideoResponse = {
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
  };
  source: string;
  assets: string[];
};

export type LustpressSource =
  | "pornhub"
  | "xnxx"
  | "redtube"
  | "xvideos"
  | "xhamster"
  | "youporn"
  | "eporner"
  | "txxx";

const FETCH_TIMEOUT_MS = 45_000;

async function lustpressFetch<T>(path: string, params: Record<string, string>): Promise<T> {
  const base = getLustpressBaseUrl();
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
      throw new Error(`Catalogue server returned ${res.status}. Is Lustpress running on ${base}?`);
    }
    const json = (await res.json()) as T & { success?: boolean; message?: string };
    if (json.success === false) {
      throw new Error(json.message ?? "Catalogue server request failed");
    }
    return json;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Catalogue server timed out. Check Lustpress at ${base}`);
    }
    if (err instanceof TypeError && String(err.message).includes("fetch")) {
      throw new Error(
        `Cannot reach Lustpress at ${base}. Start it: cd lustpress && bun run start:prod`,
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function searchLustpress(
  source: LustpressSource,
  key: string,
  page = 1,
  sort?: string,
): Promise<LustpressSearchResponse> {
  const params: Record<string, string> = { key, page: String(page) };
  if (sort) params.sort = sort;
  return lustpressFetch<LustpressSearchResponse>(`${source}/search`, params);
}

export function getLustpressVideo(
  source: LustpressSource,
  id: string,
): Promise<LustpressVideoResponse> {
  return lustpressFetch<LustpressVideoResponse>(`${source}/get`, { id });
}

export async function pingLustpress(): Promise<boolean> {
  try {
    const base = getLustpressBaseUrl();
    const res = await fetch(base, { signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Parse view counts like "1.2M" or "12,345" into a number. */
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
  return Number.isFinite(n) ? (n > 5 ? n / 20 : n) : 0;
}

export function isValidSearchItem(item: LustpressSearchItem): boolean {
  return Boolean(
    item?.id && item.id !== "None" && item.title && item.title !== "None",
  );
}
