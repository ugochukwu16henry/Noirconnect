// Detect external video providers and convert to embeddable URLs.
export type EmbedKind = "youtube" | "vimeo" | "redtube" | "eporner" | "iframe" | "file" | "unknown";

export function detectEmbed(url: string | null | undefined): { kind: EmbedKind; embedUrl?: string } {
  if (!url) return { kind: "unknown" };
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");

    // YouTube
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.searchParams.get("v");
      if (id) return { kind: "youtube", embedUrl: `https://www.youtube.com/embed/${id}` };
      if (u.pathname.startsWith("/shorts/")) {
        return { kind: "youtube", embedUrl: `https://www.youtube.com/embed/${u.pathname.split("/")[2]}` };
      }
    }
    if (host === "youtu.be") {
      return { kind: "youtube", embedUrl: `https://www.youtube.com/embed/${u.pathname.slice(1)}` };
    }

    // Vimeo
    if (host === "vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id) return { kind: "vimeo", embedUrl: `https://player.vimeo.com/video/${id}` };
    }

    // RedTube (and embed subdomain)
    if (host === "redtube.com" || host === "embed.redtube.com") {
      const id = u.searchParams.get("id") ?? u.pathname.split("/").filter(Boolean).pop();
      if (id) return { kind: "redtube", embedUrl: `https://embed.redtube.com/?id=${id}&bgcolor=000000` };
    }

    // Pornhub
    if (host === "pornhub.com" || host === "www.pornhub.com") {
      const viewkey = u.searchParams.get("viewkey");
      if (viewkey) return { kind: "iframe", embedUrl: `https://www.pornhub.com/embed/${viewkey}` };
      if (u.pathname.startsWith("/embed/")) {
        return { kind: "iframe", embedUrl: url };
      }
    }

    // XHamster
    if (host === "xhamster.com" || host === "www.xhamster.com") {
      if (u.pathname.includes("/videos/")) {
        const slug = u.pathname.split("/videos/")[1]?.replace(/\/$/, "");
        if (slug) return { kind: "iframe", embedUrl: `https://xhamster.com/xembed.php?video=${slug}` };
      }
    }

    // XVideos
    if (host === "xvideos.com" || host === "www.xvideos.com") {
      if (u.pathname.includes("/embedframe/")) return { kind: "iframe", embedUrl: url };
      const id = u.pathname.match(/\/video(\d+)\//)?.[1];
      if (id) return { kind: "iframe", embedUrl: `https://www.xvideos.com/embedframe/${id}` };
    }

    // YouPorn
    if (host === "youporn.com" || host === "www.youporn.com") {
      if (u.pathname.includes("/embed/")) return { kind: "iframe", embedUrl: url };
    }

    // Eporner (and embed subdomain)
    if (host === "eporner.com" || host === "www.eporner.com") {
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts[0] === "embed" && parts[1]) {
        return { kind: "eporner", embedUrl: `https://www.eporner.com/embed/${parts[1]}/` };
      }
      const idMatch = u.pathname.match(/\/(?:hd-porn|video)-([A-Za-z0-9]+)\//);
      if (idMatch) return { kind: "eporner", embedUrl: `https://www.eporner.com/embed/${idMatch[1]}/` };
    }

    // Generic embeds (Pornhub, xvideos, etc.)
    if (u.pathname.includes("/embed") || host.startsWith("embed.")) {
      return { kind: "iframe", embedUrl: url };
    }

    // Direct file
    if (/\.(mp4|webm|ogg|m3u8|mov)(\?|$)/i.test(u.pathname)) {
      return { kind: "file" };
    }
  } catch { /* ignore */ }
  return { kind: "unknown" };
}
