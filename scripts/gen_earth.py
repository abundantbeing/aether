from __future__ import annotations

import base64
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "desktop-src" / "earth.generated.js"
W, H = 1024, 512


def rings(path):
    for feature in json.loads(Path(path).read_text())["features"]:
        geometry = feature["geometry"]
        polygons = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
        for polygon in polygons:
            yield from polygon


def crossings(paths):
    rows = [[] for _ in range(H)]
    for path in paths:
        for ring in rings(path):
            for (x0, y0), (x1, y1) in zip(ring, ring[1:]):
                ax, ay = (x0 + 180) / 360 * W, (90 - y0) / 180 * H
                bx, by = (x1 + 180) / 360 * W, (90 - y1) / 180 * H
                if ay == by:
                    continue
                lo, hi = min(ay, by), max(ay, by)
                for j in range(max(0, math.ceil(lo - 0.5)), min(H, math.ceil(hi - 0.5))):
                    yc = j + 0.5
                    if lo <= yc < hi:
                        rows[j].append(ax + (yc - ay) * (bx - ax) / (by - ay))
    return rows


def fill(rows):
    grid = [bytearray(W) for _ in range(H)]
    for j, xs in enumerate(rows):
        xs.sort()
        for k in range(0, len(xs) - 1, 2):
            for i in range(max(0, math.ceil(xs[k] - 0.5)), min(W, math.ceil(xs[k + 1] - 0.5))):
                grid[j][i] = 1
    return grid


def encode(grid):
    out = bytearray()
    for row in grid:
        cur, run = 0, 0
        for cell in row:
            if cell == cur:
                run += 1
                continue
            while run > 255:
                out += bytes([255, 0])
                run -= 255
            out.append(run)
            cur ^= 1
            run = 1
        while run > 255:
            out += bytes([255, 0])
            run -= 255
        out.append(run)
        out.append(0)
    return base64.b64encode(bytes(out)).decode()


def cities(path, count=700):
    features = json.loads(Path(path).read_text())["features"]
    ranked = sorted(features, key=lambda f: -(f["properties"].get("pop_max") or 0))[:count]
    out = bytearray()
    for feature in ranked:
        lon, lat = feature["geometry"]["coordinates"][:2]
        pop = feature["properties"].get("pop_max") or 0
        size = 3 if pop > 5e6 else 2 if pop > 1e6 else 1
        out += bytes([round((lon + 180) / 360 * 255) & 255, round((90 - lat) / 180 * 255), size])
    return base64.b64encode(bytes(out)).decode()


def main(land, lakes, places):
    grid = fill(crossings([land]))
    water = fill(crossings([lakes]))
    for j in range(H):
        for i in range(W):
            if water[j][i]:
                grid[j][i] = 0
    OUT.write_text(
        "export const EARTH_SIZE = [%d, %d]\n" % (W, H)
        + "export const EARTH_LAND = '%s'\n" % encode(grid)
        + "export const EARTH_CITIES = '%s'\n" % cities(places)
    )
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("usage: python scripts/gen_earth.py ne_50m_land.geojson ne_50m_lakes.geojson ne_50m_populated_places_simple.geojson")
    main(*sys.argv[1:])
