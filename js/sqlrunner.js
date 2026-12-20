/* SQL playground: runs SQL against a real SQLite database inside the browser
   (Pyodide's sqlite3), statement by statement, and prints each result as a text table.

   Lesson data: a code object with lang 'sql' and run: true.
     setup: 'CREATE TABLE ...; INSERT ...;'   (optional, hidden: runs first, e.g. sample data)
   The checker (tools/check.py) extracts SQL_PY below and runs the very same code locally,
   so `output` in a lesson must match exactly what this prints. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ---- SQL_PY START (shared with tools/check.py; keep it plain Python) ----
  const SQL_PY = `
import sqlite3

def _sql_cell(v):
    if v is None:
        return 'NULL'
    return str(v)

def _sql_table(cols, rows):
    cells = [[_sql_cell(v) for v in r] for r in rows]
    widths = [max([len(c)] + [len(r[i]) for r in cells]) for i, c in enumerate(cols)]
    line = lambda vals: ' | '.join(v.ljust(widths[i]) for i, v in enumerate(vals)).rstrip()
    out = [line(cols), '-+-'.join('-' * w for w in widths)]
    out += [line(r) for r in cells]
    out.append(f"({len(rows)} row{'s' if len(rows) != 1 else ''})")
    return '\\n'.join(out)

def run_sql(script, setup=''):
    """Returns (results_text, error_text). Statements before an error still show their results."""
    con = sqlite3.connect(':memory:')
    con.execute('PRAGMA foreign_keys = ON')
    results = []
    try:
        if setup:
            con.executescript(setup)
        buf = ''
        for line in script.splitlines(True):
            buf += line
            if not sqlite3.complete_statement(buf):
                continue
            stmt, buf = buf.strip(), ''
            body = '\\n'.join(l for l in stmt.splitlines() if not l.strip().startswith('--')).strip()
            if not body or body == ';':
                continue
            cur = con.execute(body)
            if cur.description:
                results.append(_sql_table([d[0] for d in cur.description], cur.fetchall()))
            else:
                word = body.split(None, 1)[0].upper()
                if word in ('INSERT', 'UPDATE', 'DELETE', 'REPLACE'):
                    n = cur.rowcount
                    results.append(f"{word}: {n} row{'s' if n != 1 else ''} changed")
                else:
                    results.append(f"{word}: done")
        if any(l.strip() and not l.strip().startswith('--') for l in buf.splitlines()):
            raise sqlite3.OperationalError('incomplete input: is a semicolon (;) missing at the end of a statement?')
        con.commit()
        return '\\n\\n'.join(results), ''
    except sqlite3.Error as e:
        return '\\n\\n'.join(results), f'sqlite3.{type(e).__name__}: {e}'
`;
  // ---- SQL_PY END ----

  let ready = null;
  async function ensure(onStatus) {
    const py = await window.PyRunner.load(onStatus);
    if (!ready) {
      ready = (async () => {
        onStatus && onStatus('Loading SQLite…');
        await py.loadPackage('sqlite3', { messageCallback: () => {} });
        py.runPython(SQL_PY);
        return py;
      })().catch(e => { ready = null; throw e; });
    }
    return ready;
  }

  const BOXES = {};
  let n = 0;
  function render(code, title) {
    const id = 'sq' + (++n);
    BOXES[id] = code;
    return `<div class="runner sqlbox" id="${id}">
      <div class="runner-head"><span>${esc(title || 'Run the SQL')}</span><small>A real SQLite database in your browser. It starts fresh every time you press Run.</small></div>
      <div class="editor-wrap"><pre aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL editor. Press Escape, then Tab, to leave the editor.">${esc(code.src.replace(/\n$/, ''))}</textarea></div>
      <div class="runner-bar"><button class="btn small" type="button" data-run>Run SQL</button><button class="btn small secondary" type="button" data-reset>Reset code</button><span class="runner-status" aria-live="polite"></span></div>
      ${code.setup ? `<details class="lab-raw"><summary>Show the sample data that is loaded first</summary><pre class="lab-raw-text">${esc(code.setup.trim())}</pre></details>` : ''}
      <pre class="runner-out" aria-live="polite" aria-label="SQL results"><span class="muted">Results appear here: one table for each SELECT.</span></pre>
    </div>`;
  }

  function mount(el) {
    const code = BOXES[el.id];
    const ta = el.querySelector('textarea'), hl = el.querySelector('.editor-wrap pre code');
    const out = el.querySelector('.runner-out'), status = el.querySelector('.runner-status');
    const sync = () => {
      hl.innerHTML = window.Highlight.highlightLines(ta.value, 'sql').join('\n') + '\n';
      ta.style.height = 'auto'; ta.style.height = Math.max(140, ta.value.split('\n').length * 23 + 30) + 'px';
    };
    let escPressed = false;
    ta.addEventListener('input', sync);
    ta.addEventListener('keydown', e => {
      if (e.key === 'Escape') { escPressed = true; return; }
      if (e.key === 'Tab' && !escPressed && !e.shiftKey) { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); sync(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
      escPressed = false;
    });
    el.querySelector('[data-reset]').addEventListener('click', () => { ta.value = code.src.replace(/\n$/, ''); sync(); });
    async function run() {
      const btn = el.querySelector('[data-run]'); btn.disabled = true;
      try {
        const py = await ensure(m => (status.textContent = m));
        const fn = py.globals.get('run_sql');
        let res; try { const r = fn(ta.value, code.setup || ''); res = r.toJs(); r.destroy(); } finally { fn.destroy(); }
        const [text, err] = res;
        out.innerHTML = '';
        if (text) { const s = document.createElement('span'); s.textContent = text + '\n'; out.appendChild(s); }
        if (err) { const s = document.createElement('span'); s.className = 'err'; s.textContent = (text ? '\n' : '') + err + '\n'; out.appendChild(s); }
        if (!text && !err) out.innerHTML = '<span class="muted">(The SQL ran and returned nothing to show.)</span>';
        status.textContent = err ? 'Stopped at an error. The statements before it did run.' : 'Finished.';
      } catch (e) {
        out.innerHTML = `<span class="err">${esc(e.message || String(e))}</span>`; status.textContent = '';
      } finally { btn.disabled = false; }
    }
    el.querySelector('[data-run]').addEventListener('click', run);
    sync();
  }

  window.SqlRunner = { render, mount };
})();
