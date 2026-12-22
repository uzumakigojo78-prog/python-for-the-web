/* Runs Python in the browser with Pyodide (Python compiled to WebAssembly).
   Pyodide is loaded lazily, the first time a learner presses Run. */
(function () {
  'use strict';
  const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
  let loading = null;

  // Python helper that runs learner code the way a terminal would:
  // input() reads from the "Input" box and echoes what was typed,
  // tracebacks hide Pyodide's own internals, and runaway loops are stopped.
  const HELPER = `
import sys, builtins, traceback, os, linecache

class _TooLong(Exception):
    pass

def _print_learner_traceback(e, extra_files):
    # Show only the learner's own frames (main.py and their helper files), with source lines and ^^^ markers,
    # exactly like a terminal would. Frames from this helper (for example input()) are hidden.
    mine = lambda f: f.filename == 'main.py' or os.path.basename(f.filename) in extra_files
    frames = traceback.extract_tb(e.__traceback__)
    kept = [f for f in frames if mine(f)]
    if len(kept) == len(frames) or not kept:
        tb = e.__traceback__
        while tb is not None and not mine(traceback.extract_tb(tb, limit=1)[0]):
            tb = tb.tb_next
        traceback.print_exception(type(e), e, tb)
        return
    sys.stderr.write('Traceback (most recent call last):\\n')
    sys.stderr.write(''.join(traceback.StackSummary.from_list(kept).format()))
    sys.stderr.write(''.join(traceback.format_exception_only(type(e), e)))

def _run_learner_code(src, stdin_lines, extra_files):
    os.chdir('/home/pyodide')
    # main.py is never written to disk, so tell linecache its text: tracebacks then show the failing line.
    lines_ = src.splitlines(True)
    if lines_ and not lines_[-1].endswith('\\n'):
        lines_[-1] += '\\n'          # linecache does the same for real files
    linecache.cache['main.py'] = (len(src), None, lines_, 'main.py')
    for name, text in extra_files.items():
        with open(name, 'w', encoding='utf-8') as f:
            f.write(text)
    for mod in list(extra_files):
        sys.modules.pop(mod[:-3], None)
    lines = list(stdin_lines)
    def _input(prompt=''):
        print(prompt, end='')
        if not lines:
            print()
            raise EOFError('The program asked for input, but the Input box has no more lines. Add a line to the Input box and run again.')
        value = lines.pop(0)
        print(value)
        return value
    builtins.input = _input
    steps = [0]
    def _guard(frame, event, arg):
        if event == 'line':
            steps[0] += 1
            if steps[0] > 2_000_000:
                raise _TooLong()
        return _guard
    g = {'__name__': '__main__', '__file__': 'main.py'}
    try:
        code = compile(src, 'main.py', 'exec')
        sys.settrace(_guard)
        exec(code, g)
    except SystemExit:
        pass
    except _TooLong:
        print('\\nStopped: the program ran for a very long time. Is there a loop that never ends?', file=sys.stderr)
    except SyntaxError as e:
        traceback.print_exception(type(e), e, None)
    except BaseException as e:
        _print_learner_traceback(e, extra_files)
    finally:
        sys.settrace(None)
        sys.stdout.flush()
        sys.stderr.flush()
`;

  // Python helper that runs the learner's tests with real pytest (code objects with run: { pytest: true, ... }).
  // Every run starts from an empty folder and with none of the learner's old modules loaded, like a new
  // "python -m pytest" in a terminal. Afterwards everything is put back, so the other runners notice nothing.
  const PYTEST_HELPER = `
import sys, os, io, shlex, shutil, builtins, importlib, linecache, glob

_real_input = builtins.input

def _run_learner_tests(files, args, columns):
    import pytest
    root = '/home/pyodide/pytest-run'
    files = dict(files)
    old_cwd, old_path, old_input = os.getcwd(), list(sys.path), builtins.input
    old_env, old_bytecode = dict(os.environ), sys.dont_write_bytecode
    names = {f[:-3].replace('/', '.') for f in files if f.endswith('.py')}
    def mine(name, mod):
        return name in names or str(getattr(mod, '__file__', None) or '').startswith('/home/pyodide/')
    old_mods = {n: m for n, m in list(sys.modules.items()) if mine(n, m)}
    for n in old_mods:
        del sys.modules[n]
    os.chdir('/')
    shutil.rmtree(root, ignore_errors=True)
    # Flask puts the instance folder (the SQLite file) here in Pyodide, outside the project folder.
    for d in glob.glob('/var/*-instance'):
        shutil.rmtree(d, ignore_errors=True)
    os.makedirs(root)
    os.chdir(root)
    for name, text in files.items():
        if os.path.dirname(name):
            os.makedirs(os.path.dirname(name), exist_ok=True)
        with open(name, 'w', encoding='utf-8') as f:
            f.write(text)
    importlib.invalidate_caches()
    linecache.clearcache()

    # A loop that never ends would freeze the page, so the lines of the learner's own files are counted.
    steps = [0]
    def guard(frame, event, arg):
        if not frame.f_code.co_filename.startswith(root):
            return None
        if event == 'line':
            steps[0] += 1
            if steps[0] > 2_000_000:
                sys.settrace(None)
                pytest.exit('Stopped: the tests ran for a very long time. Is there a loop that never ends?', returncode=2)
        return guard

    class Counter:
        counts = {}
        def pytest_terminal_summary(self, terminalreporter):
            stats = terminalreporter.stats
            self.counts = {k: len(stats.get(k, [])) for k in ('passed', 'failed', 'error', 'skipped')}
    counter = Counter()
    out = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    try:
        sys.path.insert(0, root)
        sys.dont_write_bytecode = True
        builtins.input = _real_input
        os.environ['COLUMNS'] = str(int(columns))
        sys.stdout = sys.stderr = out
        sys.settrace(guard)
        # There are no file descriptors to capture and no crash signals in the browser: use the plain versions.
        code = int(pytest.main(['--capture=sys', '-p', 'no:faulthandler'] + shlex.split(args), plugins=[counter]))
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = old_out, old_err
        builtins.input, sys.dont_write_bytecode = old_input, old_bytecode
        os.environ.clear()
        os.environ.update(old_env)
        sys.path[:] = old_path
        for n, m in list(sys.modules.items()):
            if mine(n, m):
                del sys.modules[n]
        sys.modules.update(old_mods)
        os.chdir(old_cwd if os.path.isdir(old_cwd) else '/home/pyodide')
    return {'text': out.getvalue(), 'code': code, **counter.counts}
`;

  function load(onStatus) {
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        onStatus && onStatus('Downloading Python (about 10 MB, first time only)…');
        const s = document.createElement('script');
        s.src = PYODIDE_URL + 'pyodide.js';
        s.onload = async () => {
          try {
            onStatus && onStatus('Starting Python…');
            const py = await window.loadPyodide({ indexURL: PYODIDE_URL });
            py.runPython(HELPER);
            resolve(py);
          } catch (e) { reject(e); }
        };
        s.onerror = () => reject(new Error('Could not download Python. Check your internet connection and try again.'));
        document.head.appendChild(s);
      }).catch(e => { loading = null; throw e; });
    }
    return loading;
  }

  /** Run code; calls onOut(text, isError) for each chunk of output. */
  async function run(src, stdinLines, extraFiles, onOut, onStatus) {
    const py = await load(onStatus);
    try { await py.loadPackagesFromImports([src].concat(Object.values(extraFiles || {})).join('\n'), { messageCallback: () => {} }); } catch (e) { /* unknown imports surface as ModuleNotFoundError */ }
    onStatus && onStatus('Running…');
    py.setStdout({ batched: t => onOut(t + '\n', false) });
    py.setStderr({ batched: t => onOut(t + '\n', true) });
    const fn = py.globals.get('_run_learner_code');
    const lines = py.toPy(stdinLines || []);
    const files = py.toPy(extraFiles || {});
    try {
      fn(src, lines, files);
    } finally {
      lines.destroy(); files.destroy(); fn.destroy();
    }
  }

  let pytestReady = null;
  /** Run pytest on the learner's files ({ name: text }). args: extra options, such as '-v'.
      columns: how many characters wide the report is.
      Resolves to { text, code, passed, failed, error, skipped }. code is pytest's own exit code. */
  async function runPytest(files, args, onStatus, columns = 79) {
    const py = await load(onStatus);
    const quiet = { messageCallback: () => {} };
    if (!pytestReady) {
      onStatus && onStatus('Installing pytest into the in-browser Python (first time only)…');
      pytestReady = py.loadPackage(['pytest', 'packaging'], quiet).then(() => py.runPython(PYTEST_HELPER)).catch(e => { pytestReady = null; throw e; });
    }
    await pytestReady;
    const src = Object.entries(files).filter(([f]) => f.endsWith('.py')).map(([, t]) => t).join('\n');
    try { await py.loadPackagesFromImports(src, quiet); } catch (e) { /* a syntax error is reported by pytest itself */ }
    const has = name => py.runPython(`import importlib.util; importlib.util.find_spec('${name}') is not None`);
    if (/^\s*(from|import)\s+(flask|werkzeug)/m.test(src)) await window.FlaskLab.ensureFlask(onStatus);
    if (/\bflask_sqlalchemy\b/.test(src) && !has('flask_sqlalchemy')) {
      onStatus && onStatus('Installing Flask-SQLAlchemy (first time only)…');
      await py.loadPackage(['sqlalchemy'], quiet);
      const b = await fetch('wheels/flask-sqlalchemy.json').then(r => r.ok ? r.json() : null).catch(() => null);
      if (b) {
        const site = py.runPython('import site; site.getsitepackages()[0]');
        for (const [path, text] of Object.entries(b.files)) {
          const full = site + '/' + path;
          py.FS.mkdirTree(full.slice(0, full.lastIndexOf('/')));
          py.FS.writeFile(full, text);
        }
        py.runPython('import importlib; importlib.invalidate_caches()');
      } else {
        await py.loadPackage('micropip', quiet);
        await py.runPythonAsync("import micropip\nawait micropip.install('flask-sqlalchemy')");
      }
    }
    if (/\bwerkzeug\.security\b/.test(src)) {   // password hashing needs the full hashlib
      await py.loadPackage(['hashlib'], quiet);
      py.runPython('import importlib, hashlib; importlib.reload(hashlib); None');
    }
    onStatus && onStatus('Running your tests…');
    await new Promise(r => setTimeout(r, 30));   // let the page show the status before Python keeps it busy
    const fn = py.globals.get('_run_learner_tests'), pf = py.toPy(files);
    try { return fn(pf, args || '', columns).toJs({ dict_converter: Object.fromEntries }); } finally { pf.destroy(); fn.destroy(); }
  }

  window.PyRunner = { load, run, runPytest, isLoaded: () => !!loading };
})();
