"""루틴 → Actions 옮기기(wb-triggers.yml · lf27-api.yml) 오프라인 검사. 네트워크·API 없이 돈다.

    python tools/test_wb_triggers.py
"""
from __future__ import annotations

import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import lf27_api as L  # noqa: E402
import wb_trigger as T  # noqa: E402

fails = 0


def ck(name: str, ok: bool, extra: str = ""):
    global fails
    print(("✅ " if ok else "❌ ") + name + (f" — {extra}" if extra and not ok else ""))
    fails += 0 if ok else 1


def read(p: str) -> str:
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


# ── wb-triggers.yml ↔ wb_trigger.py ──
wf = read(".github/workflows/wb-triggers.yml")
crons = re.findall(r'- cron: "([^"]+)"', wf)
mapped = dict(re.findall(r'"([0-9* ,]+)"\)\s+W=(\w+)', wf))
ck("cron 줄이 전부 case 에 있다(옛 시각 줄은 머지 전에 깬 실행용으로 더 있다)", set(crons) <= set(mapped), f"{crons} vs {mapped}")
legacy = {c: w for c, w in mapped.items() if c not in crons}
ck("옛 시각 줄 = 11/18 전 cron 8개 그대로(늦게 도착한 실행도 '어느 트리거인지 모름'으로 안 죽는다)",
   legacy == {"0 21 * * *": "fortune", "40 22 * * *": "name_year", "40 0 * * *": "name_am", "40 1 * * *": "pulli",
              "0 3 * * *": "theme", "40 4 * * *": "name_surname", "40 6 * * *": "name_pm", "40 8 * * *": "wisdom"}, legacy)
mapped = {c: w for c, w in mapped.items() if c in crons}
ck("case 가 고른 이름이 전부 SPECS 에 있다", set(mapped.values()) <= set(T.SPECS), str(set(mapped.values()) - set(T.SPECS)))
ck("SPECS 가 전부 어느 cron 에 걸린다", set(T.SPECS) == set(mapped.values()))
ck("수동 실행 선택지 = SPECS + catchup(하루치 채우기만)",
   set(re.search(r"options: \[([^\]]+)\]", wf).group(1).replace(" ", "").split(",")) == set(T.SPECS) | {"catchup"})
ck("공개 시각은 옛 루틴 시각 그대로(운세 06:00 · 풀이형 10:40 · 테마 12:00 · 말년 지혜 17:40 KST)",
   T.SLOT_KST["fortune"] == "06:00" and T.SLOT_KST["pulli"] == "10:40" and T.SLOT_KST["theme"] == "12:00"
   and T.SLOT_KST["wisdom"] == "17:40" and set(T.SLOT_KST) == set(T.SPECS))


def _lead_min(cron: str, which: str) -> int:
    """cron(UTC) 이 공개 시각(KST)보다 몇 분 먼저 깨우나."""
    mm, hh = (int(x) for x in cron.split()[:2])
    fire = (hh * 60 + mm + 9 * 60) % 1440
    sh, sm = (int(x) for x in T.SLOT_KST[which].split(":"))
    return (sh * 60 + sm - fire) % 1440


leads = {w: _lead_min(c, w) for c, w in mapped.items()}
ck("★11/18 cron 은 공개 시각보다 12시간 먼저 깨운다(정각 편만 7분 늦게 — 11시간 53분)",
   all(T.LEAD_H * 60 - 10 <= m <= T.LEAD_H * 60 for m in leads.values()) and T.LEAD_H == 12, leads)
ck("말년 지혜 표: 05:40 KST 에 깨워 17:40 KST 공개 → routine/wisdom · wisdom_card",
   mapped.get("40 20 * * *") == "wisdom" and T.SPECS["wisdom"][:3] == ("routine/wisdom", "wisdom-trigger", "pipeline/wisdom_card.py"))

import datetime as _dt  # noqa: E402
K = T.KST
at = lambda y, mo, d, h, mi: _dt.datetime(y, mo, d, h, mi, tzinfo=K)  # noqa: E731
ck("target: 제때(전날 18:07) 깨면 다음 날 06:00 운세", T.target("fortune", at(2026, 11, 18, 18, 7)) == at(2026, 11, 19, 6, 0))
ck("target: 10시간 늦게(새벽 04:00) 돌아도 같은 편 — 날짜가 안 밀린다",
   T.target("fortune", at(2026, 11, 19, 4, 0)) == at(2026, 11, 19, 6, 0))
ck("target: 공개 시각을 넘겨(07:30) 돌면 그 편(이미 지남 → 바로 공개)", T.target("fortune", at(2026, 11, 19, 7, 30)) == at(2026, 11, 19, 6, 0))
ck("target: 말년 지혜 05:40 → 그날 17:40 · 21시간 늦은 새벽 02:50 에도 그날(11/17) 편 — 11/17 실제로 하루 밀렸던 경우",
   T.target("wisdom", at(2026, 11, 17, 5, 40)) == at(2026, 11, 17, 17, 40)
   and T.target("wisdom", at(2026, 11, 18, 2, 50)) == at(2026, 11, 17, 17, 40))
ck("target: 테마(12:00) 00:07 에 깨면 그날 12:00", T.target("theme", at(2026, 11, 19, 0, 7)) == at(2026, 11, 19, 12, 0))
import tempfile  # noqa: E402
with tempfile.TemporaryDirectory() as _td:
    _p = os.path.join(_td, "x.json")
    json.dump({"date": "2026-11-19", "topic": "fortune", "headline": "오늘 띠별 운세"}, open(_p, "w", encoding="utf-8"),
              ensure_ascii=False)
    T.stamp(_p, at(2026, 11, 19, 6, 0))
    _sb = json.load(open(_p, encoding="utf-8"))
ck("stamp: 스토리보드에 publish_at(KST) 을 적고 나머지는 그대로", _sb.get("publish_at") == "2026-11-19T06:00+09:00"
   and _sb["headline"] == "오늘 띠별 운세" and _sb["date"] == "2026-11-19", _sb)
_src = read("tools/wb_trigger.py")
ck("make 가 만든 파일에 공개 시각을 적는다 · 손으로 --date 를 주면 그날 공개 시각",
   "stamp(full, publish_at)" in _src and "when = slot_dt(a.which, dt.date.fromisoformat(a.date))" in _src
   and "when = target(a.which, dt.datetime.now(KST))" in _src)
ck("push 는 GH_PAT(GITHUB_TOKEN 이면 쇼츠가 안 깨어난다)", "token: ${{ secrets.GH_PAT" in wf)
ck("강제 push 없음", not re.search(r"push\s+(-f|--force)", wf))
ck("이미 원격에 올라간 적 있으면 다시 push 하지 않는다 — ★12/3 끝 커밋이 아니라 브랜치 이력으로 본다"
   "(늦게 온 지난 날 편이 다음 날 편을 끝에서 밀어내도 두 번 안 넣는다)",
   'pushed() { [ -n "$(git log -1 --full-history --format=%H "origin/$1" -- "$2"' in wf and wf.count('pushed "$BRANCH" "$FILE"') == 2
   and "git cat-file -e" not in wf)
ck("브랜치는 전부 routine/*", all(s[0].startswith("routine/") for s in T.SPECS.values()))

# ── ★2026-12-03 하루치 채우기 — 12/2 몫 예약이 통째로 안 와서 12/3 표 쇼츠 0편 ──
ORDER = ["fortune", "name_year", "name_am", "pulli", "theme", "name_surname", "name_pm", "wisdom"]
up = T.upcoming(at(2026, 12, 3, 1, 25))
ck("하루치: 12/3 01:25(사고 날 마지막으로 온 예약)에 깨면 12/3 공개분 8편 전부 · 공개 순",
   [w for w, _ in up] == ORDER and all(s.date() == _dt.date(2026, 12, 3) for _, s in up), up)
up = T.upcoming(at(2026, 12, 3, 18, 7))
ck("하루치: 제때(18:07) 깨면 다음 날 06:00~17:40 전부 · 오늘 지난 편은 없다",
   [w for w, _ in up] == ORDER and all(s.date() == _dt.date(2026, 12, 4) for _, s in up), up)
up = T.upcoming(at(2026, 12, 3, 6, 30))
ck("하루치: 공개 시각이 지난 편은 안 채운다(06:30 → 오늘 06:00 X · 내일 06:00 O — 밤에 '오늘 운세'가 바로 공개되면 안 된다)",
   ("fortune", at(2026, 12, 3, 6, 0)) not in up and ("fortune", at(2026, 12, 4, 6, 0)) in up
   and up[0] == ("name_year", at(2026, 12, 3, 7, 40)), up)
import collections  # noqa: E402
_once = all(collections.Counter(w for w, _ in T.upcoming(at(2026, 12, 3, h, m))) == collections.Counter(list(T.SPECS))
            for h in range(24) for m in (0, 7, 39, 40, 41))
ck("하루치: 24시간 창이면 언제 깨도 편마다 딱 한 번", _once)
ck("하루치: 창을 6시간으로 줄이면 그만큼만(00:07 → 06:00 운세 하나)",
   T.upcoming(at(2026, 12, 3, 0, 7), 6) == [("fortune", at(2026, 12, 3, 6, 0))])
ck("하루치: 공개 시각과 같은 순간은 지난 걸로(06:00 정각 → 06:00 X)",
   ("fortune", at(2026, 12, 3, 6, 0)) not in T.upcoming(at(2026, 12, 3, 6, 0)))

_calls = []
_orig_make = T.make


def _fake_make(w, day, when):
    _calls.append((w, day, when))
    if w == "name_am":
        raise SystemExit("실패: 가짜")
    skip = w in ("name_year", "name_surname", "name_pm", "wisdom")   # 오늘 차례 아님(가짜)
    return {"BRANCH": T.SPECS[w][0], "FILE": "" if skip else f"output/news/{day}_{w}_storyboard.json",
            "MSG": f"chore: {w} {day}", "WHO": T.SPECS[w][1]}


T.make = _fake_make
try:
    with tempfile.TemporaryDirectory() as _td:
        T.catchup(_td, 24, now=at(2026, 12, 3, 1, 25))
        _names = sorted(os.listdir(_td))
        _env = open(os.path.join(_td, "00_fortune.env"), encoding="utf-8").read() if _names else ""
finally:
    T.make = _orig_make
ck("catchup: 편마다 env 파일(공개 순 번호 → bash 글롭 순서 = 공개 순) · 차례 아닌 편은 파일 없음 · 한 편 실패해도 나머지",
   _names == ["00_fortune.env", "03_pulli.env", "04_theme.env"] and [c[0] for c in _calls] == ORDER, _names)
ck("catchup: 그 편의 공개 시각을 make 에 넘긴다(예약 공개) · env 는 워크플로가 '. 파일'로 읽는 꼴",
   _calls[0] == ("fortune", "2026-12-03", at(2026, 12, 3, 6, 0))
   and "BRANCH=routine/fortune\n" in _env and "FILE=output/news/2026-12-03_fortune_storyboard.json\n" in _env
   and "MSG='chore: fortune 2026-12-03'\n" in _env, _env)

ck("★12/3 워크플로: 자기 편 다음에 하루치 채우기 · 손으로 which=catchup 이면 채우기만 · 끄기 WB_CATCHUP=0 · 창 WB_CATCHUP_H",
   "tools/wb_trigger.py catchup --env-dir" in wf and '"$WHICH" != "catchup"' in wf and "vars.WB_CATCHUP ||" in wf
   and "vars.WB_CATCHUP_H" in wf and 'push_one "$RUNNER_TEMP/t.env" own' in wf and 'push_one "$f" catchup' in wf
   and wf.index('push_one "$RUNNER_TEMP/t.env" own') < wf.index("tools/wb_trigger.py catchup"))
_po = wf[wf.index("push_one() {"):]
ck("★12/2 사고: push 전에 쇼츠 대기 줄(pending)이 빌 때까지 · push 뒤 그 실행이 보일 때까지 기다린다(안 그러면 대기가 취소된다)",
   "status=pending" in wf and "head_sha=" in wf and _po.index("wait_shorts") < _po.index('git push -q origin "$BRANCH"')
   < _po.index("seen_run"))
ck("…대기 줄 읽기는 GITHUB_TOKEN(actions: read) · 쓰기 권한은 여전히 없다",
   re.search(r"(?m)^  actions: read", wf) is not None and "GH_TOKEN: ${{ github.token }}" in wf
   and "contents: write" not in wf and "actions: write" not in wf)
ck("…대기 줄이 안 빠지면 하루치 채우기는 멈추고 다음 깨어날 때 · 다른 실행이 먼저 넣었으면 건너뜀",
   "CU_STOP=1" in _po and "다른 실행이 먼저 넣었다" in _po)
ck("…기다리는 만큼 시간 넉넉히(60분+)", int(re.search(r"timeout-minutes: (\d+)", wf).group(1)) >= 60)

# ── ★12/13 표 줄이기: 풀이형·말년 지혜는 12/16 공개분부터 만들지 않는다 ──
_calls = []
_orig_run = T._run
T._run = lambda args: (_calls.append(args), "x")[1]
try:
    _r16 = [T.make(w, "2026-12-16") for w in ("pulli", "wisdom")]
    _r20 = T.make("pulli", "2027-01-20")
finally:
    T._run = _orig_run
ck("★12/13 표 줄이기: 풀이형·말년 지혜는 12/16부터 파일 없음(스크립트를 아예 안 부른다)",
   all(r["FILE"] == "" for r in _r16 + [_r20]) and not _calls)
ck("…12/15까지는 그대로(배경음 A/B 기간) · 06:00·12:00·내 것 찾기는 멈춤 목록에 없다",
   all(T.STOP_FROM[w] == T.dt.date(2026, 12, 16) for w in ("pulli", "wisdom"))
   and not {"fortune", "theme", "name_year", "name_am", "name_surname", "name_pm"} & set(T.STOP_FROM))

# ── lf27-api.yml ──
lw = read(".github/workflows/lf27-api.yml")
ck("롱폼: 옛 루틴 시각(월·수·토 01:07 UTC)", '"7 1 * * 1,3,6"' in lw)
ck("롱폼: GH_PAT 로 push · 강제 push 없음", "secrets.GH_PAT" in lw and not re.search(r"push\s+(-f|--force)", lw))
ck("롱폼: 끄기 변수 LF27_API", "vars.LF27_API" in lw)

# ── lf27_api: next 머리 읽기 · JSON 꺼내기 · 다시 묻기 ──
head = L.parse_next("NOW=2026-11-08 10:07 KST\nEPISODE=E05\nFILE=output/fortune_lf27/E05_2026-11-11.json\n"
                    "WRITE_TO=/tmp/x/E05.json\nMORE=0\n\n── 이 편 ──\nKEY=무시")
ck("next 머리만 읽는다", head.get("EPISODE") == "E05" and "KEY" not in head and head["MORE"] == "0")
ck("```json 블록에서 꺼낸다", L.extract_json('앞말\n```json\n{"a": 1}\n```\n뒷말') == {"a": 1})
ck("블록이 없어도 { … } 를 꺼낸다", L.extract_json('{"b": [1, 2]}') == {"b": [1, 2]})


class _U:
    input_tokens, cache_creation_input_tokens, cache_read_input_tokens, output_tokens = 1000, 0, 0, 500


class _B:
    type = "text"

    def __init__(self, t):
        self.text = t


class _M:
    stop_reason = "end_turn"
    usage = _U()

    def __init__(self, t):
        self.content = [_B(t)]


class _S:
    def __init__(self, t):
        self.t = t

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def get_final_message(self):
        return _M(self.t)


class FakeClient:
    def __init__(self, answers):
        self.answers, self.calls = list(answers), []

    @property
    def messages(self):
        return self

    def stream(self, **kw):
        self.calls.append(kw)
        return _S(self.answers.pop(0))


sample = read("docs/samples/longform_2027_E01.json")
d = tempfile.mkdtemp()
seen = []


def checker(p):
    seen.append(p)
    return ["장 3 say 가 짧다"] if len(seen) == 1 else []


fc = FakeClient(["```json\n" + sample + "\n```", "```json\n" + sample + "\n```"])
info = L.write_script("EPISODE=E05\n", os.path.join(d, "E05.json"), client=fc, checker=checker)
ck("검사 오류면 오류를 붙여 다시 묻고, 통과하면 멈춘다", info["ok"] and info["tries"] == 2 and len(fc.calls) == 2)
ck("다시 물을 때 오류 문구가 들어간다", "장 3 say 가 짧다" in json.dumps(fc.calls[1]["messages"], ensure_ascii=False))
ck("글쓰기 안내·견본이 system 에 들어간다(캐시)", "LONGFORM_2027_WRITING" in fc.calls[0]["system"][0]["text"]
   and fc.calls[0]["system"][0].get("cache_control"))
ck("쓴 파일이 JSON", json.load(open(os.path.join(d, "E05.json"), encoding="utf-8")) == json.loads(sample))

print(f"\n{'❌ 실패 ' + str(fails) + '개' if fails else '✅ 전부 통과'}")
sys.exit(1 if fails else 0)
