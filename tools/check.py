"""Content checker and trace builder for "Python for the Web, from Zero".

Usage:
    python tools/check.py              check every lesson, then write js/traces.js
    python tools/check.py m2-3 m2-4    check only these lessons (traces not written)

What it checks:
  * every lesson file parses and loads
  * every Python example runs with real Python; `output` matches exactly
  * project / exercise solutions run (and match their `output` when given)
  * each "common mistake" raises the error type named on its error's last line
    (dotted names such as json.decoder.JSONDecodeError are accepted)
  * JavaScript code (main, project, exercise starter/solution, mistakes' fixed
    code) passes `node --check`; mistakes' own code may be broken on purpose
  * live previews: css/javascript previews have previewWith; html previews get a
    light sanity check (unclosed common tags, <img> without alt)
  * no "just" / "simply" anywhere in lesson text
  * every [[glossary]] link points at a real glossary entry
  * every non-blank line of each main code example has a note
  * required lesson fields are present; quizzes have 3-5 questions with an
    explanation for every option
It also traces each `code.trace` example line by line (like Python Tutor) and
writes the steps to js/traces.js for the step-through visualizer.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HARNESS = Path(__file__).resolve().parent / "harness.py"
REQUIRED = ["goal", "analogy", "explain", "code", "walkthrough", "mistakes", "exercise", "quiz", "recap"]
BANNED = re.compile(r"\b(just|simply)\b", re.I)
GLOSS = re.compile(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]")
PROMPT = re.compile(r"^(\([\w.-]+\) )?(\$|PS [^>]*>|>>>)(?: |$)")   # same as PROMPT in js/app.js
CODE_SPAN = re.compile(r"`[^`\n]*`")
EXC_LINE = re.compile(r"^((?:[A-Za-z_]\w*\.)*[A-Za-z_]\w*(?:Error|Exception|Interrupt|Exit|Iteration))\b")
HTML_PAIRS = ["div", "p", "form", "ul", "li", "section"]
MD_KEYS = {"md", "explain", "walkthrough", "fix", "solutionMd", "analogy", "goal", "recap", "q", "h", "title", "options", "hints"}


def load():
    res = subprocess.run(["node", str(ROOT / "tools" / "extract.js")], capture_output=True, text=True, encoding="utf-8")
    if res.returncode:
        sys.exit("extract.js failed:\n" + res.stderr)
    return json.loads(res.stdout)


def run_job(job: dict, workdir: Path) -> dict:
    if workdir.exists():
        shutil.rmtree(workdir)
    workdir.mkdir(parents=True)
    (workdir / "job.json").write_text(json.dumps(job), encoding="utf-8")
    try:
        res = subprocess.run([sys.executable, "-I", str(HARNESS), "job.json"], cwd=workdir, capture_output=True,
                             text=True, encoding="utf-8", timeout=20)
    except subprocess.TimeoutExpired:
        return {"output": "", "error": "TIMEOUT (program did not finish in 20 s)", "error_type": "Timeout"}
    if res.returncode != 0:
        return {"output": "", "error": "HARNESS CRASH: " + res.stderr[-800:], "error_type": "HarnessCrash"}
    return json.loads(res.stdout)


def strings(obj):
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for v in obj.values():
            yield from strings(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from strings(v)


def norm(s: str) -> str:
    return "\n".join(line.rstrip() for line in s.replace("\r\n", "\n").strip("\n").split("\n"))


def js_syntax(src: str, workdir: Path) -> str | None:
    """Return node's syntax-error message for this JavaScript, or None if it parses."""
    workdir.mkdir(parents=True, exist_ok=True)
    f = workdir / "snippet.js"
    f.write_text(src, encoding="utf-8")
    try:
        res = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True, encoding="utf-8", timeout=20)
    except subprocess.TimeoutExpired:
        return "node --check timed out"
    if res.returncode == 0:
        return None
    lines = [ln for ln in res.stderr.replace(str(f), "line").splitlines() if ln.strip()]
    msg = next((ln for ln in lines if re.match(r"^\w*Error\b", ln)), lines[-1] if lines else "syntax error")
    where = next((ln.strip() for ln in lines if re.match(r"^line:\d+", ln.strip())), "")
    return (msg + (f" ({where})" if where else "")).strip()


def html_sanity(src: str) -> list[str]:
    """Light checks for an HTML preview: unclosed common tags and images without alt text."""
    out = []
    body = re.sub(r"<!--[\s\S]*?-->", "", src)
    body = re.sub(r"<(script|style)\b[\s\S]*?</\1\s*>", "", body, flags=re.I)
    for tag in HTML_PAIRS:
        opens = len(re.findall(rf"<{tag}(?=[\s>/])", body, re.I))
        closes = len(re.findall(rf"</{tag}\s*>", body, re.I))
        if opens != closes:
            out.append(f"<{tag}> opened {opens} time(s) but closed {closes} time(s)")
    for m in re.finditer(r"<img\b[^>]*>", body, re.I):
        if not re.search(r"\salt\s*=", m.group(0), re.I):
            out.append(f"<img> without alt text: {m.group(0)[:60]}")
    return out


def main(argv):
    only = set(a for a in argv if not a.startswith("-"))
    data = load()
    problems, warnings = [], []
    for f in data["failed"]:
        problems.append(f"[load] {f['file']} failed to parse: {f['error']}")
    if data["missing"]:
        warnings.append("[load] not written yet: " + ", ".join(data["missing"]))
    glossary = set(data["glossary"])
    lessons = data["lessons"]
    order = [lid for m in data["course"]["modules"] for lid, _ in m["lessons"] if lid in lessons]
    traces = {}
    tmp = Path(tempfile.mkdtemp(prefix="pyweb-check-"))
    counts = {"lessons": 0, "py_runs": 0, "js_checks": 0}

    for lid in order:
        if only and lid not in only:
            continue
        L = lessons[lid]
        counts["lessons"] += 1
        P = lambda msg: problems.append(f"[{lid}] {msg}")
        W = lambda msg: warnings.append(f"[{lid}] {msg}")

        for key in REQUIRED:
            if not L.get(key):
                P(f"missing field: {key}")
        if lid.startswith("m2-") and not L.get("project"):
            P("Module 2 lessons need a mini-project")

        for s in strings(L):
            for m in BANNED.finditer(s):
                ctx = s[max(0, m.start() - 40): m.end() + 40].replace("\n", " ")
                P(f'banned word "{m.group(0)}": …{ctx}…')
            for m in GLOSS.finditer(s):
                key = (m.group(2) or m.group(1)).strip().lower()
                if key not in glossary:
                    P(f"unknown glossary key [[{m.group(0)[2:-2]}]]")

        # markdown pitfalls: an odd number of backticks in a paragraph breaks every code span after it,
        # and [[term]] inside `code` is shown literally instead of as a glossary link
        def md_strings(obj, key=None):
            if isinstance(obj, str):
                if key in MD_KEYS:
                    yield obj
            elif isinstance(obj, dict):
                for k, v in obj.items():
                    yield from md_strings(v, k if k in MD_KEYS else key if key in MD_KEYS and k not in ("src", "error", "output") else k)
            elif isinstance(obj, list):
                for v in obj:
                    yield from md_strings(v, key)
        for s in md_strings(L):
            body = re.sub(r"```[\s\S]*?```", "", s)
            for par in re.split(r"\n\s*\n", body):
                if par.count("`") % 2:
                    W("odd number of backticks (a stray ` breaks inline code): " + par.strip()[:80].replace("\n", " "))
            for m in CODE_SPAN.finditer(body):
                if "[[" in m.group(0):
                    W(f"glossary link inside backticks is shown literally: {m.group(0)}")

        quiz = L.get("quiz") or []
        if not 3 <= len(quiz) <= 5:
            P(f"quiz has {len(quiz)} questions (need 3-5)")
        for qi, q in enumerate(quiz):
            opts = q.get("options") or []
            if not isinstance(q.get("answer"), int) or not 0 <= q["answer"] < len(opts):
                P(f"quiz q{qi + 1}: answer index invalid")
            for oi, o in enumerate(opts):
                if not (isinstance(o, list) and len(o) == 2 and o[1].strip()):
                    P(f"quiz q{qi + 1} option {oi + 1}: needs [text, explanation]")

        codes = L.get("code")
        codes = codes if isinstance(codes, list) else [codes] if codes else []
        for c in codes:
            notes = c.get("notes") or {}
            for n, line in enumerate(c.get("src", "").rstrip("\n").split("\n"), 1):
                if line.strip() and str(n) not in notes and not line.strip().startswith("#") and c.get("lang") != "terminal":
                    W(f"code line {n} has no note: {line.strip()[:50]}")
                if c.get("lang") == "terminal" and PROMPT.match(line) and PROMPT.sub("", line).strip() and str(n) not in notes:
                    W(f"terminal command on line {n} has no note")

        def check_sql(label, code, expected=None, expect_error=None):
            """SQL lessons: run the same run_sql() the browser uses (extracted from js/sqlrunner.js)."""
            m = re.search(r"const SQL_PY = `(.*?)`;", (ROOT / "js" / "sqlrunner.js").read_text(encoding="utf-8"), re.S)
            sql_py = m.group(1).replace("\\\\", "\\")
            counts["py_runs"] += 1
            wd = tmp / f"{lid}-{label}"
            if wd.exists():
                shutil.rmtree(wd)
            wd.mkdir(parents=True)
            (wd / "job.json").write_text(json.dumps({"src": code["src"], "setup": code.get("setup") or ""}), encoding="utf-8")
            (wd / "sqljob.py").write_text(sql_py + "\nimport json\nj = json.load(open('job.json', encoding='utf-8'))\n"
                                          "print(json.dumps(run_sql(j['src'], j['setup'])))\n", encoding="utf-8")
            res = subprocess.run([sys.executable, "-I", "sqljob.py"], cwd=wd, capture_output=True, text=True, encoding="utf-8", timeout=20)
            if res.returncode:
                P(f"{label}: SQL runner crashed\n      {res.stderr[-400:]}")
                return None
            text, err = json.loads(res.stdout)
            if expect_error:
                want = expect_error.strip().split("\n")[-1].split(":")[0].strip().rsplit(".", 1)[-1]
                if want not in err:
                    P(f"{label}: expected {want}, got {err or 'no error'}")
                elif expect_error.strip().split("\n")[-1].strip() != err.strip():
                    W(f"{label}: message differs\n      lesson: {expect_error.strip().splitlines()[-1].strip()}\n      sqlite: {err}")
                return text
            if err:
                P(f"{label}: SQL error\n      {err}")
            elif expected is not None and norm(text) != norm(expected):
                P(f"{label}: output mismatch\n--- expected ---\n{norm(expected)}\n--- actual ---\n{norm(text)}\n---")
            return text

        def check_flask(label, code, expect_error=None):
            """Flask lessons: run app.py with the project venv and send code['requests'] through the test client."""
            venv_py = ROOT / ".venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
            if not venv_py.exists():
                W(f"{label}: Flask example not run: create the venv first (python -m venv .venv; .venv pip install flask flask-sqlalchemy pytest)")
                return None
            counts["py_runs"] += 1
            wd = tmp / f"{lid}-{label}"
            if wd.exists():
                shutil.rmtree(wd)
            wd.mkdir(parents=True)
            (wd / "job.json").write_text(json.dumps({"src": code["src"], "files": code.get("files") or {},
                                                     "requests": code.get("requests") or []}), encoding="utf-8")
            try:
                res = subprocess.run([str(venv_py), "-I", str(ROOT / "tools" / "flask_harness.py"), "job.json"], cwd=wd,
                                     capture_output=True, text=True, encoding="utf-8", timeout=30)
                r = json.loads(res.stdout)
            except Exception as e:  # noqa: BLE001
                P(f"{label}: Flask harness failed: {e} {getattr(res, 'stderr', '')[-500:] if 'res' in dir() else ''}")
                return None
            errors = [r["start_error"]] if r["start_error"] else [x["error"] for x in r["responses"] if x.get("error")]
            if expect_error:
                want = expect_error.strip().split("\n")[-1].split(":")[0].strip().rsplit(".", 1)[-1]
                if not any(want in e for e in errors):
                    P(f"{label}: expected the app to raise {want}, but it did not\n      {(errors or ['(no error)'])[0].strip()[-300:]}")
                return r
            if r["start_error"]:
                P(f"{label}: app.py failed to start\n      {r['start_error'].strip()[-400:]}")
                return r
            for x in r["responses"]:
                exp = x.get("expect") or {}
                tag = f"{label}: {x['method']} {x['path']}"
                if x.get("error"):
                    P(f"{tag} raised an error\n      {x['error'].strip()[-400:]}")
                    continue
                if "status" in exp and x["code"] != exp["status"]:
                    P(f"{tag}: expected status {exp['status']}, got {x['status']}")
                elif "status" not in exp and x["code"] >= 500:
                    P(f"{tag}: server error {x['status']}")
                for needle in ([exp["contains"]] if isinstance(exp.get("contains"), str) else exp.get("contains") or []):
                    if needle not in x["body"]:
                        P(f"{tag}: response does not contain {needle!r}\n      body starts: {x['body'][:200]!r}")
                if "json" in exp:
                    try:
                        got_json = json.loads(x["body"])
                    except ValueError:
                        got_json = f"(not JSON) {x['body'][:200]}"
                    if got_json != exp["json"]:
                        P(f"{tag}: expected JSON {exp['json']!r}, got {got_json!r}")
                if exp.get("location") and exp["location"] not in x.get("location", ""):
                    P(f"{tag}: expected redirect to {exp['location']!r}, got {x.get('location')!r}")
            if not code.get("requests"):
                W(f"{label}: Flask example has no `requests`; only GET / was checked")
            return r

        def check_run(label, code, expected=None, expect_error=None, trace=False):
            if code and code.get("lang") == "sql" and code.get("test") is not False and (code.get("run") or expect_error or expected is not None):
                return check_sql(label, code, expected, expect_error)
            if not code or code.get("lang") != "python" or code.get("test") is False:
                return None
            if code.get("flask"):
                return check_flask(label, code, expect_error=expect_error)
            counts["py_runs"] += 1
            job = {"src": code["src"], "stdin": code.get("stdin") or [], "files": code.get("files") or {},
                   "trace": trace}
            r = run_job(job, tmp / f"{lid}-{label}")
            if expect_error:
                want = expect_error.strip().split("\n")[-1].split(":")[0].strip()
                got = r.get("error_type")
                if got != want.rsplit(".", 1)[-1]:
                    P(f"{label}: expected {want}, got {got or 'no error'}\n      {(r.get('error') or '').strip()[-300:]}")
                else:
                    want_last = expect_error.strip().split("\n")[-1].strip()
                    got_lines = [ln.strip() for ln in (r.get("error") or "").strip().split("\n")]
                    got_last = next((ln for ln in reversed(got_lines) if re.match(rf"^(\w+\.)*{re.escape(got)}\b", ln)),
                                    got_lines[-1] if got_lines else "")
                    if want_last != got_last:
                        W(f"{label}: message differs\n      lesson: {want_last}\n      python: {got_last}")
                return r
            if r.get("error_type"):
                P(f"{label}: crashed with {r['error_type']}\n      {r['error'].strip()[-400:]}")
            elif expected is not None and norm(r["output"]) != norm(expected):
                P(f"{label}: output mismatch\n--- expected ---\n{norm(expected)}\n--- actual ---\n{norm(r['output'])}\n---")
            return r

        for ci, c in enumerate(codes):
            r = check_run(f"code{ci}", c, L.get("output") if ci == 0 else None, trace=bool(c.get("trace")))
            if r and c.get("trace"):
                if r.get("steps"):
                    traces[lid] = {"steps": r["steps"]}
                    if len(r["steps"]) > 250:
                        W(f"trace has {len(r['steps'])} steps; consider a shorter example")
        for si, s in enumerate(L.get("sections") or []):
            sc = s.get("code") or {}
            if sc.get("flask") or sc.get("run") or sc.get("test"):
                check_run(f"section{si + 1}", sc, sc.get("output"))
        for mi, m in enumerate(L.get("mistakes") or []):
            mc, err = m.get("code") or {}, (m.get("error") or "").strip()
            if mc.get("lang") in ("python", "sql") and EXC_LINE.match(err.split("\n")[-1].strip()):
                check_run(f"mistake{mi + 1}", m["code"], expect_error=m["error"])
            if m.get("fixed"):
                check_run(f"mistake{mi + 1}-fixed", m["fixed"])
        # JavaScript syntax (not mistakes' own code: that may be broken on purpose) and live previews
        web = [(f"code{ci}", c) for ci, c in enumerate(codes)]
        if L.get("project"):
            web.append(("project", L["project"].get("code")))
        if L.get("exercise"):
            web += [("exercise-starter", L["exercise"].get("starter")), ("exercise-solution", L["exercise"].get("solution"))]
        web += [(f"mistake{mi + 1}-fixed", m.get("fixed")) for mi, m in enumerate(L.get("mistakes") or [])]
        for label, c in web:
            if not isinstance(c, dict):
                continue
            lang = c.get("lang")
            if lang == "javascript" and c.get("test") is not False:
                counts["js_checks"] += 1
                err = js_syntax(c.get("src", ""), tmp / f"{lid}-{label}-js")
                if err:
                    P(f"{label}: JavaScript syntax error: {err}")
            if c.get("preview"):
                if lang in ("css", "javascript") and not c.get("previewWith"):
                    P(f"{label}: preview: true with lang {lang} needs previewWith (the HTML it applies to)")
                if lang == "html":
                    for w in html_sanity(c.get("src", "")):
                        W(f"{label}: HTML preview: {w}")
                if lang == "css" and c.get("previewWith"):
                    for w in html_sanity(c["previewWith"]):
                        W(f"{label}: previewWith HTML: {w}")
                if lang == "javascript" and c.get("previewWith"):
                    for w in html_sanity(c["previewWith"]):
                        W(f"{label}: previewWith HTML: {w}")
                if lang not in ("html", "css", "javascript"):
                    W(f"{label}: preview: true only works for html, css or javascript (lang is {lang})")

        if L.get("project"):
            check_run("project", L["project"].get("code"), L["project"].get("output"))
        if L.get("exercise"):
            E = L["exercise"]
            check_run("exercise-solution", E.get("solution"), E.get("output"))

    shutil.rmtree(tmp, ignore_errors=True)

    if not only:
        out = ROOT / "js" / "traces.js"
        out.write_text("/* Generated by tools/check.py: real line-by-line traces of each lesson's main example. */\n"
                       "window.TRACES = " + json.dumps(traces, ensure_ascii=False, separators=(",", ":")) + ";\n",
                       encoding="utf-8")
        print(f"Wrote {out.relative_to(ROOT)} with traces for {len(traces)} lessons.")

    for w in warnings:
        print("WARN ", w)
    for p in problems:
        print("FAIL ", p)
    print(f"\nChecked {counts['lessons']} lessons, ran {counts['py_runs']} Python programs, "
          f"checked {counts['js_checks']} JavaScript snippets: "
          f"{len(problems)} problems, {len(warnings)} warnings.")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
