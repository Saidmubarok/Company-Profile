#!/usr/bin/env python3
"""
Download and optimize visually-verified CC0 360° equirectangular panoramas
from Poly Haven into local 4K WebP, 2K WebP, and thumbnail WebP assets.

All outputs strictly preserve a 2:1 equirectangular aspect ratio for
Photo Sphere Viewer. Raw source files are kept in a temporary cache folder
and are NOT committed to public/.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_4K = ROOT / "public" / "panoramas" / "demo" / "4k"
OUT_2K = ROOT / "public" / "panoramas" / "demo" / "2k"
OUT_THUMBS = ROOT / "public" / "panoramas" / "demo" / "thumbs"
RAW_CACHE = ROOT / ".cache" / "panoramas-raw"

# 100% CC0 Poly Haven assets selected after visual inspection in Phase 2.
ASSETS = [
    ("factory-entrance", "factory_yard"),
    ("raw-material-warehouse", "gear_store"),
    ("yarn-production", "machine_shop_01"),
    ("weaving-production", "machine_shop_02"),
    ("dyeing-processing", "boiler_room"),
    ("quality-control", "vintage_measuring_lab"),
    ("finishing-area", "university_workshop"),
    ("finished-goods-warehouse", "industrial_workshop_foundry"),
    ("packaging-area", "industrial_pipe_and_valve_02"),
]

HEADERS = {"User-Agent": "LotusIndahVirtualTour/0.2 (CC0 demo asset setup)"}


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 100_000:
        return
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=180) as resp, open(dest, "wb") as f:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            f.write(chunk)


def main() -> int:
    OUT_4K.mkdir(parents=True, exist_ok=True)
    OUT_2K.mkdir(parents=True, exist_ok=True)
    OUT_THUMBS.mkdir(parents=True, exist_ok=True)
    RAW_CACHE.mkdir(parents=True, exist_ok=True)

    # Allow very large legitimate Poly Haven source panoramas (up to 24K x 12K).
    Image.MAX_IMAGE_PIXELS = 400_000_000

    report = []
    for slug, asset_id in ASSETS:
        print(f"[{slug}] resolving Poly Haven asset: {asset_id}", flush=True)
        files_meta = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
        tm = files_meta.get("tonemapped")
        if not tm or "url" not in tm:
            print(f"  ERROR: no tonemapped JPG for {asset_id}", file=sys.stderr)
            return 1

        raw_path = RAW_CACHE / f"{asset_id}.jpg"
        print(f"  downloading source ({tm['size'] / 1048576:.2f} MB)...", flush=True)
        download_file(tm["url"], raw_path)

        with Image.open(raw_path) as img:
            img = img.convert("RGB")
            w, h = img.size
            ratio = w / h
            if abs(ratio - 2.0) > 0.01:
                raise ValueError(f"{asset_id} is not 2:1 equirectangular: {w}x{h} ({ratio:.4f})")

            p4k = OUT_4K / f"{slug}.webp"
            p2k = OUT_2K / f"{slug}.webp"
            pthumb = OUT_THUMBS / f"{slug}.webp"

            img.resize((4096, 2048), Image.Resampling.LANCZOS).save(p4k, "WEBP", quality=80, method=4)
            img.resize((2048, 1024), Image.Resampling.LANCZOS).save(p2k, "WEBP", quality=78, method=4)
            img.resize((480, 240), Image.Resampling.LANCZOS).save(pthumb, "WEBP", quality=75, method=4)

            entry = {
                "slug": slug,
                "assetId": asset_id,
                "sourceSize": f"{w}x{h}",
                "4kKB": round(p4k.stat().st_size / 1024),
                "2kKB": round(p2k.stat().st_size / 1024),
                "thumbKB": round(pthumb.stat().st_size / 1024),
            }
            report.append(entry)
            print(f"  saved: 4K={entry['4kKB']}KB, 2K={entry['2kKB']}KB, thumb={entry['thumbKB']}KB", flush=True)

    print("\nSummary:")
    print(json.dumps(report, indent=2))
    print(f"\nNote: delete {RAW_CACHE} if you want to reclaim disk space.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
