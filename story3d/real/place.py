#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""진짜 땅을 받아 온다 — 높이 · 구름 없는 위성 사진 · 땅 갈래(나무 · 물 · 건물) · 건물 모양. 전부 공개 자료이고 키가 필요 없다.

    get(폴더, 이름, 위도, 경도, z, n, mul)      # 지도 조각 (2n+1)² 장. z 가 클수록 좁고 자세하다. 결과 <이름>.npz
    buildings(폴더, 이름, (서, 남, 동, 북))      # 건물 바닥 모양과 높이. 결과 <이름>.json
    roads(폴더, 이름, (서, 남, 동, 북))          # 찻길과 철길. 결과 <이름>.json
    world(폴더)                                   # 지구 전체 지도 한 장(대륙 · 지구본용). 결과 world.jpg

높이  : AWS Terrain Tiles(Mapzen · SRTM · GMRT 바다 밑). 땅은 z14, 바다 밑은 z9 아래에서만 제대로 나온다.
사진  : ESA WorldCover Sentinel-2 한 해 합성(10미터 · CC BY 4.0). 갈래도 같은 곳(ESA WorldCover 2021).
건물  : Overture Maps(OpenStreetMap 등 · ODbL). 지도: Natural Earth(공개).
"""
from __future__ import annotations

import concurrent.futures as cf
import io
import json
import math
import os
import re
import sys
import threading
import time
import urllib.parse
import urllib.request
import zipfile

import numpy as np
from PIL import Image

W = 40075016.686
DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
S2 = "https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021"
COVER = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map"
OV = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/"
NE = "https://naturalearth.s3.amazonaws.com/10m_raster/NE1_HR_LC_SR_W.zip"


def fetch(url: str, headers: dict | None = None, tries: int = 5, none404: bool = False) -> bytes | None:
    for k in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=headers or {}), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404) and none404:
                return None
            err = e
        except Exception as e:                       # 끊김 · 늦음은 조금 쉬고 다시
            err = e
        time.sleep(1.5 * 2 ** k)
    raise RuntimeError(f"못 받았다 {url[:120]} — {err}")


def tile(la: float, lo: float, z: int) -> tuple[float, float]:
    k = 2 ** z
    return (lo + 180) / 360 * k, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * k


def height(la: float, lo: float, z: int, n: int) -> tuple[np.ndarray, int, int]:
    x, y = tile(la, lo, z)
    x0, y0, N = int(x) - n, int(y) - n, 2 * n + 1
    H = np.zeros((N * 256, N * 256), "f4")

    def g(a):
        i, j = a
        b = fetch(f"{DEM}/{z}/{(x0 + i) % 2 ** z}/{y0 + j}.png")
        d = np.asarray(Image.open(io.BytesIO(b)).convert("RGB")).astype("f8")
        return i, j, d[..., 0] * 256 + d[..., 1] + d[..., 2] / 256 - 32768
    with cf.ThreadPoolExecutor(12) as e:
        for i, j, d in e.map(g, [(i, j) for i in range(N) for j in range(N)]):
            H[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = d
    return H, x0, y0


def _name(la: int, lo: int) -> str:
    return f"{'N' if la >= 0 else 'S'}{abs(la):02d}{'E' if lo >= 0 else 'W'}{abs(lo):03d}"


def picture(x0: int, y0: int, z: int, N: int, mul: int) -> tuple[np.ndarray, np.ndarray]:
    """같은 자리의 위성 사진(0~1)과 땅 갈래(10 나무 · 20 덤불 · 30 풀 · 40 밭 · 50 건물 · 60 맨땅 · 70 눈 · 80 물 · 0 바다)."""
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.transform import from_origin
    from rasterio.warp import reproject
    os.environ.update(AWS_NO_SIGN_REQUEST="YES", GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="6", GDAL_HTTP_RETRY_DELAY="2", VSI_CACHE="TRUE", GDAL_HTTP_TIMEOUT="25", GDAL_HTTP_CONNECTTIMEOUT="10", GDAL_NUM_THREADS="1")
    r = W / 2 ** z / 256 / mul
    px = N * 256 * mul
    T = from_origin(x0 * W / 2 ** z - W / 2, W / 2 - y0 * W / 2 ** z, r, r)
    lon = lambda x: x / 2 ** z * 360 - 180
    lat = lambda y: math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / 2 ** z))))
    lo0, lo1, la0, la1 = lon(x0), lon(x0 + N), lat(y0 + N), lat(y0)
    ground = r * math.cos(math.radians((la0 + la1) / 2))                     # 한 점이 몇 미터인가
    lev = max(-1, min(5, int(math.floor(math.log2(max(1., ground / 10)))) - 1))
    rgb, cov = np.zeros((3, px, px), "f4"), np.zeros((px, px), "u1")

    def part(la, lo, d):
        """이 칸이 그림의 어디에 들어가는지 — 큰 지도에서는 칸이 수백 개라 제 몫만 만든다."""
        k = 2 ** z * 256 * mul
        i0, i1 = ((q + 180) / 360 * k - x0 * 256 * mul for q in (lo, lo + d))
        j0, j1 = (tile(q, 0, z)[1] * 256 * mul - y0 * 256 * mul for q in (la + d, la))
        return max(0, int(j0) - 1), min(px, int(j1) + 2), max(0, int(i0) - 1), min(px, int(i1) + 2)

    def one(a):
        kind, la, lo = a
        j0, j1, i0, i1 = part(la, lo, 1 if kind == "s" else 3)
        if j1 <= j0 or i1 <= i0:
            return None
        u = f"{S2}/{'N' if la >= 0 else 'S'}{abs(la):02d}/ESA_WorldCover_10m_2021_v200_{_name(la, lo)}_S2RGBNIR.tif" if kind == "s" else f"{COVER}/ESA_WorldCover_10m_2021_v200_{_name(la, lo)}_Map.tif"
        if fetch(u, {"Range": "bytes=0-15"}, none404=True) is None:          # 바다뿐인 칸은 자료가 없다
            return None
        t = from_origin(T.c + i0 * r, T.f - j0 * r, r, r)
        for k in range(4):
            try:
                f = None
                for q in range(lev, -1, -1):                             # 작게 줄여 둔 판이 있으면 그걸로(없으면 한 칸씩 큰 판). 원본을 다 읽으면 몇 분씩 걸린다
                    try:
                        f = rasterio.open(u, overview_level=q)
                        break
                    except rasterio.errors.RasterioIOError:
                        pass
                f = f or rasterio.open(u)
                with f as s:
                    if kind == "m":
                        o = np.zeros((j1 - j0, i1 - i0), "u1")
                        reproject(rasterio.band(s, 1), o, dst_transform=t, dst_crs="EPSG:3857", resampling=Resampling.nearest)
                    else:
                        o = np.zeros((3, j1 - j0, i1 - i0), "f4")
                        for b in (1, 2, 3):
                            reproject(rasterio.band(s, b), o[b - 1], dst_transform=t, dst_crs="EPSG:3857", resampling=Resampling.cubic if ground < 15 else Resampling.average, src_nodata=0)
                with lock:
                    q = cov[j0:j1, i0:i1] if kind == "m" else rgb[:, j0:j1, i0:i1]
                    q[...] = np.where(o > 0, o, q)
                return None
            except Exception as e:
                err = e
                time.sleep(2 * 2 ** k)
        raise RuntimeError(f"위성 사진을 못 읽었다 {u} — {err}")
    lock = threading.Lock()
    f1, f3 = lambda v: math.floor(v), lambda v: math.floor(v / 3) * 3
    jobs = [("s", a, b) for a in range(f1(la0), f1(la1) + 1) for b in range(f1(lo0), f1(lo1) + 1)]
    jobs += [("m", a, b) for a in range(f3(la0), f3(la1) + 1, 3) for b in range(f3(lo0), f3(lo1) + 1, 3)]
    with cf.ThreadPoolExecutor(8) as e:
        list(e.map(one, jobs))
    return np.clip(rgb / 10000, 0, 1).transpose(1, 2, 0), cov


def get(d: str, name: str, la: float, lo: float, z: int, n: int, mul: int = 1, photo: bool = True) -> str:
    out = os.path.join(d, name + ".npz")
    if not os.path.isfile(out):
        os.makedirs(d, exist_ok=True)
        H, x0, y0 = height(la, lo, z, n)
        kw = {}
        if photo:
            rgb, cov = picture(x0, y0, z, 2 * n + 1, mul)
            kw = {"rgb": (np.sqrt(rgb) * 255).round().astype("u1"), "cov": cov}      # 어두운 데를 살리려고 제곱근으로 담는다
        np.savez_compressed(out + ".tmp.npz", H=H, meta=np.array([la, lo, z, n, mul, x0, y0]), **kw)
        os.replace(out + ".tmp.npz", out)
        print("받음", name, H.shape, "높이", round(float(H.min())), round(float(H.max())), flush=True)
    return out


class _Range(io.RawIOBase):
    """큰 파일을 필요한 데만 읽는다."""
    def __init__(s, u, n): s.u, s.n, s.p = u, n, 0
    def readable(s): return True
    def seekable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0):
        s.p = o if w == 0 else s.p + o if w == 1 else s.n + o
        return s.p
    def read(s, k=-1):
        k = s.n - s.p if k < 0 else k
        if not k:
            return b""
        b = fetch(s.u, {"Range": f"bytes={s.p}-{min(s.p + k, s.n) - 1}"})
        s.p += len(b)
        return b


def _overture(kind: str, box: tuple, cols: tuple, row) -> tuple[list, str]:
    """Overture 자료에서 box 안의 것만 골라 읽는다. row(한 줄) → 담을 것들."""
    import pyarrow.parquet as pq
    rel = sorted(re.findall(r"<Prefix>(release/[^<]+/)</Prefix>", fetch(OV + "?list-type=2&prefix=release/&delimiter=/").decode()))[-1]
    files, tok = [], ""
    while True:
        x = fetch(OV + f"?list-type=2&prefix={rel}{kind}/" + (f"&continuation-token={urllib.parse.quote(tok)}" if tok else "")).decode()
        files += [(a, int(b)) for a, b in re.findall(r"<Key>([^<]+\.parquet)</Key>.*?<Size>(\d+)</Size>", x)]
        m = re.search(r"<NextContinuationToken>([^<]+)<", x)
        if not m:
            break
        tok = m.group(1)

    def scan(a):
        f = pq.ParquetFile(_Range(OV + urllib.parse.quote(a[0]), a[1]))
        md = f.metadata
        ix = {md.schema.column(i).path: i for i in range(md.num_columns)}
        res = []
        for g in range(md.num_row_groups):
            q = lambda c: md.row_group(g).column(ix[c]).statistics
            if not (q("bbox.xmin").min <= box[2] and q("bbox.xmax").max >= box[0] and q("bbox.ymin").min <= box[3] and q("bbox.ymax").max >= box[1]):
                continue
            for r in f.read_row_group(g, columns=[c for c in (*cols, "geometry", "bbox") if c in f.schema_arrow.names]).to_pylist():
                b = r["bbox"]
                if b["xmin"] < box[2] and b["xmax"] > box[0] and b["ymin"] < box[3] and b["ymax"] > box[1]:
                    res += row(r)
        return res
    A = []
    with cf.ThreadPoolExecutor(24) as e:
        for o in e.map(scan, files):
            A += o
    if not A:
        raise RuntimeError(f"하나도 없다 {kind} {box}")
    return A, rel


def _save(d: str, name: str, A: list, what: str, rel: str) -> str:
    os.makedirs(d, exist_ok=True)
    out = os.path.join(d, name + ".json")
    with open(out + ".tmp", "w", encoding="utf-8") as f:
        json.dump(A, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(out + ".tmp", out)
    print(what, name, len(A), rel, flush=True)
    return out


def buildings(d: str, name: str, box: tuple) -> str:
    out = os.path.join(d, name + ".json")
    if os.path.isfile(out):
        return out
    import shapely.wkb as wkb

    def row(r):
        p = wkb.loads(r["geometry"])
        nm = (r.get("names") or {}).get("primary")
        return [[nm, r.get("height"), r.get("num_floors"), [[round(u, 6), round(v, 6)] for u, v in s.exterior.coords]] for s in (p.geoms if p.geom_type == "MultiPolygon" else [p])]
    A, rel = _overture("theme=buildings/type=building", box, ("height", "num_floors", "names"), row)
    return _save(d, name, A, "건물", rel)


def roads(d: str, name: str, box: tuple) -> str:
    """찻길과 철길. [갈래, [[경도, 위도], …]] — motorway · trunk · primary · secondary · tertiary · residential · rail …"""
    out = os.path.join(d, name + ".json")
    if os.path.isfile(out):
        return out
    import shapely.wkb as wkb

    def row(r):
        p = wkb.loads(r["geometry"])
        c = "rail" if r.get("subtype") == "rail" else r.get("class")
        return [[c, [[round(u, 6), round(v, 6)] for u, v in s.coords]] for s in (p.geoms if p.geom_type == "MultiLineString" else [p])] if c not in ("footway", "steps", "path", "cycleway", None) else []
    A, rel = _overture("theme=transportation/type=segment", box, ("subtype", "class"), row)
    return _save(d, name, A, "길", rel)


def world(d: str, wide: int = 10800) -> str:
    out = os.path.join(d, "world.jpg")
    if not os.path.isfile(out):
        os.makedirs(d, exist_ok=True)
        Image.MAX_IMAGE_PIXELS = None
        with zipfile.ZipFile(io.BytesIO(fetch(NE))) as z:
            t = next(n for n in z.namelist() if n.endswith(".tif"))
            Image.open(io.BytesIO(z.read(t))).convert("RGB").resize((wide, wide // 2), Image.LANCZOS).save(out, quality=94)
        print("받음 지구 지도", flush=True)
    return out


if __name__ == "__main__":
    a = sys.argv
    get(a[1], a[2], float(a[3]), float(a[4]), int(a[5]), int(a[6]), int(a[7]) if len(a) > 7 else 1)
