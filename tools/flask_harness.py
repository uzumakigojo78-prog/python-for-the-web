"""Runs one Flask lesson app the same way the in-browser Flask lab does, and sends it
the lesson's scripted requests through Flask's test client. Reads job.json from the
current folder and prints JSON. Run it with the project venv (.venv), which has Flask.

job.json: {"src": "...app.py...", "files": {"templates/index.html": "..."},
           "requests": [{"method": "GET", "path": "/", "data": {...},
                         "expect": {"status": 200, "contains": "Hello"}}]}
"""
import importlib
import io
import json
import os
import sys
import traceback


def main():
    job = json.load(open(sys.argv[1], encoding="utf-8"))
    root = os.getcwd()
    for name, text in (job.get("files") or {}).items():
        d = os.path.dirname(name)
        if d:
            os.makedirs(d, exist_ok=True)
        with open(name, "w", encoding="utf-8") as f:
            f.write(text)
    with open("app.py", "w", encoding="utf-8") as f:
        f.write(job["src"])
    sys.path.insert(0, root)

    import flask
    flask.Flask.run = lambda self, *a, **k: print("(app.run() skipped)")

    out = io.StringIO()
    real = sys.stdout
    sys.stdout = out
    result = {"start_error": "", "responses": []}
    try:
        try:
            mod = importlib.import_module("app")
        except BaseException as e:
            result["start_error"] = "".join(traceback.format_exception(type(e), e, e.__traceback__)).replace(root + os.sep, "")
            return result
        app = next((v for v in vars(mod).values() if isinstance(v, flask.Flask)), None)
        if app is None:
            result["start_error"] = "No Flask app object found in app.py"
            return result
        app.config["PROPAGATE_EXCEPTIONS"] = True
        client = app.test_client()
        for req in job.get("requests") or [{"method": "GET", "path": "/"}]:
            m, path = req.get("method", "GET"), req.get("path", "/")
            entry = {"method": m, "path": path, "expect": req.get("expect") or {}}
            try:
                kw = {"json": req["json"]} if "json" in req else {"data": req.get("data")}
                if "body" in req:  # raw text, for example broken JSON
                    kw = {"data": req["body"], "content_type": req.get("type", "application/json")}
                r = client.open(path, method=m, follow_redirects=bool(req.get("follow")), headers=req.get("headers"), **kw)
                entry.update(status=r.status, code=r.status_code, body=r.get_data(as_text=True),
                             location=r.headers.get("Location") or "", error="")
            except BaseException as e:
                entry.update(status="500", code=500, body="", location="",
                             error="".join(traceback.format_exception(type(e), e, e.__traceback__)).replace(root + os.sep, ""))
            result["responses"].append(entry)
        return result
    finally:
        sys.stdout = real
        result["stdout"] = out.getvalue()


print(json.dumps(main()))
