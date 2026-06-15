const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type CatalogKind = "upload" | "eporner" | "lustpress" | "xvideos";

export type ParsedCatalogId =
  | { kind: "upload"; id: string }
  | { kind: "eporner"; id: string }
  | { kind: "lustpress"; source: string; id: string }
  | { kind: "xvideos"; id: string };

function b64urlEncode(s: string) {
  const bytes = new TextEncoder().encode(s);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(s: string) {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const binary = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Encode a Lustpress video ref for use in /watch/$id routes. */
export function encodeLustpressId(source: string, id: string) {
  return `lp-${source}-${b64urlEncode(id)}`;
}

/** Encode a Premium (xvideos_api) video ref for /watch/$id routes. */
export function encodeXvideosId(id: string) {
  return `xv-${b64urlEncode(id)}`;
}

export function parseCatalogId(raw: string): ParsedCatalogId {
  if (UUID_RE.test(raw)) return { kind: "upload", id: raw };
  if (raw.startsWith("xv-")) {
    return { kind: "xvideos", id: b64urlDecode(raw.slice(3)) };
  }
  if (raw.startsWith("lp-")) {
    const sep = raw.indexOf("-", 3);
    if (sep === -1) return { kind: "eporner", id: raw };
    const source = raw.slice(3, sep);
    const encoded = raw.slice(sep + 1);
    return { kind: "lustpress", source, id: b64urlDecode(encoded) };
  }
  return { kind: "eporner", id: raw };
}

export function isCatalogId(raw: string) {
  return parseCatalogId(raw).kind !== "upload";
}
