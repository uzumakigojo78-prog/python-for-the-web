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

  window.PyRunner = { load, run, isLoaded: () => !!loading };
})();
