"""Unpack the pure-Python wheels in wheels/*.whl into JSON bundles the Flask lab can load
where PyPI is unreachable (for example on a sandboxed host that cannot serve .whl files).

    .venv/Scripts/python -m pip download --no-deps --only-binary :all: -d wheels \
        flask==3.1.3 werkzeug==3.1.9 jinja2==3.1.6 itsdangerous==2.2.0 click==8.1.8 blinker==1.9.0 flask-sqlalchemy==3.1.1
    python tools/bundle_wheels.py

Writes wheels/flask.json and wheels/flask-sqlalchemy.json: {"files": {path: text}}.
Binary files (a few debugger icons in Werkzeug) are skipped; the lab never uses them.
"""
import json, zipfile, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
W = ROOT / "wheels"

def bundle(wheels, out):
    files, skipped = {}, []
    for whl in wheels:
        with zipfile.ZipFile(whl) as z:
            for name in z.namelist():
                if name.endswith("/") or name.endswith("RECORD"):
                    continue
                try:
                    files[name] = z.read(name).decode("utf-8")
                except UnicodeDecodeError:
                    skipped.append(name)
    (W / out).write_text(json.dumps({"files": files}, separators=(",", ":")), encoding="utf-8")
    print(f"{out}: {len(files)} files, skipped {skipped}")

whls = sorted(W.glob("*.whl"))
sqla = [w for w in whls if w.name.startswith("flask_sqlalchemy")]
bundle([w for w in whls if w not in sqla], "flask.json")
bundle(sqla, "flask-sqlalchemy.json")
