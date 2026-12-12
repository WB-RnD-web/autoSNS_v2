#!/usr/bin/env python3
"""wbSpark 게이트웨이 클라이언트 — 비동기 잡큐.

사내 Spark 서버의 이미지 생성을 회사 도메인 게이트웨이로 노출한 것.
밖에서도 닿는 주소라 GitHub Actions 러너에서도 호출된다.

★모델은 게이트웨이가 고른다 — 여기서 정하는 게 아니다 (2026-09-07 실측 확인)
  기본 경로는 Z-Image(21GB). 프롬프트에 글자 관련 낱말(글자·간판·text·sign·title·
  word·logo…)이 있으면 서버의 needs_text() 가 걸려 Qwen-Image(30GB)로 간다.
  이 검사는 원문뿐 아니라 ★LLM 이 재작성한 enhanced_prompt 에도 적용되므로,
  지정하지 않으면 같은 프롬프트라도 실행마다 다른 모델로 갈 수 있다.
  고정이 필요하면 WBSPARK_MODEL 이나 model= 인자를 쓴다. 기본은 '보내지 않음' 이다
  — 라우팅 정책은 서버 것이고, 클라이언트가 넘겨짚지 않는다.

  ※ 이 파일을 호출하는 쪽들은 프롬프트 끝에 "no text, no letters" 를 붙인다.
    부정형이지만 낱말 자체는 들어 있으므로 needs_text 가 걸릴 수 있다.
    완료 로그에 서버가 알려준 실제 모델을 찍어두니 Actions 로그에서 확인할 것.

API:
  POST {BASE}/jobs   {"type":"image","prompt":"...", "model"?:"..."} → {"job_id","status"}
  GET  {BASE}/jobs/{id}                → {"status":"queued|...|done|error|failed","elapsed","model"}
  GET  {BASE}/jobs/{id}/file           → PNG 바이너리

받아쓰기(STT · 2026-12-06 Spark 답 · 같은 날 게이트웨이 반영 — whisper-large-v3 로컬 · 오픈소스):
  POST {BASE}/jobs/stt  (multipart) file=<wav>, lang=ko, mode=off(글자만 · 가장 빠름)|diarize(구간) → {"job_id"}
    (JSON 도 된다: POST {BASE}/jobs {"type":"stt","audio_b64":..., "lang":"ko"} — 여기선 multipart 를 쓴다)
  GET  {BASE}/jobs/{id}                → {"status":"done","text":"...","model","audio_sec","process_sec","elapsed"}
  숫자는 들은 대로 아라비아 숫자("45년생", "11위"). 1분 이하 클립은 그림·영상 작업과 따로 줄을 서서 바로 처리
  (4~7초 클립 왕복 1.5~2.5초 실측). diarize 는 첫 요청만 약 30초 — 대조는 off 로.

환경변수:
  WBSPARK_BASE   게이트웨이 주소 — GitHub 시크릿(12/12부터 · 공개 레포라 코드·로그에 주소를 두지 않는다). 없으면 Spark 없이 간다(edge 목소리·검정 배경)
  WBSPARK_TOKEN  (선택) 있으면 Authorization: Bearer 로 전송
  WBSPARK_MODEL  (선택) 있으면 model 필드로 전송해 라우팅을 고정. 기본은 미전송.

썸네일은 best-effort — 실패해도 예외 대신 False 를 반환해 파이프라인을 막지 않는다.
"""
from __future__ import annotations
import os
import sys
import time

DEFAULT_BASE = ""          # ★12/12: 주소를 코드에 두지 않는다(공개 레포) — WBSPARK_BASE 시크릿으로만
_WARNED = []


def _requests():
    try:
        import requests  # type: ignore
        return requests
    except ImportError:
        raise SystemExit("[error] pip install requests (pipeline/requirements.txt)")


def _base() -> str:
    b = (os.environ.get("WBSPARK_BASE") or DEFAULT_BASE).strip().rstrip("/")
    if not b and not _WARNED:
        _WARNED.append(1)
        sys.stderr.write("[warn] WBSPARK_BASE 없음(GitHub 시크릿) — Spark 없이 간다(목소리 edge · 그림 없음)\n")
    return b


def _headers() -> dict:
    tok = os.environ.get("WBSPARK_TOKEN")
    return {"Authorization": f"Bearer {tok}"} if tok else {}


# ── '글자 넣지 마' 문구 제거 (2026-09-27 실측) ─────────────────
# tools/wbspark_route_check.py 로 확정: 같은 그림에 "no text, no letters, no watermark" 를
# 붙이면 needs_text() 가 걸려 z-image-turbo(80초) → qwen-image(198초)로 간다.
# 글자를 빼라는 문장이 글자 모델을 부르고 있었다. Z-Image 는 시키지 않으면 글자를 거의 안 그리므로
# wbSpark 로 보낼 때만 이 부정형을 지운다(FLUX 경로 imagegen.py 는 그대로 — 거기선 필요하다).
# 루틴이 쓴 thumbnail_hook 안의 "no text" 도 여기서 같이 걸러진다. 끄기: WBSPARK_KEEP_NEGATIVES=1
import re as _re

_NEG_TEXT = _re.compile(
    r"(?i)(?:^|[,.;]\s*|\s)(?:no|without)\s+(?:any\s+)?"
    r"(?:text|letters?|words?|watermarks?|typography|captions?|logos?|titles?|writing)"
    r"(?:\s+(?:in|on)\s+(?:the\s+)?image)?(?=\s*(?:[,.;]|$))")
_TEXT_FREE = _re.compile(r"(?i)(?:^|[,.;]\s*|\s)text[- ]free(?=\s*(?:[,.;]|$))")


def strip_text_negatives(prompt: str) -> str:
    if os.environ.get("WBSPARK_KEEP_NEGATIVES") in ("1", "true", "True"):
        return prompt
    out = _TEXT_FREE.sub("", _NEG_TEXT.sub("", prompt))
    out = _re.sub(r"\s*,(\s*,)+", ",", out)          # 빈 항목이 남긴 ", ,"
    out = _re.sub(r"\s+([,.;])", r"\1", out).strip(" ,;")
    return out


# no_llm 이면 게이트웨이가 aspect 를 무시하고 늘 가로 1216x832 를 준다(2026-10-02 실측 — "9:16" 을 줘도 세 번 다 가로).
# 그래서 쇼츠 키비주얼이 가로 그림 가운데를 잘라 2.3배 키운 화면이 됐다. 크기를 직접 실어 보낸다
# (width/height 를 주면 그대로 나온다 — 같은 날 832x1216 확인). 값은 64 배수로 화면 비율에 가깝게.
ASPECT_SIZE = {"9:16": (768, 1344), "16:9": (1344, 768), "1:1": (1024, 1024)}


def image_body(prompt: str, model: str | None = None, aspect: str | None = None,
               no_llm: bool = False) -> dict:
    body = {"type": "image", "prompt": strip_text_negatives(prompt)}
    mdl = model or os.environ.get("WBSPARK_MODEL")
    if mdl:
        body["model"] = mdl
    # aspect: 게이트웨이가 받는 비율("9:16" 등). no_llm: 서버의 LLM 프롬프트 보정을 건너뛴다 —
    #   루틴이 이미 자세한 영어 프롬프트를 썼으므로 보정은 시간만 쓴다(2026-09-27 실측:
    #   z-image-turbo 고정 + no_llm 35초 vs 기본 경로 147초, 'sign' 이 들어가면 qwen 으로 새서 240초+).
    if aspect:
        body["aspect"] = aspect
        size = ASPECT_SIZE.get(aspect.replace(" ", ""))
        if size:
            body["width"], body["height"] = size
    if no_llm:
        body["no_llm"] = True
    return body


def generate_image(prompt: str, out_path: str,
                   timeout_sec: int = 720, poll_sec: float = 4.0,
                   model: str | None = None, aspect: str | None = None,
                   no_llm: bool = False) -> bool:
    """프롬프트로 이미지 1장 생성 → out_path 에 PNG 저장. 성공 시 True.

    GPU 는 직렬 레인이라 앞선 작업이 있으면 그만큼 밀린다(2026-08-08 부터 gpu·cpu·llm
    3레인). 그래서 timeout_sec 기본을 12분으로 넉넉히 둔다. 실패는 경고 후 False.

    model 을 주면(또는 WBSPARK_MODEL 이 있으면) 그대로 실어 보내 라우팅을 고정한다.
    아무것도 안 주면 필드를 아예 빼고 서버가 고르게 둔다 — 그게 기본이다.
    """
    requests = _requests()
    base, headers = _base(), _headers()
    body = image_body(prompt, model=model, aspect=aspect, no_llm=no_llm)
    try:
        r = requests.post(f"{base}/jobs", json=body, headers=headers, timeout=40)
        if r.status_code != 200:
            sys.stderr.write(f"[warn] wbSpark 제출 실패 {r.status_code}: {r.text[:200]}\n")
            return False
        job_id = r.json().get("job_id")
        if not job_id:
            sys.stderr.write(f"[warn] wbSpark job_id 없음: {r.text[:200]}\n")
            return False
    except Exception as e:  # noqa: BLE001
        sys.stderr.write(f"[warn] wbSpark 제출 예외: {e}\n")
        return False

    deadline = time.monotonic() + timeout_sec
    status = "?"
    while time.monotonic() < deadline:
        time.sleep(poll_sec)
        js = {}
        try:
            s = requests.get(f"{base}/jobs/{job_id}", headers=headers, timeout=30)
            js = s.json() or {}
            status = js.get("status", "?")
        except Exception as e:  # noqa: BLE001
            sys.stderr.write(f"[warn] wbSpark 폴링 예외(계속): {e}\n")
            continue
        if status == "done":
            # 기준시간을 하드코딩하지 않는다 — 서버가 알려주는 사실만 남긴다.
            # 어느 모델로 갔는지가 여기 찍히므로 needs_text 라우팅을 로그로 추적할 수 있다.
            sys.stderr.write(
                f"[info] wbSpark 완료 — 서버측 {js.get('elapsed', '?')}초"
                f" / 모델 {js.get('model') or '?'}\n")
            break
        if status in ("error", "failed"):
            sys.stderr.write(f"[warn] wbSpark 생성 실패: {s.text[:200]}\n")
            return False
    else:
        sys.stderr.write(f"[warn] wbSpark 타임아웃({timeout_sec}s, 마지막 status={status})\n")
        return False

    try:
        f = requests.get(f"{base}/jobs/{job_id}/file", headers=headers, timeout=60)
        if f.status_code != 200 or not f.content:
            sys.stderr.write(f"[warn] wbSpark 파일 수신 실패 {f.status_code}\n")
            return False
        os.makedirs(os.path.dirname(os.path.abspath(out_path)) or ".", exist_ok=True)
        with open(out_path, "wb") as fp:
            fp.write(f.content)
        return True
    except Exception as e:  # noqa: BLE001
        sys.stderr.write(f"[warn] wbSpark 다운로드 예외: {e}\n")
        return False


def tts(text: str, out_path: str, voice: str, timeout_sec: int = 180,
        poll_sec: float = 1.5) -> bool:
    """Supertonic 프리셋 음성합성(F1~F5 / M1~M5) → out_path 에 WAV. 성공 시 True.

    cpu 레인이라 GPU 작업(키비주얼 등) 뒤에 줄 서지 않는다. 한 문장 6~10초(2026-09-27 실측).
    실패는 경고 후 False — 호출측이 edge-tts 로 되돌아간다.
    """
    requests = _requests()
    base, headers = _base(), _headers()
    try:
        r = requests.post(f"{base}/jobs", json={"type": "tts", "prompt": text, "voice": voice},
                          headers=headers, timeout=30)
        job_id = r.json().get("job_id") if r.status_code == 200 else None
        if not job_id:
            sys.stderr.write(f"[warn] wbSpark TTS 제출 실패 {r.status_code}: {r.text[:200]}\n")
            return False
        deadline = time.monotonic() + timeout_sec
        while time.monotonic() < deadline:
            time.sleep(poll_sec)
            js = requests.get(f"{base}/jobs/{job_id}", headers=headers, timeout=20).json() or {}
            st = js.get("status")
            if st == "done":
                f = requests.get(f"{base}/jobs/{job_id}/file", headers=headers, timeout=60)
                if f.status_code != 200 or not f.content:
                    sys.stderr.write(f"[warn] wbSpark TTS 파일 수신 실패 {f.status_code}\n")
                    return False
                os.makedirs(os.path.dirname(os.path.abspath(out_path)) or ".", exist_ok=True)
                with open(out_path, "wb") as fp:
                    fp.write(f.content)
                return True
            if st in ("error", "failed"):
                sys.stderr.write(f"[warn] wbSpark TTS 실패: {str(js)[:200]}\n")
                return False
        sys.stderr.write(f"[warn] wbSpark TTS 타임아웃({timeout_sec}s)\n")
        return False
    except Exception as e:  # noqa: BLE001
        sys.stderr.write(f"[warn] wbSpark TTS 예외: {e}\n")
        return False


def stt(path: str, mode: str = "off", initial_prompt: str | None = None, timeout_sec: float = 45, lang: str = "ko",
        poll_sec: float = 1.0) -> dict | None:
    """wav 한 개 받아쓰기 → {"text", "elapsed"} · 실패·시간 초과는 경고 후 None(호출측은 대조를 건너뛴다).
    initial_prompt 는 받아쓰기를 그 글 쪽으로 끌어당기므로 대본 대조에는 넣지 않는다(vo_check)."""
    requests = _requests()
    base, headers = _base(), _headers()
    deadline = time.monotonic() + timeout_sec
    try:
        data = {"mode": mode, "lang": lang}
        if initial_prompt:
            data["initial_prompt"] = initial_prompt
        with open(path, "rb") as fh:
            r = requests.post(f"{base}/jobs/stt", files={"file": (os.path.basename(path), fh, "audio/wav")},
                              data=data, headers=headers, timeout=30)
        job_id = r.json().get("job_id") if r.status_code == 200 else None
        if not job_id:
            sys.stderr.write(f"[warn] wbSpark 받아쓰기 제출 실패 {r.status_code}: {r.text[:200]}\n")
            return None
        while time.monotonic() < deadline:
            time.sleep(poll_sec)
            js = requests.get(f"{base}/jobs/{job_id}", headers=headers, timeout=20).json() or {}
            st = js.get("status")
            if st == "done":
                return {"text": str(js.get("text") or ""), "elapsed": js.get("elapsed")}
            if st in ("error", "failed"):
                sys.stderr.write(f"[warn] wbSpark 받아쓰기 실패: {str(js)[:200]}\n")
                return None
        sys.stderr.write(f"[warn] wbSpark 받아쓰기 시간 초과({timeout_sec:.0f}s)\n")
        return None
    except Exception as e:  # noqa: BLE001
        sys.stderr.write(f"[warn] wbSpark 받아쓰기 예외: {e}\n")
        return None


def main() -> int:
    import argparse
    ap = argparse.ArgumentParser(description="wbSpark 이미지 생성(테스트)")
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--out", default="wbspark_out.png")
    ap.add_argument("--timeout", type=int, default=720)
    ap.add_argument("--model", help="라우팅 고정(미지정이면 서버가 고른다)")
    args = ap.parse_args()
    ok = generate_image(args.prompt, args.out, timeout_sec=args.timeout,
                        model=args.model)
    print(("✅ 저장: " + args.out) if ok else "❌ 실패")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
