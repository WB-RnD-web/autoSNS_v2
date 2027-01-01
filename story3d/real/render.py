#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""장면을 찍는다 — 편 폴더(eps/<이름>)의 scene.py 가 적은 대로. 한 편을 여러 기계가 나눠 찍을 수 있다.

    python render.py eps/<이름> --work W --size 720x1280 --fps 24 --spp 12 --part 0/10      # 열 조각 가운데 첫 조각
    python render.py eps/<이름> --work W --size 360x640 --spp 8 --look a:0,2.5 b:1          # 몇 장만 보기(초)
결과: W/frames/<장면>/0000.jpg 와 0000.json(이름표 자리)
"""
import argparse
import importlib.util
import json
import os
import sys
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


class Time:
    """대사 시간표. T.L(i) i번 줄이 시작하는 때 · T.X(i) 끝나는 때 · T.end 영상 끝."""
    def __init__(s, tm):
        s.rows, s.end = tm[0]["L"], tm[0]["dur"]

    def L(s, i): return s.rows[i]["s"]
    def X(s, i): return s.rows[i]["e"]


def load(ep, work):
    os.environ.setdefault("REAL_GEO", os.path.join(work, "geo"))
    with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
        T = Time(json.load(f))
    sp = importlib.util.spec_from_file_location("scene", os.path.join(ep, "scene.py"))
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    S = list(m.cuts(T))                                    # [(이름, 시작, 끝), …] — 짓는 함수는 shot_<이름>(T, 시작, 길이)
    for a, b in zip(S, S[1:]):
        assert abs(a[2] - b[1]) < 1e-6, f"장면 {a[0]} 끝과 {b[0]} 시작이 안 맞는다"
    assert abs(S[0][1]) < 1e-6 and abs(S[-1][2] - T.end) < 1e-6, "장면이 처음부터 끝까지 채우지 않는다"
    return m, S, T


def frames(S, fps):
    """장면마다 (이름, 첫 장 번호, 장 수). 경계는 같은 격자에 맞춘다 — 이어 붙였을 때 소리와 안 어긋나게."""
    return [(s[0], round(s[1] * fps), round(s[2] * fps) - round(s[1] * fps)) for s in S]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ep")
    ap.add_argument("--work", required=True)
    ap.add_argument("--size", default="720x1280")
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--spp", type=int, default=12)
    ap.add_argument("--part", default="0/1")
    ap.add_argument("--look", nargs="*")
    ap.add_argument("--at", help="영상 시각 몇 군데만(초, 쉼표)")
    ap.add_argument("--pins", type=int, default=0, help="찍지 않고 이름표 자리만 N장마다 적는다(short.py labels 로 본다)")
    ap.add_argument("--keep", action="store_true", help="한 장면이 멈춰도 나머지는 찍는다(봇이 찍어 볼 때). 멈춘 장면이 있으면 3으로 끝난다")
    ap.add_argument("--out", default="frames")
    a = ap.parse_args()
    ep, work = os.path.abspath(a.ep), os.path.abspath(a.work)
    import bpy
    m, S, T = load(ep, work)
    W, H = map(int, a.size.split("x"))
    k, n = map(int, a.part.split("/"))
    FR, todo, base = frames(S, a.fps), {}, 0
    tot = sum(x[2] for x in FR)
    lo, hi = tot * k // n, tot * (k + 1) // n              # 이어진 덩어리로 나눈다(장면을 짓는 시간이 아깝지 않게)
    for nm, f0, cnt in FR:
        todo[nm] = [f for f in range(cnt) if lo <= base + f < hi]
        base += cnt
    if a.look:
        todo = {x.split(":")[0]: [min(dict((q[0], q[2]) for q in FR)[x.split(":")[0]] - 1, round(float(s) * a.fps)) for s in x.split(":")[1].split(",")] for x in a.look}
    if a.at:
        todo = {nm: sorted({min(cnt - 1, max(0, round(float(x) * a.fps) - f0)) for x in a.at.split(",") if s[1] <= float(x) < s[2] or (float(x) >= T.end and s is S[-1])}) for s, (nm, f0, cnt) in zip(S, FR)}
    if a.pins:
        todo = {nm: list(range(0, cnt, a.pins)) for nm, _, cnt in FR}
    broke = []
    for (nm, t0, t1), (_, f0, cnt) in zip(S, FR):
        if not todo.get(nm):
            continue
        try:
            shoot(a, m, T, nm, t0, t1, cnt, todo[nm], work, W, H)
        except Exception:  # noqa: BLE001
            if not a.keep:
                raise
            broke.append(nm)
            print(f"✗ 장면 {nm}\n{traceback.format_exc()}✗ 끝", flush=True)
    sys.exit(3 if broke else 0)


def shoot(a, m, T, nm, t0, t1, cnt, todo, work, W, H):
    """장면 하나."""
    import bpy
    d = os.path.join(work, a.out, nm)
    os.makedirs(d, exist_ok=True)
    t = time.time()
    w = getattr(m, "shot_" + nm)(T, t0, t1 - t0)       # World 를 돌려준다
    w.ready(W, H, a.spp, getattr(m, "BOUNCES", 5))
    print(f"장면 {nm} 짓기 {time.time() - t:.0f}초", flush=True)
    for f in todo:
        t = time.time()
        pins = w.pose(f / a.fps)
        out = os.path.join(d, f"{f:04d}.jpg")
        if not a.pins:
            w.sc.render.filepath = out
            bpy.ops.render.render(write_still=True)
        with open(out[:-3] + "json", "w", encoding="utf-8") as q:
            json.dump(pins, q, ensure_ascii=False)
        if not a.pins:
            print(f"장 {nm} {f}/{cnt} {time.time() - t:.1f}초", flush=True)


if __name__ == "__main__":
    main()
