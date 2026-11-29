"""표 쇼츠 배경음 곡 넣기 — 잘라서 소리 크기를 맞추고 잠가(AES-256) pipeline/assets/bgm/ 에 둔다(pipeline/shorts_bgm.py).

    python tools/bgm_pack.py keygen --out C:/wbtmp/bgm/SHORTS_BGM_KEY.txt     # 열쇠 만들기(레포 밖에 · 한 번만)
    SHORTS_BGM_KEY=... python tools/bgm_pack.py add 곡.mp3 --title "제목" --artist "만든 사람" [--start 0] [--sec 90]
    SHORTS_BGM_KEY=... python tools/bgm_pack.py unpack                        # *.enc → _plain/ (shorts.yml 과 같은 일)

곡은 유튜브 오디오 보관함 '출처 표기 필요 없음' 곡만(--credit 을 주면 설명란에 출처 줄이 붙는다).
열쇠는 GitHub 시크릿 SHORTS_BGM_KEY 에 사용자가 넣는다. 공개 레포에는 잠긴 파일(*.enc)과 곡 이름(tracks.json)만 올라간다.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import secrets
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "pipeline", "assets", "bgm")
PLAIN = os.path.join(ASSETS, "_plain")
TRACKS = os.path.join(ASSETS, "tracks.json")
LUFS = -16.0
ENC = ["-aes-256-cbc", "-pbkdf2", "-iter", "200000", "-md", "sha256", "-pass", "env:SHORTS_BGM_KEY"]


def ffmpeg() -> str:
    return os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"


def openssl() -> str:
    return shutil.which("openssl") or "openssl"


def slug(s: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return s or "track"


def load() -> dict:
    try:
        with open(TRACKS, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {"about": "표 쇼츠 배경음(pipeline/shorts_bgm.py) — 유튜브 오디오 보관함 곡. 파일은 잠겨 있다(*.enc · tools/bgm_pack.py).",
                "tracks": []}


def save(d: dict) -> None:
    os.makedirs(ASSETS, exist_ok=True)
    with open(TRACKS, "w", encoding="utf-8", newline="\n") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write("\n")


def need_key() -> None:
    if not os.environ.get("SHORTS_BGM_KEY"):
        sys.exit("SHORTS_BGM_KEY 가 없다(열쇠 파일 내용을 환경 변수로)")


def encrypt(src: str, dst: str) -> None:
    subprocess.run([openssl(), "enc", *ENC, "-salt", "-in", src, "-out", dst], check=True)


def decrypt(src: str, dst: str) -> None:
    """임시 파일로 풀고 성공하면 옮긴다 — 열쇠가 틀리면 반쯤 풀린 쓰레기 파일이 남아 렌더가 깨지지 않게."""
    tmp = dst + ".part"
    try:
        subprocess.run([openssl(), "enc", "-d", *ENC, "-in", src, "-out", tmp], check=True)
        os.replace(tmp, dst)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def cmd_keygen(a) -> int:
    if os.path.exists(a.out):
        sys.exit(f"이미 있다: {a.out}(덮어쓰지 않는다 — 시크릿과 달라지면 곡을 못 푼다)")
    if os.path.abspath(a.out).startswith(ROOT):
        sys.exit("열쇠는 레포 밖에 둔다")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)) or ".", exist_ok=True)
    with open(a.out, "w", encoding="ascii") as f:
        f.write(secrets.token_urlsafe(32))
    print(f"열쇠를 만들었다: {a.out}(내용을 GitHub 시크릿 SHORTS_BGM_KEY 에 넣는다)")
    return 0


def cmd_add(a) -> int:
    need_key()
    name = slug(a.title) + ".mp3"
    os.makedirs(PLAIN, exist_ok=True)
    plain = os.path.join(PLAIN, name)
    fade_at = max(0.0, a.sec - 2.0)
    # 잘라서(앞 sec 초) 소리 크기를 -16 LUFS 로 · 끝 2초는 줄여서 되풀이 이음매가 튀지 않게
    subprocess.run([ffmpeg(), "-y", "-v", "error", "-ss", f"{a.start:.2f}", "-t", f"{a.sec:.2f}", "-i", a.src,
                    "-af", f"loudnorm=I={LUFS}:TP=-1.5:LRA=11,afade=t=out:st={fade_at:.2f}:d=2,aresample=48000",
                    "-ac", "2", "-c:a", "libmp3lame", "-b:a", "128k", plain], check=True)
    encrypt(plain, os.path.join(ASSETS, name + ".enc"))
    d = load()
    d["tracks"] = [t for t in d["tracks"] if t.get("file") != name + ".enc"]
    d["tracks"].append({"file": name + ".enc", "title": a.title, "artist": a.artist,
                        "source": "YouTube 오디오 보관함", "license": a.license, "credit": a.credit or None,
                        "trim": [a.start, a.sec]})
    save(d)
    print(f"넣었다: {name}.enc ({os.path.getsize(os.path.join(ASSETS, name + '.enc')) // 1024}KB) · {a.title} — {a.artist}")
    return 0


def cmd_unpack(a) -> int:
    need_key()
    os.makedirs(PLAIN, exist_ok=True)
    n = 0
    for t in load()["tracks"]:
        src = os.path.join(ASSETS, t["file"])
        if os.path.isfile(src):
            decrypt(src, os.path.join(PLAIN, t["file"].removesuffix(".enc")))
            n += 1
    print(f"풀었다: {n}곡 → {PLAIN}")
    return 0


def main(argv=None) -> int:
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    k = sub.add_parser("keygen")
    k.add_argument("--out", required=True)
    ad = sub.add_parser("add")
    ad.add_argument("src")
    ad.add_argument("--title", required=True)
    ad.add_argument("--artist", required=True)
    ad.add_argument("--start", type=float, default=0.0)
    ad.add_argument("--sec", type=float, default=90.0)
    ad.add_argument("--license", default="출처 표기 필요 없음")
    ad.add_argument("--credit", default="")
    sub.add_parser("unpack")
    a = ap.parse_args(argv)
    return {"keygen": cmd_keygen, "add": cmd_add, "unpack": cmd_unpack}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
