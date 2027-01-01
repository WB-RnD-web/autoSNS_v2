# -*- coding: utf-8 -*-
"""봇이 쓴 장면 코드(scene.py)를 돌리기 전에 본다 — 그림만 그리는 코드인가.

장면 코드는 파이썬이라 마음만 먹으면 무엇이든 할 수 있다. 그래서 허락한 것만 통과시킨다: 부를 수 있는 모듈 넷, 파일 · 인터넷 · 시스템에 닿는 이름은 전부 막는다.
돌릴 때는 비밀이 하나도 없는 환경에서 따로 돌린다(tools/real_api.py run · wb-real.yml 의 shoot). 이 검사는 그 앞의 첫 문이다.
"""
from __future__ import annotations

import ast
import os
import re
import sys

MODULES = {"math", "numpy", "kit", "props", "mathutils"}
CALLS = {"open", "exec", "eval", "compile", "getattr", "delattr", "globals", "locals", "vars", "dir", "input", "breakpoint", "help", "memoryview", "__import__", "type", "super", "object", "classmethod", "staticmethod", "property"}
ATTRS = {"os", "sys", "json", "io", "re", "glob", "shutil", "pathlib", "subprocess", "importlib", "urllib", "socket", "builtins", "ctypes", "ctypeslib", "f2py", "lib", "testing", "distutils", "Image", "PIL",
         "ops", "app", "utils", "path", "types", "props", "libraries", "texts", "handlers", "filepath", "filepath_raw", "driver_add", "drivers", "expression", "script", "preferences", "window_manager", "scripts",
         "save", "save_render", "savez", "savez_compressed", "savetxt", "load", "loads", "loadtxt", "genfromtxt", "fromfile", "fromregex", "tofile", "dump", "dumps", "memmap", "open_memmap", "DataSource", "write", "read", "open", "system", "popen", "environ",
         "gi_frame", "f_globals", "f_builtins", "f_locals", "f_back", "tb_frame", "cr_frame", "mro", "func_globals"}
NEED = ("cuts",)
MAX = 60000                                              # 글자


def problems(code: str) -> list[str]:
    if len(code) > MAX:
        return [f"코드가 {len(code)}자 — {MAX}자까지"]
    try:
        t = ast.parse(code)
    except SyntaxError as e:
        return [f"{e.lineno}번째 줄 문법: {e.msg} — {(e.text or '').strip()[:80]}"]
    out = []
    bad = lambda n, s: out.append(f"{getattr(n, 'lineno', 0)}번째 줄: {s}")  # noqa: E731
    for n in t.body:
        doc = isinstance(n, ast.Expr) and isinstance(n.value, ast.Constant)
        if not (isinstance(n, (ast.FunctionDef, ast.Assign, ast.Import, ast.ImportFrom)) or doc):
            bad(n, f"파일 맨 바깥에는 함수와 값만 둔다({type(n).__name__})")
        elif isinstance(n, (ast.Import, ast.ImportFrom)) and not {a.name.split(".")[0] for a in n.names if isinstance(n, ast.Import)} | {getattr(n, "module", None) or "math"} <= {"math", "numpy"}:
            bad(n, "kit 과 props 는 shot_ 함수 안에서 부른다")
        elif isinstance(n, ast.Assign) and any(isinstance(q, ast.Call) for q in ast.walk(n.value)):
            bad(n, "파일 맨 바깥에서 무엇을 부르지 않는다")
        elif isinstance(n, ast.FunctionDef) and n.decorator_list:
            bad(n, "데코레이터는 쓰지 않는다")
    for n in ast.walk(t):
        if isinstance(n, ast.Import):
            for a in n.names:
                if a.name not in MODULES:
                    bad(n, f"'{a.name}' 은 쓸 수 없다(쓸 수 있는 것: {', '.join(sorted(MODULES))})")
        elif isinstance(n, ast.ImportFrom):
            if n.level or n.module not in MODULES:
                bad(n, f"'{n.module}' 은 쓸 수 없다")
            for a in n.names:
                if a.name == "*" or a.name.startswith("_") or a.name in ATTRS:
                    bad(n, f"{n.module} 에서 '{a.name}' 은 가져올 수 없다")
        elif isinstance(n, ast.Attribute):
            if n.attr.startswith("__") or n.attr in ATTRS:
                bad(n, f"'.{n.attr}' 은 쓸 수 없다")
        elif isinstance(n, ast.Name):
            if n.id.startswith("__") or n.id in CALLS:
                bad(n, f"'{n.id}' 은 쓸 수 없다")
        elif isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "setattr":
            a = n.args[1] if len(n.args) > 1 else None
            if not (isinstance(a, ast.Constant) and isinstance(a.value, str) and not a.value.startswith("_") and a.value not in ATTRS):
                bad(n, "setattr 의 이름은 따옴표로 적은 것만")
        elif isinstance(n, (ast.ClassDef, ast.AsyncFunctionDef, ast.Await, ast.Global, ast.With, ast.AsyncWith, ast.Try)):
            bad(n, f"{type(n).__name__} 은 쓰지 않는다")
        elif isinstance(n, ast.Constant) and isinstance(n.value, str) and re.search(r"__\w+__|(^|[^\w])/(etc|proc|home|root|tmp)\b|https?:", n.value):
            bad(n, f"이런 글은 둘 수 없다: {n.value[:40]}")
    fs = {n.name for n in t.body if isinstance(n, ast.FunctionDef)}
    for k in NEED:
        if k not in fs:
            out.append(f"{k}(T) 가 없다")
    if not any(f.startswith("shot_") for f in fs):
        out.append("shot_ 로 시작하는 함수가 없다")
    return list(dict.fromkeys(out))


def places(code: str) -> list:
    """돌리지 않고 읽은 PLACES(글자와 숫자만으로 적혀 있어야 한다)."""
    for n in ast.parse(code).body:
        if isinstance(n, ast.Assign) and any(isinstance(x, ast.Name) and x.id == "PLACES" for x in n.targets):
            return list(ast.literal_eval(n.value))
    return []


def place_problems(P: list) -> list[str]:
    out, seen = [], set()
    num = lambda x, a, b: isinstance(x, (int, float)) and not isinstance(x, bool) and a <= x <= b  # noqa: E731
    for p in P:
        p = list(p)
        nm = p[1] if len(p) > 1 else ""
        if p[:1] == ["world"]:
            continue
        if not (isinstance(nm, str) and re.fullmatch(r"[a-z][a-z0-9_]{0,23}", nm)):
            out.append(f"PLACES 이름은 영어 소문자: {p}")
            continue
        if nm in seen:
            out.append(f"PLACES 이름이 겹친다: {nm}")
        seen.add(nm)
        if p[0] == "place":
            if not (6 <= len(p) <= 8 and num(p[2], -60, 72) and num(p[3], -180, 180) and num(p[4], 4, 15) and num(p[5], 1, 4) and (len(p) < 7 or num(p[6], 1, 2))):
                out.append(f"('place', 이름, 위도, 경도, z 4~15, n 1~4, mul 1~2) 꼴이 아니다: {p}")
        elif p[0] in ("town", "roads"):
            b = p[2] if len(p) == 3 else ()
            if not (isinstance(b, (tuple, list)) and len(b) == 4 and all(num(x, -180, 180) for x in b) and 0 < b[2] - b[0] <= .1 and 0 < b[3] - b[1] <= .1):
                out.append(f"('{p[0]}', 이름, (서, 남, 동, 북)) 꼴이고 한 변이 .1도까지: {p}")
        else:
            out.append(f"모르는 땅: {p}")
    if len(P) > 8:
        out.append(f"땅이 {len(P)}개 — 여덟까지")
    return out


def main() -> int:
    """python guard.py eps/<편> — 걸리는 것이 있으면 1"""
    with open(os.path.join(sys.argv[1], "scene.py"), encoding="utf-8") as f:
        c = f.read()
    e = problems(c)
    e = e or place_problems(places(c))
    print("\n".join("✗ " + x for x in e) or "✅ 그림만 그리는 코드다")
    return 1 if e else 0


if __name__ == "__main__":
    sys.exit(main())
