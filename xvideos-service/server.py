"""HTTP wrapper around xvideos_api for Noirconnect Premium tier."""

from __future__ import annotations

import asyncio
import re
from typing import Any

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from xvideos_api import Client

app = FastAPI(title="Noirconnect XVideos Service", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

_client: Client | None = None


def get_client() -> Client:
    global _client
    if _client is None:
        _client = Client()
    return _client


def parse_embed(iframe: str | None) -> str | None:
    if not iframe:
        return None
    match = re.search(r'src="([^"]+)"', iframe)
    return match.group(1) if match else None


def video_slug(url: str) -> str:
    match = re.search(r"/video\.([^/]+)/", url)
    return match.group(1) if match else url


def parse_count(raw: str | int | None) -> int:
    if raw is None:
        return 0
    if isinstance(raw, int):
        return raw
    s = str(raw).strip().lower().replace(",", "")
    mult = 1
    if s.endswith("k"):
        mult = 1_000
        s = s[:-1]
    elif s.endswith("m"):
        mult = 1_000_000
        s = s[:-1]
    try:
        return int(float(s) * mult)
    except ValueError:
        digits = re.sub(r"[^\d]", "", s)
        return int(digits) if digits else 0


def parse_rating(likes: str | int | None, dislikes: str | int | None) -> float:
    like_n = parse_count(likes)
    dislike_n = parse_count(dislikes)
    total = like_n + dislike_n
    if total == 0:
        return 0.0
    return round((like_n / total) * 5, 2)


def video_to_search_item(video: Any) -> dict[str, Any]:
    slug = video_slug(video.url)
    return {
        "id": video.url,
        "slug": slug,
        "link": video.url,
        "title": video.title,
        "image": getattr(video, "thumbnail_url", None),
        "duration": getattr(video, "length", None),
        "views": str(getattr(video, "views", 0)),
        "rating": str(parse_rating(getattr(video, "likes", None), getattr(video, "dislikes", None))),
        "video": parse_embed(getattr(video, "embed_url", None)),
    }


def as_str_list(value: Any) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        return [value]
    try:
        items = list(value)
    except TypeError:
        items = [value]
    out: list[str] = []
    for item in items:
        if isinstance(item, str):
            out.append(item)
        elif hasattr(item, "name"):
            out.append(str(getattr(item, "name")))
        else:
            out.append(str(item))
    return out


def safe_pornstars(video: Any) -> list[str]:
    """Iterate pornstars safely — some videos mix channel URLs that crash xvideos_api."""
    gen = getattr(video, "pornstars", None)
    if gen is None:
        return []
    out: list[str] = []
    while True:
        try:
            item = next(gen)
        except StopIteration:
            break
        except Exception:
            continue
        name = getattr(item, "name", None)
        if name:
            out.append(str(name))
            continue
        url = getattr(item, "url", None)
        if isinstance(url, str):
            slug = url.rstrip("/").split("/")[-1]
            if slug and slug not in ("pornstars", "channels"):
                out.append(slug.replace("-", " ").title())
    return out


def video_to_detail(video: Any) -> dict[str, Any]:
    slug = video_slug(video.url)
    embed = parse_embed(getattr(video, "embed_url", None))
    return {
        "title": video.title,
        "id": slug,
        "image": getattr(video, "thumbnail_url", None),
        "duration": getattr(video, "length", "0 min"),
        "views": str(getattr(video, "views", 0)),
        "rating": str(parse_rating(getattr(video, "likes", None), getattr(video, "dislikes", None))),
        "uploaded": str(getattr(video, "publish_date", "") or ""),
        "models": safe_pornstars(video),
        "tags": as_str_list(getattr(video, "tags", None)),
        "embed": embed,
        "url": video.url,
    }


@app.get("/")
async def root() -> dict[str, str]:
    return {"service": "xvideos-api", "status": "ok"}


@app.get("/search")
async def search(
    key: str = Query("milf", min_length=1),
    page: int = Query(1, ge=1),
    per_page: int = Query(30, ge=1, le=60),
) -> dict[str, Any]:
    client = get_client()
    items: list[dict[str, Any]] = []
    try:
        async for video in client.search(key, pages=page):
            items.append(video_to_search_item(video))
            if len(items) >= per_page:
                break
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {"success": True, "data": items, "source": "xvideos", "query": key}


@app.get("/get")
async def get_video(id: str = Query(..., min_length=1)) -> dict[str, Any]:
    client = get_client()
    if id.startswith("http"):
        url = id
    elif "/" in id:
        url = id if id.startswith("https://") else f"https://www.xvideos.com/{id.lstrip('/')}"
    else:
        raise HTTPException(
            status_code=400,
            detail=(
                "Video ID must be the full xvideos URL (includes title slug). "
                "Refresh the browse page and open the video again."
            ),
        )
    try:
        video = await client.get_video(url)
        detail = video_to_detail(video)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    assets = [a for a in [detail.get("embed")] if a]
    return {"success": True, "data": detail, "source": detail["embed"], "assets": assets}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("server:app", host="127.0.0.1", port=3001, reload=False)
