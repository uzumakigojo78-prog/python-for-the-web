/* Flask lab: runs a learner's real Flask app inside the browser (Pyodide + micropip),
   with a tiny "browser" (address bar, rendered page, request log) that talks to it
   through Flask's own test client. Nothing is sent over the network except the one-time
   download of Python and Flask.

   Lesson data: a code object with lang 'python' and flask: true.
     files:    { 'templates/index.html': '...', 'static/style.css': '...' }  (extra files, editable)
     requests: [ { method: 'GET', path: '/' }, { method: 'POST', path: '/add', data: { item: 'milk' } },
                 { method: 'POST', path: '/api/items', json: { name: 'milk' } } ]
               (the first one is opened automatically; the checker sends all of them)
     api: true  shows PUT, PATCH, DELETE and a JSON body box in the practice browser
               (switched on by itself when a request uses json or one of those methods)
*/
(function () {
  'use strict';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const FLASK_PIN = 'flask==3.1.*';
  let flaskReady = null;
  let sqlaReady = null;
  let hashReady = null;

  const LAB_PY = `
import sys, os, shutil, builtins, traceback, importlib

def _lab_start(src, files):
    import flask
    root = '/home/pyodide/flasklab'
    # Leave the lab folder first: the folder you are in cannot be deleted, so a second run would fail.
    os.chdir('/')
    if os.path.isdir(root):
        shutil.rmtree(root)
    # Flask puts the instance folder here in Pyodide, outside the lab folder. Clear it so each run starts fresh.
    shutil.rmtree('/var/app-instance', ignore_errors=True)
    os.makedirs(root)
    os.chdir(root)
    for name, text in dict(files).items():
        d = os.path.dirname(name)
        if d:
            os.makedirs(d, exist_ok=True)
        with open(name, 'w', encoding='utf-8') as f:
            f.write(text)
    with open('app.py', 'w', encoding='utf-8') as f:
        f.write(src)
    for m in [m for m in list(sys.modules) if m == 'app' or m.endswith('.py')]:
        sys.modules.pop(m, None)
    for name in dict(files):
        if name.endswith('.py'):
            sys.modules.pop(name[:-3].replace('/', '.'), None)
    if root not in sys.path:
        sys.path.insert(0, root)
    importlib.invalidate_caches()
    def _no_run(self, *a, **k):
        print('(app.run() was skipped: in this practice area your app is already running. Use the address bar to visit pages.)')
    flask.Flask.run = _no_run
    global _lab_app, _lab_client
    _lab_app = None
    try:
        mod = importlib.import_module('app')
    except BaseException as e:
        tb = e.__traceback__
        while tb is not None and not tb.tb_frame.f_code.co_filename.startswith(root):
            tb = tb.tb_next
        traceback.print_exception(type(e), e, tb)
        return 'error'
    for v in vars(mod).values():
        if isinstance(v, flask.Flask):
            _lab_app = v
            break
    if _lab_app is None:
        print('No Flask app found. Create one with: app = Flask(__name__)', file=sys.stderr)
        return 'error'
    _lab_app.config['PROPAGATE_EXCEPTIONS'] = True
    _lab_client = _lab_app.test_client()
    return 'ok'

def _lab_request(method, path, data, body=None, headers=None):
    # data: form fields. body: raw text, sent as it is (JSON unless the headers name another type).
    kw = {'data': dict(data) if data else None}
    if body is not None:
        h = {k.lower(): v for k, v in dict(headers or {}).items()}
        kw = {'data': body, 'content_type': h.pop('content-type', 'text/plain'), 'headers': h}
    elif headers:
        kw['headers'] = dict(headers)
    try:
        r = _lab_client.open(path, method=method, follow_redirects=False, **kw)
    except BaseException as e:
        root = '/home/pyodide/flasklab'
        tb = e.__traceback__
        frames = [f for f in traceback.extract_tb(tb) if f.filename.startswith(root)]
        text = 'Traceback (most recent call last):\\n' + ''.join(traceback.StackSummary.from_list(frames).format()) + ''.join(traceback.format_exception_only(type(e), e))
        text = text.replace(root + '/', '')
        return {'status': '500 INTERNAL SERVER ERROR', 'code': 500, 'headers': [], 'body': '', 'ctype': 'text/html', 'location': '', 'error': text}
    return {'status': r.status, 'code': r.status_code, 'headers': [list(h) for h in r.headers.items()],
            'body': r.get_data(as_text=True), 'ctype': r.content_type or '', 'location': (r.headers.get('Location') or '').removeprefix('http://localhost'), 'error': ''}
`;

  // wheels/flask.json and wheels/flask-sqlalchemy.json hold the source files of the pure-Python
  // packages (built by tools/bundle_wheels.py). Where they can be fetched, the lab copies them into
  // site-packages, so it works on hosts that block PyPI. Where they cannot (for example when the
  // site is opened from file://), Flask is installed from PyPI with micropip instead.
  const bundles = {};
  function fetchBundle(name) {
    if (!(name in bundles)) {
      bundles[name] = fetch('wheels/' + name + '.json').then(r => r.ok ? r.json() : null).catch(() => null);
    }
    return bundles[name];
  }
  async function installBundle(py, name) {
    const b = await fetchBundle(name);
    if (!b) return false;
    const site = py.runPython('import site; site.getsitepackages()[0]');
    for (const [path, text] of Object.entries(b.files)) {
      const full = site + '/' + path;
      py.FS.mkdirTree(full.slice(0, full.lastIndexOf('/')));
      py.FS.writeFile(full, text);
    }
    py.runPython('import importlib; importlib.invalidate_caches()');
    return true;
  }

  async function ensureFlask(onStatus) {
    const py = await window.PyRunner.load(onStatus);
    if (!flaskReady) {
      flaskReady = (async () => {
        onStatus && onStatus('Installing Flask into the in-browser Python (first time only)…');
        await py.loadPackage(['markupsafe'], { messageCallback: () => {} });
        if (!(await installBundle(py, 'flask'))) {
          await py.loadPackage('micropip');
          await py.runPythonAsync(`import micropip\nawait micropip.install('${FLASK_PIN}')`);
        }
        py.runPython(LAB_PY);
        return py;
      })().catch(e => { flaskReady = null; throw e; });
    }
    return flaskReady;
  }

  // Script injected into every rendered page: links and forms are sent back to the lab
  // instead of leaving the frame, so the learner's own app handles them.
  const BRIDGE = `<script>(function(){function go(m,u,d){parent.postMessage({flasklab:1,method:m,url:u,data:d},'*')}
document.addEventListener('click',function(e){if(e.defaultPrevented)return;var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');if(/^(https?:)?\\/\\//.test(h)||/^mailto:/.test(h)){e.preventDefault();return}if(h.charAt(0)==='#')return;e.preventDefault();go('GET',h)});
document.addEventListener('submit',function(e){if(e.defaultPrevented)return;e.preventDefault();var f=e.target,m=(f.getAttribute('method')||'GET').toUpperCase(),u=f.getAttribute('action')||'',d={};new FormData(f).forEach(function(v,k){d[k]=String(v)});if(e.submitter&&e.submitter.name)d[e.submitter.name]=e.submitter.value||'';go(m,u,d)});
var n=0,wait={};
window.fetch=function(u,o){o=o||{};u=String(u&&u.url||u);if(/^(https?:)?\\/\\//.test(u)&&!/^http:\\/\\/(127\\.0\\.0\\.1|localhost):5000\\//.test(u))return Promise.reject(new TypeError('Failed to fetch (the practice area can only reach your own app)'));
var h={};new Headers(o.headers||{}).forEach(function(v,k){h[k]=v});var i=++n;return new Promise(function(ok){wait[i]=ok;parent.postMessage({flasklab:1,fetchId:i,method:(o.method||'GET').toUpperCase(),url:u,headers:h,body:o.body==null?null:String(o.body)},'*')})};
addEventListener('message',function(e){var d=e.data;if(e.source!==parent||!d||!d.fetchId||!wait[d.fetchId])return;var ok=wait[d.fetchId];delete wait[d.fetchId];ok(new Response(d.code===204||d.code===304?null:d.body,{status:d.code,statusText:d.reason,headers:d.headers}))});
})();<\/script>`;

  const LABS = {};
  let n = 0;

  function render(code, title) {
    const id = 'fl' + (++n);
    const files = Object.assign({ 'app.py': code.src.replace(/\n$/, '') }, code.files || {});
    LABS[id] = { code, files: { ...files }, original: { ...files }, current: 'app.py', history: [] };
    const first = (code.requests && code.requests[0]) || { method: 'GET', path: '/' };
    const names = Object.keys(files);
    const all = code.requests || [];
    const api = !!code.api || all.some(r => r.json !== undefined || !['GET', 'POST'].includes(r.method || 'GET'));
    const methods = api ? ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] : ['GET', 'POST'];
    const sample = first.json !== undefined ? first : all.find(r => r.json !== undefined);
    return `<div class="runner flasklab" id="${id}">
      <div class="runner-head"><span>${esc(title || 'Run your Flask app')}</span><small>Real Flask, running in your browser. Edit, press Run app, then visit pages below.</small></div>
      ${names.length > 1 ? `<div class="lab-files" role="tablist" aria-label="Project files">${names.map((f, i) => `<button type="button" role="tab" data-file="${esc(f)}" aria-selected="${i === 0}">${esc(f)}</button>`).join('')}</div>` : ''}
      <div class="editor-wrap"><pre aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor for app.py. Press Escape, then Tab, to leave the editor."></textarea></div>
      <div class="runner-bar"><button class="btn small" type="button" data-start>Run app</button><button class="btn small secondary" type="button" data-copyfile>Copy this file</button><button class="btn small secondary" type="button" data-reset>Reset all files</button><span class="runner-status" aria-live="polite">Press Run app to start your app.</span></div>
      <div class="lab-browser" aria-label="Practice browser">
        <form class="lab-address" data-go>
          <label class="sr-only" for="${id}-m">HTTP method</label>
          <select id="${id}-m">${methods.map(m => `<option${(first.method || 'GET') === m ? ' selected' : ''}>${m}</option>`).join('')}</select>
          <span class="lab-host" aria-hidden="true">http://127.0.0.1:5000</span>
          <label class="sr-only" for="${id}-u">Path to visit</label>
          <input id="${id}-u" value="${esc(first.path || '/')}" autocomplete="off" spellcheck="false">
          <button class="btn small" type="submit" disabled>Go</button>
          ${api ? `<div class="lab-json"${(first.method || 'GET') === 'GET' ? ' hidden' : ''}><label for="${id}-j">JSON body to send (leave empty to send nothing)</label><textarea id="${id}-j" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(sample ? JSON.stringify(sample.json) : '')}</textarea></div>` : ''}
        </form>
        <iframe class="lab-frame" title="Page returned by your Flask app" sandbox="allow-scripts allow-forms"></iframe>
        <details class="lab-raw"><summary>Show the raw HTTP response</summary><pre class="lab-raw-text"></pre></details>
        <pre class="runner-out lab-log" aria-live="polite" aria-label="Server log"><span class="muted placeholder">The server log appears here: every request your app receives, and any errors.</span></pre>
      </div>
    </div>`;
  }

  function mount(el) {
    const lab = LABS[el.id];
    const H = window.Highlight;
    const ta = el.querySelector('textarea'), hl = el.querySelector('.editor-wrap pre code');
    const status = el.querySelector('.runner-status'), log = el.querySelector('.lab-log');
    const frame = el.querySelector('.lab-frame'), raw = el.querySelector('.lab-raw-text');
    const form = el.querySelector('.lab-address'), method = form.querySelector('select'), addr = form.querySelector('input'), go = form.querySelector('button'), jsonBox = form.querySelector('.lab-json'), jsonText = form.querySelector('.lab-json textarea');
    let running = false, py = null, methodPicked = false;
    const langOf = f => f.endsWith('.py') ? 'python' : f.endsWith('.css') ? 'css' : f.endsWith('.js') ? 'javascript' : 'html';

    const sync = () => {
      lab.files[lab.current] = ta.value;
      hl.innerHTML = H.highlightLines(ta.value, langOf(lab.current)).join('\n') + '\n';
      ta.style.height = 'auto'; ta.style.height = Math.max(160, ta.value.split('\n').length * 23 + 30) + 'px';
      if (running) { status.textContent = 'You changed the code. Press Run app to restart with your changes.'; }
    };
    const open = f => {
      lab.current = f; ta.value = lab.files[f];
      ta.setAttribute('aria-label', `Code editor for ${f}. Press Escape, then Tab, to leave the editor.`);
      el.querySelectorAll('.lab-files button').forEach(b => b.setAttribute('aria-selected', b.dataset.file === f));
      const keep = running; running = false; sync(); running = keep;
    };
    const write = (t, cls) => {
      if (log.querySelector('.placeholder')) log.textContent = '';
      const s = document.createElement('span'); if (cls) s.className = cls; s.textContent = t; log.appendChild(s); log.scrollTop = 1e6;
    };

    let escPressed = false;
    ta.addEventListener('input', sync);
    ta.addEventListener('keydown', e => {
      if (e.key === 'Escape') { escPressed = true; return; }
      if (e.key === 'Tab' && !escPressed && !e.shiftKey) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); sync(); }
      else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
        const s = ta.selectionStart, cur = ta.value.slice(0, s).split('\n').pop();
        let ind = cur.match(/^\s*/)[0]; if (lab.current.endsWith('.py') && /:\s*$/.test(cur)) ind += '    ';
        e.preventDefault(); ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end'); sync();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); start(); }
      escPressed = false;
    });
    el.querySelectorAll('.lab-files button').forEach(b => b.addEventListener('click', () => open(b.dataset.file)));
    // Typing an address means GET, like in a real browser, unless the learner picked a method by hand.
    method.addEventListener('change', () => { methodPicked = true; });
    addr.addEventListener('input', () => { if (!methodPicked) { method.value = 'GET'; if (jsonBox) jsonBox.hidden = true; } });
    if (jsonBox) method.addEventListener('change', () => { jsonBox.hidden = method.value === 'GET'; });
    el.querySelector('[data-copyfile]').addEventListener('click', async e => {
      const b = e.currentTarget; let ok = true;
      try { await navigator.clipboard.writeText(ta.value); } catch (err) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (err2) { ok = false; } }
      b.textContent = ok ? 'Copied ' + lab.current : 'Select the text and press Ctrl+C';
      setTimeout(() => { b.textContent = 'Copy this file'; }, 1800);
    });
    el.querySelector('[data-reset]').addEventListener('click', () => { lab.files = { ...lab.original }; open(lab.current); status.textContent = 'All files are back to the original. Press Run app to start again.'; });

    async function start() {
      const btn = el.querySelector('[data-start]'); btn.disabled = true; go.disabled = true; running = false;
      log.innerHTML = ''; if (frame.srcdoc) frame.srcdoc = ''; raw.textContent = '';
      try {
        py = await ensureFlask(m => (status.textContent = m));
        const allSrc = Object.entries(lab.files).filter(([f]) => f.endsWith('.py')).map(([, t]) => t).join('\n');
        await py.loadPackagesFromImports(allSrc, { messageCallback: () => {} }).catch(() => {});
        if (/\bflask_sqlalchemy\b/.test(allSrc) && !sqlaReady) {
          status.textContent = 'Installing Flask-SQLAlchemy (first time only)…';
          sqlaReady = (async () => {
            await py.loadPackage(['sqlalchemy'], { messageCallback: () => {} });
            if (!(await installBundle(py, 'flask-sqlalchemy'))) {
              await py.loadPackage('micropip');
              await py.runPythonAsync("import micropip\nawait micropip.install('flask-sqlalchemy')");
            }
          })().catch(e => { sqlaReady = null; throw e; });
        }
        if (sqlaReady) await sqlaReady;
        // Password hashing needs the full hashlib, which Pyodide ships as a separate package.
        if (/\bwerkzeug\.security\b/.test(allSrc) && !hashReady) {
          hashReady = py.loadPackage(['hashlib'], { messageCallback: () => {} })
            .then(() => py.runPython('import importlib, hashlib; importlib.reload(hashlib); None'))
            .catch(e => { hashReady = null; throw e; });
        }
        if (hashReady) await hashReady;
        status.textContent = 'Starting your app…';
        // Let the browser finish clearing the old page (and paint the status text) before the new page is set.
        // Without this pause the second app started on a lesson page can stay blank.
        await new Promise(r => setTimeout(r, 50));
        const out = [];
        py.setStdout({ batched: t => out.push([t + '\n', '']) });
        py.setStderr({ batched: t => out.push([t + '\n', 'err']) });
        const files = { ...lab.files }; const src = files['app.py']; delete files['app.py'];
        const fn = py.globals.get('_lab_start'); const pf = py.toPy(files);
        let res; try { res = fn(src, pf); } finally { pf.destroy(); fn.destroy(); }
        out.forEach(([t, c]) => write(t, c));
        if (res !== 'ok') { status.textContent = 'Your app could not start. Read the error in the log below: it shows the file and line.'; return; }
        running = true; go.disabled = false;
        write(' * Running on http://127.0.0.1:5000 (inside your browser)\n', 'muted');
        status.textContent = 'Your app is running.';
        await send();
      } catch (e) {
        status.textContent = ''; write(String(e.message || e) + '\n', 'err');
      } finally { btn.disabled = false; }
    }

    // What the Go button sends: the chosen method and address, plus the JSON box when there is one.
    function send() {
      const text = jsonBox && method.value !== 'GET' ? jsonText.value.trim() : '';
      return request(method.value, addr.value || '/', null, 0, text ? { body: text, headers: { 'Content-Type': 'application/json' } } : null);
    }

    // extra: { body, headers } for JSON and fetch(); reply: called with the response instead of showing the page.
    async function request(m, url, data, hops = 0, extra = null, reply = null) {
      if (!running) return;
      const u = new URL(url || '/', 'http://127.0.0.1:5000' + (addr.value.startsWith('/') ? addr.value : '/'));
      // A GET form sends its fields in the address (the query string), like a real browser does.
      if (m === 'GET' && data && Object.keys(data).length) { u.search = new URLSearchParams(data).toString(); data = null; }
      const path = u.pathname + u.search;
      if (!reply) { methodPicked = false; method.value = m; addr.value = path; if (jsonBox) jsonBox.hidden = m === 'GET'; }
      const out = [];
      py.setStdout({ batched: t => out.push([t + '\n', '']) });
      py.setStderr({ batched: t => out.push([t + '\n', 'err']) });
      const fn = py.globals.get('_lab_request'); const pd = py.toPy(data || {}), ph = py.toPy((extra && extra.headers) || {});
      const text = extra && extra.body != null ? extra.body : undefined;
      let r; try { r = fn(m, path, pd, text, ph).toJs({ dict_converter: Object.fromEntries }); } finally { pd.destroy(); ph.destroy(); fn.destroy(); }
      out.forEach(([t, c]) => write(t, c));
      write(`${m} ${path}${data && Object.keys(data).length ? '  form: ' + JSON.stringify(data) : ''}${text !== undefined ? '  body: ' + text : ''}  →  ${r.status}\n`, r.code >= 400 ? 'err' : '');
      raw.textContent = `HTTP/1.1 ${r.status}\n${r.headers.map(h => h.join(': ')).join('\n')}\n\n${r.error || r.body}`;
      if (r.error) write(r.error, 'err');
      if (reply) {
        if (r.code >= 300 && r.code < 400 && r.location && hops < 5) return request('GET', r.location, null, hops + 1, null, reply);
        return reply(r);
      }
      if (r.error) {
        frame.srcdoc = `<body style="font-family:system-ui;padding:12px"><h1 style="font-size:20px">500 Internal Server Error</h1><p>Your Python code raised an error while handling <code>${esc(path)}</code>. The traceback is in the server log below: read it from the bottom up.</p></body>`;
        return;
      }
      if (r.code >= 300 && r.code < 400 && r.location && hops < 5) {
        write(`  (redirect: the browser now visits ${r.location})\n`, 'muted');
        const same = r.code === 307 || r.code === 308;   // these two keep the method and the data
        return request(same ? m : 'GET', r.location, same ? data : null, hops + 1, same ? extra : null);
      }
      const body = /html/.test(r.ctype) ? r.body : `<pre style="white-space:pre-wrap;font:14px/1.5 ui-monospace,monospace;margin:12px">${esc(r.body)}</pre>`;
      let page = BRIDGE + body.replace(/<link[^>]+href=(["'])\/static\/([^"']+)\1[^>]*>/g, (tag, q, file) => {
        const css = lab.files['static/' + file];
        return css != null ? `<style>/* /static/${file} */\n${css}</style>` : tag;
      });
      // SVG pictures from static/ are placed inside the page too.
      page = page.replace(/(<img\b[^>]*?\bsrc=")\/static\/([^"]+\.svg)"/g, (tag, start, file) => {
        const svg = lab.files['static/' + file];
        return svg == null ? tag : start + 'data:image/svg+xml,' + encodeURIComponent(svg) + '"';
      });
      // Static JavaScript files are placed inside the page. A script with "defer" runs after the
      // page has been read, so it goes to the end of the page.
      let late = '';
      page = page.replace(/<script\b([^>]*)\bsrc="\/static\/([^"]+)"([^>]*)>\s*<\/script>/g, (tag, a, file, b) => {
        const js = lab.files['static/' + file];
        if (js == null) return tag;
        const inline = `<script>/* /static/${file} */\n${js.replace(/<\/script/gi, '<\\/script')}<\/script>`;
        if (/\bdefer\b/.test(a + b)) { late += inline; return ''; }
        return inline;
      });
      if (late) page = /<\/body>/i.test(page) ? page.replace(/<\/body>/i, () => late + '</body>') : page + late;
      frame.srcdoc = page;
    }

    el.querySelector('[data-start]').addEventListener('click', start);
    form.addEventListener('submit', e => { e.preventDefault(); send(); });
    window.addEventListener('message', e => {
      const d = e.data; if (!d || !d.flasklab || e.source !== frame.contentWindow) return;
      if (d.fetchId) {
        const answer = r => { if (e.source) e.source.postMessage({ fetchId: d.fetchId, code: r.code, reason: r.status.replace(/^\d+ /, ''), headers: r.headers.filter(h => !/^set-cookie$/i.test(h[0])), body: r.body }, '*'); };
        request(d.method, d.url, null, 0, { body: d.body, headers: d.headers }, answer);
        return;
      }
      request(d.method, d.url || addr.value, d.data);
    });
    open('app.py');
  }

  window.FlaskLab = { render, mount, ensureFlask };
})();
