"""Runs one learner program exactly like the in-browser runner does, and (optionally)
records a line-by-line trace. Reads job.json from the current folder, prints JSON.

input() echoes what was "typed" (like a real terminal), so expected outputs in lessons
read naturally: "What is your name? Ada".
"""
import builtins
import io
import json
import sys
import traceback
import types

MAX_STEPS = 400


def rep(v):
    if isinstance(v, types.FunctionType):
        return f"function {v.__name__}()"
    if isinstance(v, type):
        return f"class {v.__name__}"
    if isinstance(v, types.ModuleType):
        return f"module {v.__name__}"
    if isinstance(v, io.IOBase):
        return "<open file>" if not v.closed else "<closed file>"
    try:
        r = repr(v)
    except Exception:
        r = "<?>"
    return r if len(r) <= 80 else r[:77] + "..."


def visible(d):
    out = {}
    for k, v in d.items():
        if k.startswith("__") or k.startswith("_pyweb"):
            continue
        if isinstance(v, types.ModuleType) and k in sys.modules and False:
            continue
        out[k] = rep(v)
    return out


def main():
    job = json.load(open(sys.argv[1], encoding="utf-8"))
    src, stdin, files, want_trace = job["src"], list(job["stdin"]), job.get("files") or {}, job.get("trace")
    for name, text in files.items():
        with open(name, "w", encoding="utf-8") as f:
            f.write(text)
    sys.path.insert(0, ".")

    buf = io.StringIO()
    real_stdout = sys.stdout

    def _input(prompt=""):
        buf.write(str(prompt))
        if not stdin:
            buf.write("\n")
            raise EOFError("The program asked for input, but there are no more input lines.")
        v = stdin.pop(0)
        buf.write(v + "\n")
        return v

    builtins.input = _input
    steps = []
    truncated = [False]

    def snap(frame, **extra):
        if len(steps) >= MAX_STEPS:
            truncated[0] = True
            return
        s = {"l": frame.f_lineno, "g": visible(frame.f_globals), "o": buf.getvalue()}
        if frame.f_code.co_name != "<module>":
            s["f"] = frame.f_code.co_name
            s["loc"] = visible(frame.f_locals)
        s.update(extra)
        steps.append(s)

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "main.py":
            return None
        if event == "line":
            snap(frame)
        elif event == "return" and frame.f_code.co_name != "<module>":
            if frame.f_code.co_name.startswith("<"):
                return tracer
            snap(frame, ev=f"{frame.f_code.co_name}() is finished and returns {rep(arg)}")
        return tracer

    g = {"__name__": "__main__", "__file__": "main.py", "__builtins__": builtins}
    error, etype = "", None
    sys.stdout = buf
    sys.stderr_saved = sys.stderr
    err_buf = io.StringIO()
    sys.stderr = err_buf
    try:
        code = compile(src, "main.py", "exec")
        if want_trace:
            sys.settrace(tracer)
        exec(code, g)
    except SystemExit:
        pass
    except SyntaxError as e:
        sys.settrace(None)
        etype = type(e).__name__
        error = "".join(traceback.format_exception(type(e), e, None))
    except BaseException as e:
        sys.settrace(None)
        etype = type(e).__name__
        tb = e.__traceback__
        while tb is not None and tb.tb_frame.f_code.co_filename != "main.py":
            tb = tb.tb_next
        error = "".join(traceback.format_exception(type(e), e, tb))
    finally:
        sys.settrace(None)
        sys.stdout = real_stdout
        sys.stderr = sys.stderr_saved

    result = {"output": buf.getvalue() + err_buf.getvalue(), "error": error, "error_type": etype}
    if want_trace:
        last_line = steps[-1]["l"] if steps else 1
        final = {"l": last_line, "g": visible(g), "o": buf.getvalue() + (error if error else ""), "done": True}
        if truncated[0]:
            final["ev"] = f"(The trace shows the first {MAX_STEPS} steps only.)"
        steps.append(final)
        result["steps"] = steps
    real_stdout.write(json.dumps(result))


main()
