/* Python for the Web, from Zero — the app.
   A tiny hash router renders every page from the data in js/course.js, js/lessons/*.js,
   js/glossary*.js and js/traces.js. Works straight from the file system (no server needed). */
(function () {
  'use strict';

  const COURSE = window.COURSE;
  const LESSONS = window.LESSONS;
  const GLOSSARY = window.GLOSSARY;
  const TRACES = window.TRACES || {};
  const H = window.Highlight;
  const esc = H.esc;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const main = $('#main');

  /* ---------------- course index ---------------- */
  const ALL = [];       // every lesson in course order, with module info
  COURSE.modules.forEach(m => m.lessons.forEach(([id, title], i) => {
    ALL.push({ id, title, module: m, index: i + 1, ready: !!LESSONS[id] });
  }));
  const READY = ALL.filter(l => l.ready);
  const byId = Object.fromEntries(ALL.map(l => [l.id, l]));

  /* ---------------- storage ---------------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
  };
  const progress = () => store.get('pyweb.progress', {});
  const quizScores = () => store.get('pyweb.quiz', {});
  function setComplete(id, done) {
    const p = progress();
    if (done) p[id] = Date.now(); else delete p[id];
    store.set('pyweb.progress', p);
    store.set('pyweb.last', id);
    renderToc();
  }
  const pct = () => READY.length ? Math.round(READY.filter(l => progress()[l.id]).length / READY.length * 100) : 0;

  /* ---------------- markdown ---------------- */
  function inline(s) {
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    s = esc(s);
    s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, shown, key) => termHtml(shown, (key || shown)));
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      const ext = /^https?:/.test(u);
      return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}${ext ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</a>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
    return s;
  }
  function termHtml(shown, key) {
    const k = key.trim().toLowerCase();
    if (!GLOSSARY[k]) return shown;
    return `<span class="term" tabindex="0" role="button" data-term="${esc(k)}" aria-label="${shown}: show definition">${shown}</span>`;
  }

  function md(src) {
    if (!src) return '';
    src = String(src).replace(/\r\n/g, '\n');
    const lines = src.split('\n');
    let html = '', i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      let m;
      if ((m = line.match(/^```(\w*)\s*$/))) {
        const lang = m[1] || 'text'; const buf = []; i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
        i++;
        html += codeBlock({ lang, src: buf.join('\n') });
        continue;
      }
      if ((m = line.match(/^:::(tip|warn|why|note)\s*(.*)$/))) {
        const kind = m[1], title = m[2] || { tip: 'Tip', warn: 'Watch out', why: 'Why does this work?', note: 'Note' }[kind];
        const buf = []; i++; let depth = 0;
        while (i < lines.length) {
          if (/^```/.test(lines[i])) depth ^= 1;
          if (!depth && /^:::\s*$/.test(lines[i])) break;
          buf.push(lines[i++]);
        }
        i++;
        html += `<aside class="callout ${kind}"><span class="c-title">${inline(title)}</span>${md(buf.join('\n'))}</aside>`;
        continue;
      }
      if ((m = line.match(/^(#{3,4})\s+(.*)$/))) { html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; i++; continue; }
      if (/^\s*\|/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
        // A "|" inside [[shown|key]], inside `code`, or written as \| is part of the cell, not a column break.
        const cells = r => r.trim().replace(/^\||\|$/g, '')
          .replace(/\[\[[^\]]*\]\]|`[^`]*`|\\\|/g, s => s.replace(/\\?\|/g, '\u0001'))
          .split('|').map(c => c.trim().replace(/\u0001/g, '|'));
        const body = rows.filter((r, idx) => !(idx === 1 && /^[\s|:-]+$/.test(r)));
        const [head, ...rest] = body;
        html += `<div class="table-wrap"><table><thead><tr>${cells(head).map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rest.map(r => `<tr>${cells(r).map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        continue;
      }
      if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
        const ordered = /^\s*\d+\./.test(line);
        const re = ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/;
        const start = ordered ? parseInt(line, 10) : 1;   // "4. ..." after a callout keeps counting from 4
        const baseIndent = line.match(/^\s*/)[0].length;
        const items = [];                                 // { text, sub: [] }
        while (i < lines.length) {
          const l = lines[i];
          const indent = l.match(/^\s*/)[0].length;
          if (re.test(l) && indent <= baseIndent + 1) items.push({ text: l.replace(re, ''), sub: [] });
          else if (items.length && indent >= baseIndent + 2 && /^\s*[-*]\s+/.test(l)) items[items.length - 1].sub.push(l.replace(/^\s*[-*]\s+/, ''));
          else if (items.length && indent >= baseIndent + 2 && l.trim()) {
            const it = items[items.length - 1];
            if (it.sub.length) it.sub[it.sub.length - 1] += ' ' + l.trim(); else it.text += ' ' + l.trim();
          } else if (items.length && !l.trim()) {
            // a blank line between items keeps one list (so numbering continues); otherwise the list ends
            let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
            if (j < lines.length && re.test(lines[j]) && lines[j].match(/^\s*/)[0].length <= baseIndent + 1) { i = j; continue; }
            break;
          } else break;
          i++;
        }
        const tag = ordered ? 'ol' : 'ul';
        html += `<${tag}${ordered && start > 1 ? ` start="${start}"` : ''}>${items.map(t => `<li>${inline(t.text)}${t.sub.length ? `<ul>${t.sub.map(s => `<li>${inline(s)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</${tag}>`;
        continue;
      }
      if (/^>\s?/.test(line)) {
        const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
        html += `<blockquote>${md(q.join('\n'))}</blockquote>`;
        continue;
      }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(```|:::|>\s|#{3,4}\s|\s*\||\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) buf.push(lines[i++]);
      if (!buf.length) { buf.push(lines[i++]); }
      html += `<p>${inline(buf.join(' '))}</p>`;
    }
    return html;
  }
  const plain = s => String(s || '').replace(/```[\s\S]*?```/g, ' ').replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1').replace(/[*`#:|>[\]()]/g, ' ').replace(/\s+/g, ' ');

  /* ---------------- code blocks ---------------- */
  const LANG_NAMES = { python: 'Python', terminal: 'Terminal', powershell: 'PowerShell', bash: 'Terminal', shell: 'Terminal', html: 'HTML', jinja: 'HTML template', css: 'CSS', sql: 'SQL', javascript: 'JavaScript', json: 'JSON', http: 'HTTP message', text: 'Text' };
  let uid = 0;

  // A prompt the learner does not type: "$ ", "PS C:\Users\sam> ", ">>> ", optionally after "(.venv) ".
  const PROMPT = /^(\([\w.-]+\) )?(\$|PS [^>]*>|>>>)(?: |$)/;
  function terminalLines(src) {
    // prompt lines are typed by the learner; other lines are output.
    return src.split('\n').map(line => {
      const m = line.match(PROMPT);
      if (m) return `<span class="t-prompt">${esc(m[0])}</span>${H.highlightLines(line.slice(m[0].length), 'shell')[0]}`;
      return `<span class="t-out">${esc(line)}</span>`;
    });
  }
  function copyText(code) {
    if (code.lang === 'terminal') {
      // Copy only the commands. Comment-only lines are skipped (zsh on macOS errors on a pasted "# ..." line),
      // unless the block has nothing else, like an exercise starter.
      const cmds = code.src.split('\n').filter(l => PROMPT.test(l)).map(l => l.replace(PROMPT, '')).filter(l => l.trim());
      const real = cmds.filter(l => !/^\s*#/.test(l));
      return (real.length ? real : cmds).join('\n');
    }
    return code.src;
  }

  /** Render a code block. opts.annotated adds hover/click line notes. */
  function codeBlock(code, opts = {}) {
    const id = 'cb' + (++uid);
    const lang = code.lang || 'text';
    const src = String(code.src || '').replace(/\n$/, '');
    const lines = lang === 'terminal' ? terminalLines(src) : H.highlightLines(src, lang);
    const notes = code.notes || {};
    const annotated = opts.annotated && Object.keys(notes).length;
    const term = ['terminal'].includes(lang);
    const body = lines.map((l, n) => {
      const ln = n + 1;
      const has = annotated && notes[ln];
      return `<span class="line${has ? ' has-note' : ''}" data-line="${ln}"${has ? ` tabindex="0" role="button" aria-label="Line ${ln}: show explanation"` : ''}><span class="ln" aria-hidden="true">${ln}</span>${l || ' '}</span>`;
    }).join('');
    return `<figure class="code${term ? ' term-style' : ''}${annotated ? ' annotated' : ''}${lines.length < 2 && !annotated ? ' no-nums' : ''}" id="${id}" data-lang="${lang}" style="margin-left:0;margin-right:0">
      <div class="code-head">${code.file ? `<span class="fname">${esc(code.file)}</span>` : ''}<span class="lang">${LANG_NAMES[lang] || lang}</span><span class="spacer"></span>
      <button class="copy-btn" type="button" data-copy="${id}">Copy</button></div>
      <pre tabindex="0" aria-label="${LANG_NAMES[lang] || lang} code"><code>${body}</code></pre>
      ${annotated ? `<div class="note-panel" aria-live="polite"><span class="np-line">Explain a line</span>Hover over, click, or tab to any line marked with a yellow dot to see what it does.</div>` : ''}
    </figure>` + registerCopy(id, copyText({ ...code, src }), notes);
  }
  const COPY = {}; const NOTES = {};
  function registerCopy(id, text, notes) { COPY[id] = text; NOTES[id] = notes; return ''; }

  /* ---------------- glossary tooltip ---------------- */
  const tip = $('#tooltip');
  let tipFor = null;
  function showTip(el) {
    const g = GLOSSARY[el.dataset.term]; if (!g) return;
    tipFor = el;
    tip.innerHTML = `<strong>${esc(g.term)}</strong>${esc(g.def)} <a href="#/glossary/${encodeURIComponent(el.dataset.term)}">Glossary</a>`;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const tw = Math.min(320, window.innerWidth - 20);
    let left = r.left + window.scrollX;
    left = Math.max(10, Math.min(left, window.scrollX + window.innerWidth - tw - 10));
    tip.style.left = left + 'px';
    tip.style.top = (r.bottom + window.scrollY + 8) + 'px';
    el.setAttribute('aria-describedby', 'tooltip');
  }
  function hideTip() { if (tipFor) tipFor.removeAttribute('aria-describedby'); tip.hidden = true; tipFor = null; }
  document.addEventListener('mouseover', e => { const t = e.target.closest('.term'); if (t) showTip(t); });
  document.addEventListener('mouseout', e => { const t = e.target.closest('.term'); if (t && !tip.matches(':hover')) setTimeout(() => { if (!tip.matches(':hover') && document.activeElement !== t) hideTip(); }, 150); });
  tip.addEventListener('mouseleave', hideTip);
  document.addEventListener('focusin', e => { const t = e.target.closest('.term'); if (t) showTip(t); else if (!e.target.closest('#tooltip')) hideTip(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { hideTip(); closeSearch(); closeMenu(); } });

  /* ---------------- global click handling ---------------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const term = t.closest('.term');
    if (term) { tipFor === term && !tip.hidden ? hideTip() : showTip(term); return; }
    if (!t.closest('#tooltip')) hideTip();

    const copy = t.closest('[data-copy]');
    if (copy) {
      const text = COPY[copy.dataset.copy] ?? '';
      const done = () => { copy.textContent = 'Copied'; setTimeout(() => (copy.textContent = 'Copy'), 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
      else fallbackCopy(text, done);
      return;
    }
    const line = t.closest('.annotated .line.has-note');
    if (line) { showNote(line); return; }
    const tabBtn = t.closest('.tablist button');
    if (tabBtn) { selectTab(tabBtn); return; }
  });
  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch { /* ignore */ } ta.remove();
  }
  function showNote(line) {
    const fig = line.closest('.code'); const notes = NOTES[fig.id] || {}; const n = line.dataset.line;
    const note = notes[n]; if (!note) return;
    $$('.line.active', fig).forEach(l => l.classList.remove('active'));
    line.classList.add('active');
    const [what, why] = Array.isArray(note) ? note : [note, ''];
    $('.note-panel', fig).innerHTML = `<span class="np-line">Line ${n}</span>${inline(what)}${why ? `<span class="np-why"><strong>Why:</strong> ${inline(why)}</span>` : ''}`;
  }
  document.addEventListener('mouseover', e => { const l = e.target.closest('.annotated .line.has-note'); if (l) showNote(l); });
  document.addEventListener('focusin', e => { const l = e.target.closest('.annotated .line.has-note'); if (l) showNote(l); });
  document.addEventListener('keydown', e => {
    const l = e.target.closest && e.target.closest('.annotated .line.has-note');
    if (l && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      const all = $$('.line.has-note', l.closest('.code')); const i = all.indexOf(l);
      const next = all[i + (e.key === 'ArrowDown' ? 1 : -1)]; if (next) next.focus();
    }
    const tb = e.target.closest && e.target.closest('.tablist button');
    if (tb && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const all = $$('button', tb.parentElement); const i = all.indexOf(tb);
      const next = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; next.focus(); selectTab(next);
    }
  });

  /* ---------------- tabs ---------------- */
  function tabs(items, renderPanel) {
    const id = 'tabs' + (++uid);
    const pref = store.get('pyweb.os', null);
    let sel = Math.max(0, items.findIndex(t => pref && t.label.toLowerCase().includes(pref)));
    return `<div class="tabs" data-tabs="${id}"><div class="tablist" role="tablist">${items.map((t, i) => `<button role="tab" type="button" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === sel}" tabindex="${i === sel ? 0 : -1}">${esc(t.label)}</button>`).join('')}</div>
      ${items.map((t, i) => `<div class="tabpanel" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" ${i === sel ? '' : 'hidden'}>${renderPanel(t)}</div>`).join('')}</div>`;
  }
  function selectTab(btn) {
    const list = btn.parentElement; const box = list.parentElement;
    $$('button', list).forEach((b, i) => {
      const on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      $('#' + b.getAttribute('aria-controls'), box).hidden = !on;
    });
    const label = btn.textContent.toLowerCase();
    // Remember the learner's OS, but only from a tab that names exactly one ("macOS & Linux" says nothing).
    const os = ['windows', 'macos', 'linux'].filter(o => label.includes(o));
    if (os.length === 1) store.set('pyweb.os', os[0]);
  }

  /* ---------------- diagrams ---------------- */
  function diagram(key) {
    const d = window.Diagrams[key]; if (!d) return '';
    const g = d();
    // Use the full description as the SVG's accessible name (the inline aria-label is only a short title).
    const svg = g.alt ? g.svg.replace(/aria-label="[^"]*"/, `aria-label="${esc(g.alt).replace(/"/g, '&quot;')}"`) : g.svg;
    return `<figure class="diagram">${svg}<figcaption>${inline(g.caption)}</figcaption></figure>`;
  }

  /* ---------------- step-through visualizer ---------------- */
  function stepper(lessonId, code) {
    const tr = TRACES[lessonId];
    if (!tr || !tr.steps || !tr.steps.length) return '';
    const id = 'st' + (++uid);
    const lines = H.highlightLines(code.src.replace(/\n$/, ''), 'python');
    return `<div class="stepper" id="${id}" data-lesson="${lessonId}">
      <div class="stepper-grid">
        <figure class="code" style="margin:0"><div class="code-head"><span class="fname">${esc(code.file || 'main.py')}</span><span class="lang">Python</span></div>
          <pre><code>${lines.map((l, n) => `<span class="line" data-line="${n + 1}"><span class="ln" aria-hidden="true">${n + 1}</span>${l || ' '}</span>`).join('')}</code></pre></figure>
        <div class="step-side">
          <div class="step-count" aria-live="polite"></div>
          <div class="step-note"></div>
          <div><h4>Variables</h4><div class="table-wrap"><table class="vars"><tbody></tbody></table></div></div>
          <div><h4>Output so far</h4><pre class="step-out"></pre></div>
        </div>
      </div>
      <div class="step-controls">
        <button class="btn small secondary" type="button" data-act="first">Start over</button>
        <button class="btn small secondary" type="button" data-act="prev">Back</button>
        <button class="btn small" type="button" data-act="next">Next step</button>
        <label class="sr-only" for="${id}-r">Jump to step</label><input type="range" id="${id}-r" min="0" max="${tr.steps.length - 1}" value="0">
      </div>
    </div>`;
  }
  function mountStepper(el, notes) {
    const tr = TRACES[el.dataset.lesson]; let i = 0;
    const steps = tr.steps;
    const render = () => {
      const s = steps[i], prev = steps[i - 1];
      $$('.line', el).forEach(l => { l.classList.toggle('current', +l.dataset.line === s.l); l.classList.toggle('prev', prev && +l.dataset.line === prev.l && prev.l !== s.l); });
      const cur = $(`.line[data-line="${s.l}"]`, el); if (cur) { const pre = cur.closest('pre'); const top = cur.offsetTop - pre.clientHeight / 2; pre.scrollTop = Math.max(0, top); }
      $('.step-count', el).textContent = s.done ? `Finished: step ${i + 1} of ${steps.length}` : `Step ${i + 1} of ${steps.length}`;
      const note = notes[s.l];
      const what = Array.isArray(note) ? note[0] : note;
      $('.step-note', el).innerHTML = s.done
        ? '<strong>The program has finished.</strong> Every line has run. Look at the final variables and output.'
        : `<strong>Next to run: line ${s.l}${s.f ? ` (inside ${esc(s.f)}())` : ''}.</strong> ${what ? inline(what) : ''}${s.ev ? `<br><em>${esc(s.ev)}</em>` : ''}`;
      const rows = [];
      const pv = prev ? prev : { g: {}, loc: {} };
      const row = (k, v, old) => `<tr class="${old !== v ? 'changed' : ''}"><td>${esc(k)}</td><td>${esc(v)}</td></tr>`;
      const gk = Object.keys(s.g);
      if (s.f) rows.push(`<tr class="frame-row"><td colspan="2">Inside ${esc(s.f)}() (local variables)</td></tr>`, ...Object.keys(s.loc || {}).map(k => row(k, s.loc[k], prev && prev.f === s.f ? (pv.loc || {})[k] : undefined)));
      if (s.f && gk.length) rows.push('<tr class="frame-row"><td colspan="2">Main program (global variables)</td></tr>');
      rows.push(...gk.map(k => row(k, s.g[k], (pv.g || {})[k])));
      if (!rows.length) rows.push('<tr class="empty"><td colspan="2">No variables yet.</td></tr>');
      $('.vars tbody', el).innerHTML = rows.join('');
      $('.step-out', el).textContent = s.o || '';
      $('.step-out', el).scrollTop = 1e6;
      $('input[type=range]', el).value = i;
      $('[data-act=prev]', el).disabled = i === 0;
      $('[data-act=first]', el).disabled = i === 0;
      $('[data-act=next]', el).disabled = i === steps.length - 1;
    };
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-act]'); if (!a) return;
      if (a.dataset.act === 'next' && i < steps.length - 1) i++;
      if (a.dataset.act === 'prev' && i > 0) i--;
      if (a.dataset.act === 'first') i = 0;
      render();
    });
    $('input[type=range]', el).addEventListener('input', e => { i = +e.target.value; render(); });
    render();
  }

  /* ---------------- in-browser runner ---------------- */
  function runner(code, title) {
    const id = 'rn' + (++uid);
    RUNNERS[id] = code;
    if (isPytest(code)) return pytestRunner(id, code, title);
    const usesInput = /\binput\s*\(/.test(code.src);
    return `<div class="runner" id="${id}">
      <div class="runner-head"><span>${esc(title || 'Run it here')}</span><small>Edit the code, then press Run. Nothing to install.</small></div>
      <div class="editor-wrap"><pre aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code editor. Press Escape, then Tab, to leave the editor.">${esc(code.src.replace(/\n$/, ''))}</textarea></div>
      ${usesInput || (code.stdin && code.stdin.length) ? `<div class="runner-stdin"><label for="${id}-in">Input: what you would type when the program asks (one answer per line)</label><textarea id="${id}-in" rows="${Math.max(2, (code.stdin || []).length)}">${esc((code.stdin || []).join('\n'))}</textarea></div>` : ''}
      <div class="runner-bar"><button class="btn small" type="button" data-run>Run</button><button class="btn small secondary" type="button" data-reset>Reset code</button><span class="runner-status" aria-live="polite"></span></div>
      <pre class="runner-out" aria-live="polite" aria-label="Program output"><span class="muted">Output will appear here.</span></pre>
    </div>`;
  }
  // code.run = { pytest: true, args: '-v', files: {...} }: the same runner, with one tab per file and an options box.
  // mountRunner() below runs it with PyRunner.runPytest().
  const isPytest = c => !!(c && c.lang === 'python' && c.run && c.run.pytest);
  const pytestFiles = c => ({ [c.file || 'test_main.py']: c.src.replace(/\n$/, ''), ...(c.run.files || {}) });
  function pytestRunner(id, code, title) {
    const names = Object.keys(pytestFiles(code));
    return `<div class="runner" id="${id}">
      <div class="runner-head"><span>${esc(title || 'Run the tests')}</span><small>Real pytest, running in your browser. Every file can be edited.</small></div>
      <div class="lab-files" role="tablist" aria-label="Project files">${names.map((f, i) => `<button type="button" role="tab" data-file="${esc(f)}" aria-selected="${i === 0}">${esc(f)}</button>`).join('')}</div>
      <div class="editor-wrap"><pre aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor for ${esc(names[0])}. Press Escape, then Tab, to leave the editor.">${esc(code.src.replace(/\n$/, ''))}</textarea></div>
      <div class="runner-stdin"><label for="${id}-in">Options after <code>python -m pytest</code> (for example -v)</label><textarea id="${id}-in" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(code.run.args || '')}</textarea></div>
      <div class="runner-bar"><button class="btn small" type="button" data-run>Run tests</button><button class="btn small secondary" type="button" data-reset>Reset all files</button><span class="runner-status" aria-live="polite"></span></div>
      <pre class="runner-out" aria-live="polite" aria-label="pytest output"><span class="muted">The pytest report will appear here.</span></pre>
    </div>`;
  }
  // One sentence that says what the report means, from pytest's counts and exit code.
  function pytestVerdict(r) {
    const n = (k, w) => (r[k] ? [`${r[k]} ${w}`] : []);
    const parts = [...n('failed', 'failed'), ...n('error', r.error === 1 ? 'error' : 'errors'), ...n('passed', 'passed'), ...n('skipped', 'skipped')].join(', ');
    if (r.code === 0) return parts ? `Result: ${parts}. No test failed.` : 'Finished.';
    if (r.code === 5) return 'pytest found no tests to run. Check the file name (test_*.py), the function names (test_*), and the options.';
    if (r.code === 4) return 'pytest did not understand the options. Read the message above.';
    if (r.failed || r.error) return `Result: ${parts}. Look for the lines that start with E.`;
    return 'pytest stopped early. Read the last lines of the report.';
  }

  /* ---------------- live web playground (HTML / CSS / JavaScript) ---------------- */
  // code.preview: true shows an editor + a live result in a sandboxed frame.
  // For css or javascript, code.previewWith holds the HTML the style/script applies to.
  const PLAYS = {};
  const isSql = c => !!(c && c.lang === 'sql' && c.run && window.SqlRunner);
  const isFlask = c => !!(c && c.flask && c.lang === 'python' && window.FlaskLab);
  const isPlayable = c => c && c.preview && ['html', 'css', 'javascript'].includes(c.lang);
  function buildDoc(lang, src, withHtml) {
    // The bridge sends console output and errors to the page. Error line numbers are made relative to the
    // learner's own code: for javascript, the previewWith HTML sits above the script, so its lines are subtracted.
    const off = lang === 'javascript' ? (String(withHtml || '').match(/\n/g) || []).length : 0;
    const bridge = `<script>(function(){var off=${off};var send=function(k,a){parent.postMessage({pyweb:1,k:k,t:Array.prototype.map.call(a,function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*')};var l=console.log;console.log=function(){send('log',arguments);l.apply(console,arguments)};console.info=console.log;console.warn=function(){send('err',arguments)};console.error=function(){send('err',arguments)};window.onerror=function(m,s,line){var n=line-off;send('err',[m+(n>0?' (line '+n+')':'')])};var said=function(){send('log',['(The form was submitted. In this practice area nothing is sent anywhere.)'])};document.addEventListener('submit',function(e){e.preventDefault();said()});HTMLFormElement.prototype.submit=said;document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&!/^#/.test(a.getAttribute('href'))){e.preventDefault();send('log',['(Link clicked: '+a.getAttribute('href')+'. Links are not followed in this practice area.)'])}})})();<\/script>`;
    const base = '<meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;margin:12px;color:#1b2430;background:#fff}</style>';
    if (lang === 'css') return `<!DOCTYPE html><html><head>${base}${bridge}<style>${src}</style></head><body>${withHtml || ''}</body></html>`;
    if (lang === 'javascript') return `<!DOCTYPE html><html><head>${base}${bridge}</head><body>${withHtml || ''}<script>${src.replace(/<\/script/gi, '<\\/script')}<\/script></body></html>`;
    return /<head[\s>]/i.test(src) ? src.replace(/<head([^>]*)>/i, `<head$1>${bridge}`) : `${base}${bridge}${src}`;
  }
  function playground(code, title) {
    const id = 'pg' + (++uid);
    PLAYS[id] = code;
    return `<div class="runner playground" id="${id}">
      <div class="runner-head"><span>${esc(title || 'Try it live')}</span><small>Edit the ${LANG_NAMES[code.lang]}; the result updates as you type.</small></div>
      <div class="editor-wrap"><pre aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${LANG_NAMES[code.lang]} editor. Press Escape, then Tab, to leave the editor.">${esc(code.src.replace(/\n$/, ''))}</textarea></div>
      <div class="runner-bar"><button class="btn small secondary" type="button" data-reset>Reset code</button><span class="runner-status">Result:</span></div>
      <iframe class="play-frame" title="Live result of the code above" sandbox="allow-scripts allow-modals allow-forms"></iframe>
      ${code.lang === 'javascript' || /<script/i.test(code.src) ? '<pre class="runner-out play-console" aria-live="polite" aria-label="Console output"><span class="muted">Console output (from console.log) appears here.</span></pre>' : ''}
    </div>`;
  }
  window.addEventListener('message', e => {
    const d = e.data; if (!d || !d.pyweb) return;
    const frame = $$('.play-frame').find(f => f.contentWindow === e.source); if (!frame) return;
    const out = $('.play-console', frame.parentElement); if (!out) return;
    if (out.querySelector('.muted')) out.textContent = '';
    const s = document.createElement('span'); if (d.k === 'err') s.className = 'err'; s.textContent = d.t + '\n'; out.appendChild(s); out.scrollTop = 1e6;
  });
  function mountPlayground(el) {
    const code = PLAYS[el.id];
    const ta = $('textarea', el), hl = $('.editor-wrap pre code', el), frame = $('.play-frame', el), out = $('.play-console', el);
    let t;
    const render = () => {
      if (out) out.innerHTML = '<span class="muted">Console output (from console.log) appears here.</span>';
      frame.srcdoc = buildDoc(code.lang, ta.value, code.previewWith);
    };
    const paint = () => {
      hl.innerHTML = H.highlightLines(ta.value, code.lang).join('\n') + '\n';
      ta.style.height = 'auto'; ta.style.height = Math.max(140, ta.value.split('\n').length * 23 + 30) + 'px';
    };
    // typing re-renders after a short pause; the first render happens once, on mount
    const sync = () => { paint(); clearTimeout(t); t = setTimeout(render, 400); };
    let escPressed = false;
    ta.addEventListener('input', sync);
    ta.addEventListener('scroll', () => { hl.parentElement.scrollLeft = ta.scrollLeft; });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Escape') { escPressed = true; return; }
      if (e.key === 'Tab' && !escPressed && !e.shiftKey) { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); sync(); }
      escPressed = false;
    });
    $('[data-reset]', el).addEventListener('click', () => { ta.value = code.src.replace(/\n$/, ''); sync(); });
    paint(); render();
  }

  const RUNNERS = {};
  function mountRunner(el) {
    const code = RUNNERS[el.id];
    const ta = $('.editor-wrap textarea', el), hl = $('.editor-wrap pre code', el), out = $('.runner-out', el), status = $('.runner-status', el);
    // pytest runner: several files share one editor. files holds their text, current is the one on screen.
    const pt = isPytest(code), files = pt ? pytestFiles(code) : null;
    let current = pt ? Object.keys(files)[0] : '';
    const langOf = f => (/\.html$/.test(f) ? 'html' : /\.css$/.test(f) ? 'css' : 'python');
    const show = f => {
      current = f; ta.value = files[f]; sync();
      ta.setAttribute('aria-label', `Code editor for ${f}. Press Escape, then Tab, to leave the editor.`);
      $$('.lab-files button', el).forEach(b => b.setAttribute('aria-selected', b.dataset.file === f));
    };
    const sync = () => {
      if (pt) files[current] = ta.value;
      hl.innerHTML = H.highlightLines(ta.value, langOf(current)).join('\n') + '\n';
      const rows = ta.value.split('\n').length; ta.style.height = 'auto'; ta.style.height = Math.max(160, rows * 23 + 30) + 'px';
      hl.parentElement.scrollLeft = ta.scrollLeft;
    };
    let escPressed = false;
    ta.addEventListener('input', sync);
    ta.addEventListener('scroll', () => { hl.parentElement.scrollLeft = ta.scrollLeft; hl.parentElement.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Escape') { escPressed = true; return; }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); $('[data-run]', el).click(); return; }
      if (e.key === 'Tab' && !escPressed && !e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); sync();
      } else if (e.key === 'Enter') {
        // keep the indentation of the current line, and indent after a colon
        const s = ta.selectionStart; const before = ta.value.slice(0, s); const cur = before.split('\n').pop();
        let ind = cur.match(/^\s*/)[0]; if (/:\s*$/.test(cur)) ind += '    ';
        e.preventDefault(); ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end'); sync();
      }
      if (e.key !== 'Tab') escPressed = false;
    });
    sync();
    if (pt) {
      $$('.lab-files button', el).forEach(b => b.addEventListener('click', () => show(b.dataset.file)));
      $('.runner-stdin textarea', el).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-run]', el).click(); } });
    }
    $('[data-reset]', el).addEventListener('click', () => {
      if (pt) { Object.assign(files, pytestFiles(code)); show(current); $('.runner-stdin textarea', el).value = code.run.args || ''; out.innerHTML = '<span class="muted">The pytest report will appear here.</span>'; status.textContent = 'All files are back to the original.'; return; }
      ta.value = code.src.replace(/\n$/, ''); sync(); out.innerHTML = '<span class="muted">Output will appear here.</span>';
    });
    $('[data-run]', el).addEventListener('click', async () => {
      const btn = $('[data-run]', el); btn.disabled = true; out.textContent = '';
      const stdinEl = $('.runner-stdin textarea', el);
      const stdin = stdinEl ? stdinEl.value.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === '')) : [];
      let any = false;
      const write = (t, err) => { any = true; const s = document.createElement('span'); if (err) s.className = 'err'; s.textContent = t; out.appendChild(s); out.scrollTop = 1e6; };
      try {
        await new Promise(r => setTimeout(r, 30));
        if (pt) {
          // The report is as wide as the box, so its lines do not wrap: at most 79 characters, like a Windows terminal.
          // pytest ignores a width below 40, so on a narrow phone the text gets a little smaller instead.
          const fits = () => {
            const probe = document.createElement('span'); probe.textContent = '='.repeat(10); out.replaceChildren(probe);
            const n = Math.floor((out.clientWidth - 28 - 8) / (probe.getBoundingClientRect().width / 10));   // 28: padding, 8: scrollbar
            out.replaceChildren(); return n;
          };
          out.style.fontSize = ''; if (fits() < 40) out.style.fontSize = '0.74rem';
          const r = await window.PyRunner.runPytest(files, stdin.join(' '), m => (status.textContent = m), Math.max(40, Math.min(79, fits())));
          for (const line of r.text.split(/(?<=\n)/)) write(line, /^(E  |FAILED |ERROR )/.test(line));
          out.scrollTop = 0; status.textContent = pytestVerdict(r);
          return;
        }
        await window.PyRunner.run(ta.value, stdin, code.files || {}, write, m => (status.textContent = m));
        if (!any) out.innerHTML = '<span class="muted">(The program ran and printed nothing.)</span>';
        status.textContent = 'Finished.';
      } catch (e) {
        out.innerHTML = `<span class="err">${esc(e.message || String(e))}</span>`; status.textContent = '';
      } finally { btn.disabled = false; }
    });
  }

  /* ---------------- quiz ---------------- */
  function quiz(lessonId, qs) {
    return `<div class="quiz" data-lesson="${lessonId}">${qs.map((q, qi) => `
      <div class="quiz-q" data-q="${qi}" data-answer="${q.answer}"><fieldset><legend>${qi + 1}. ${inline(q.q)}</legend>
        ${q.options.map((o, oi) => `<label class="quiz-opt" data-o="${oi}"><input type="radio" name="${lessonId}-q${qi}" value="${oi}"><span><span class="o-text">${inline(o[0])}</span><span class="why" hidden></span></span></label>`).join('')}
        <button class="btn small" type="button" data-check>Check answer</button>
        <div class="quiz-feedback" aria-live="polite"></div></fieldset></div>`).join('')}
      <p class="quiz-score" hidden aria-live="polite"></p></div>`;
  }
  function mountQuiz(el, qs) {
    const lessonId = el.dataset.lesson; const results = {};
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-check]'); if (!b) return;
      const box = b.closest('.quiz-q'); const qi = +box.dataset.q; const q = qs[qi];
      const chosen = $('input:checked', box);
      const fb = $('.quiz-feedback', box);
      if (!chosen) { fb.className = 'quiz-feedback no'; fb.textContent = 'Choose an answer first.'; return; }
      const pick = +chosen.value; const ok = pick === q.answer;
      $$('.quiz-opt', box).forEach((lab, oi) => {
        lab.classList.toggle('right', oi === q.answer);
        lab.classList.toggle('wrong', oi === pick && !ok);
        const why = $('.why', lab); why.hidden = false;
        why.innerHTML = `<b>${oi === q.answer ? 'Correct answer.' : 'Not this one.'}</b> ${inline(q.options[oi][1])}`;
      });
      fb.className = 'quiz-feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = ok ? 'Correct! Read the explanations to see why the others do not fit.' : 'Not quite. That is fine: the explanations below show why, and you can try again.';
      if (!(qi in results)) results[qi] = ok;
      b.textContent = 'Check again';
      if (Object.keys(results).length === qs.length) {
        const score = Object.values(results).filter(Boolean).length;
        const s = quizScores(); s[lessonId] = { score, total: qs.length, at: Date.now() }; store.set('pyweb.quiz', s);
        const p = $('.quiz-score', el); p.hidden = false;
        p.textContent = `First-try score: ${score} of ${qs.length}. ${score === qs.length ? 'Excellent work!' : 'Every wrong answer is a clue about what to reread. Nice effort.'}`;
      }
    });
  }

  /* ---------------- pages ---------------- */
  function setTitle(t) { document.title = t ? `${t} | Python for the Web, from Zero` : 'Python for the Web, from Zero'; }

  function pageHome() {
    setTitle('');
    const last = store.get('pyweb.last', null);
    const next = READY.find(l => !progress()[l.id]) || READY[0];
    const resume = last && progress()[last] ? next : (last ? byId[last] : null);
    const demo = { lang: 'python', file: 'hello.py', src: 'name = "friend"\nprint(f"Hello, {name}!")\nprint("You are about to learn Python.")', stdin: [] };
    main.innerHTML = `
      <section class="hero">
        <div>
          <h1>Learn to build for the web with <span class="hl">Python</span>, from your very first line.</h1>
          <p class="lede">No experience needed. We start by installing Python and finish with real web apps you publish online. Every step explains <strong>why</strong> the code works, so you can reason about it yourself.</p>
          <div class="hero-actions">
            <a class="btn" href="#/lesson/${(resume || next).id}">${resume ? 'Continue: ' + esc(resume.title) : 'Start lesson 1'}</a>
            <a class="btn secondary" href="#/course">See the full course</a>
          </div>
        </div>
        <div class="hero-demo">${runner(demo, 'Try Python right now: press Run')}</div>
      </section>
      <section class="promise" aria-label="How this course teaches">
        <div><h3>Understand, don't copy</h3><p>Every example comes with a line-by-line explanation and a step-through view that shows variables changing.</p></div>
        <div><h3>Run code in your browser</h3><p>Python lessons have a live editor. Change the code, press Run, and see what happens. Nothing to install at first.</p></div>
        <div><h3>Errors are clues</h3><p>Each lesson shows the mistakes beginners make, the exact error message, and how to fix it.</p></div>
      </section>
      <section class="path"><h2>Your path</h2>${pathList()}</section>`;
    $$('.runner', main).forEach(mountRunner);
  }

  function pathList() {
    const p = progress();
    return `<ol class="path-list">${COURSE.modules.map(m => {
      const ready = m.lessons.filter(([id]) => LESSONS[id]);
      const done = ready.filter(([id]) => p[id]).length;
      const complete = ready.length && done === ready.length;
      const first = ready[0];
      return `<li class="${!ready.length ? 'soon' : ''} ${complete ? 'complete' : ''}"><span class="path-num" aria-hidden="true">${m.n}</span>
        <div><h3>${first ? `<a href="#/lesson/${first[0]}">Module ${m.n}: ${esc(m.title)}</a>` : `Module ${m.n}: ${esc(m.title)}`}</h3><p>${esc(m.blurb)}</p></div>
        <span class="badge ${ready.length ? 'ready' : ''}">${ready.length ? `${done} of ${ready.length} done` : 'Coming next'}</span></li>`;
    }).join('')}</ol>`;
  }

  function pageCourse() {
    setTitle('Course overview');
    const p = progress();
    main.innerHTML = `<div class="page-wide"><h1>Course overview</h1>
      <p class="lede" style="max-width:62ch;color:var(--ink-2);font-size:1.1rem">Nine modules, in order. Each lesson follows the same pattern: a goal, an analogy, a plain-English explanation, code explained line by line, a step-through, common mistakes, an exercise, and a quiz.</p>
      ${diagram('roadmap')}
      ${COURSE.modules.map(m => `<section class="module-block" aria-labelledby="mod-${m.n}">
        <div><div class="mod-num" aria-hidden="true">${m.n}</div><h2 id="mod-${m.n}">${esc(m.title)}</h2><p class="mod-blurb">${esc(m.blurb)}</p></div>
        <ol class="lesson-list">${m.lessons.map(([id, title], i) => {
          const L = LESSONS[id];
          const inner = `<span class="tick ${p[id] ? 'done' : ''} ${L ? '' : 'locked'}" aria-hidden="true"></span><span class="l-num">${m.n}.${i + 1}</span><span class="l-title">${esc(title)}</span><span class="l-min">${L ? (L.minutes || 20) + ' min' : 'Coming soon'}</span>`;
          return `<li>${L ? `<a href="#/lesson/${id}">${inner}<span class="sr-only">${p[id] ? ' (completed)' : ''}</span></a>` : `<span class="soon">${inner}</span>`}</li>`;
        }).join('')}</ol></section>`).join('')}</div>`;
  }

  function codeSection(lesson, code) {
    const list = Array.isArray(code) ? code : [code];
    const one = c => codeBlock(c, { annotated: true });
    return list.length > 1 ? tabs(list, one) : one(list[0]);
  }
  function breakdown(code) {
    const list = Array.isArray(code) ? code : [code];
    const one = c => {
      const src = c.src.replace(/\n$/, '').split('\n');
      const items = Object.keys(c.notes || {}).map(Number).sort((a, b) => a - b).map(n => {
        const note = c.notes[n]; const [what, why] = Array.isArray(note) ? note : [note, ''];
        let text = src[n - 1] || '';
        if (c.lang === 'terminal') text = text.replace(PROMPT, '');
        return `<li><span class="b-line">Line ${n}</span><div><span class="b-code">${esc(text.trim() || ' ')}</span><div>${inline(what)}</div>${why ? `<div class="b-why"><b>Why it's needed:</b> ${inline(why)}</div>` : ''}</div></li>`;
      });
      return `<ol class="breakdown">${items.join('')}</ol>`;
    };
    return list.length > 1 ? tabs(list, one) : one(list[0]);
  }

  function pageLesson(id) {
    const meta = byId[id]; const L = LESSONS[id];
    if (!meta) return pageNotFound();
    if (!L) return pageSoon(meta);
    setTitle(meta.title);
    store.set('pyweb.last', id);
    const idx = READY.findIndex(l => l.id === id);
    const prev = READY[idx - 1], next = READY[idx + 1];
    const code = L.code;
    const mainCode = Array.isArray(code) ? code[0] : code;
    const isPy = mainCode && mainCode.lang === 'python';
    const sec = [];
    const S = (key, title, html) => { if (html) sec.push({ key, title, html }); };

    S('analogy', 'Picture it', L.analogy && `<div class="analogy"><span class="glyph" aria-hidden="true">${L.analogy.icon || '💡'}</span><div>${md(L.analogy.md || L.analogy)}</div></div>`);
    S('explain', 'The idea in plain English', md(L.explain) + (L.diagram ? diagram(L.diagram) : ''));
    (L.sections || []).forEach((s, i) => S('more' + i, s.h, (s.md ? md(s.md) : '') + (s.tabs ? tabs(s.tabs, t => md(t.md)) : '') + (s.code ? codeBlock(s.code, { annotated: true }) + (s.code.notes ? `<details class="hint"><summary>Show all the notes as a list</summary>${breakdown(s.code)}</details>` : '') + (isFlask(s.code) ? `<details class="hint"><summary>Run this step here (all its files are included)</summary>${window.FlaskLab.render(s.code, s.h)}</details>` : '') + (isPytest(s.code) ? runner(s.code) : '') : '') + (s.diagram ? diagram(s.diagram) : '')));
    if (code) {
      S('code', 'The code', `<p>${isPy ? 'Here is the complete program.' : 'Here is the complete example.'} <strong>Hover over, click, or tab to a line</strong> to see what it does.</p>` + codeSection(L, code));
      S('breakdown', 'Line by line', `<p>What each line does, and why it needs to be there.</p>` + breakdown(code));
      const trace = isPy && mainCode.trace ? stepper(id, mainCode) : '';
      S('run-trace', 'What happens when you run this', (trace ? md(L.walkthrough || 'Press **Next step** to walk through the program one line at a time. The highlighted line is the one Python is **about to run**. Watch the variables table: values that just changed are highlighted.') + trace : md(L.walkthrough)));
      S('output', 'Expected output', L.output != null ? `<div class="output-block"><span class="label">${isPy ? 'When you run the program, you should see:' : (Array.isArray(code) && code[0].label ? `Example output (${esc(code[0].label)}; other systems look similar):` : 'You should see something like:')}</span>${esc(L.output)}</div>` : '');
      if (isSql(mainCode)) S('try-run', 'Run it yourself', `<p>This is a real SQLite database running in your browser. Change a value or a condition, predict the result, then press <strong>Run SQL</strong>.</p>` + window.SqlRunner.render(mainCode, 'Run the SQL'));
      if (isFlask(mainCode)) S('try-run', 'Run your Flask app', `<p>This is your real Flask app, running inside your browser. Press <strong>Run app</strong>, then visit pages with the address bar, click links, and submit forms. Every request appears in the server log, like the terminal on your own computer.</p>` + window.FlaskLab.render(mainCode, 'Run ' + (mainCode.file || 'app.py')));
      if (isPlayable(mainCode)) S('try-run', 'Try it live', `<p>Change something (a word, a colour, a number) and watch the result update. Predict what will happen first, then check.</p>` + playground(mainCode, mainCode.file ? 'Edit ' + mainCode.file : 'Try it live'));
      if (isPytest(mainCode)) S('try-run', 'Run the tests yourself', `<p>This is real pytest running in your browser. Every file has a tab. Change something in the app or in a test, predict which tests will fail, then press <strong>Run tests</strong> to check your prediction.</p>` + runner(mainCode));
      else if (isPy && mainCode.run) S('try-run', 'Run it yourself', `<p>This is real Python running in your browser. Change something (a name, a number), predict what will happen, then press <strong>Run</strong> to check your prediction.</p>` + runner(mainCode, mainCode.file ? 'Run ' + mainCode.file : 'Run it here'));
    }
    S('mistakes', 'Common mistakes', (L.mistakes || []).length ? `<p>Errors are clues, not failures. Every programmer sees these messages daily. Learn to recognize them and they stop being scary.</p>` + L.mistakes.map(m => `
      <details class="mistake"><summary>${inline(m.title)}</summary><div class="m-body">${md(m.md)}
        ${m.code ? codeBlock(m.code) : ''}${m.error ? `<p><strong>The error you will see:</strong></p><div class="err-block">${esc(m.error)}</div>` : ''}
        ${m.fix ? `<p><strong>How to fix it:</strong></p>${md(m.fix)}` : ''}${m.fixed ? codeBlock(m.fixed) : ''}</div></details>`).join('') : '');
    if (L.project) {
      const P = L.project;
      S('project', 'Mini-project: ' + P.title, md(P.md) + (P.code ? codeBlock(P.code, { annotated: true }) : '') + (P.output ? `<div class="output-block"><span class="label">Example run:</span>${esc(P.output)}</div>` : '') + (P.code && P.code.run ? runner(P.code, 'Play with ' + (P.code.file || 'the project')) : '') + (isPlayable(P.code) ? playground(P.code, 'Edit ' + (P.code.file || 'the project')) : '') + (isFlask(P.code) ? window.FlaskLab.render(P.code, 'Run the project') : '') + (isSql(P.code) ? window.SqlRunner.render(P.code, 'Run the project') : ''));
    }
    if (L.exercise) {
      const E = L.exercise;
      const runnable = E.starter && E.starter.lang === 'python';
      S('exercise', 'Try it yourself', `<div class="exercise">${md(E.md)}
        ${E.starter ? (isSql(E.starter) ? window.SqlRunner.render(E.starter, 'Your workspace') : isFlask(E.starter) ? window.FlaskLab.render(E.starter, 'Your workspace') : runnable ? runner(E.starter, 'Your workspace') : isPlayable(E.starter) ? playground(E.starter, 'Your workspace') : codeBlock(E.starter)) : ''}
        ${(E.hints || []).map((h, i) => `<details class="hint"><summary>Hint ${i + 1}</summary>${md(h)}</details>`).join('')}
        ${E.solution ? `<details class="solution"><summary>Show a solution</summary><p>Try on your own first. Struggling a bit is how learning sticks.</p>${codeBlock(E.solution)}${md(E.solutionMd)}${E.output ? `<div class="output-block"><span class="label">Output:</span>${esc(E.output)}</div>` : ''}</details>` : ''}</div>`);
    }
    S('quiz', 'Check your understanding', (L.quiz || []).length ? `<p>Pick an answer and press <strong>Check answer</strong>. You'll see an explanation for every option.</p>` + quiz(id, L.quiz) : '');

    const done = !!progress()[id];
    main.innerHTML = `<article class="page lesson">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/course">Course</a> / Module ${meta.module.n}: ${esc(meta.module.title)}</nav>
      <h1>${esc(meta.title)}</h1>
      <div class="lesson-meta"><span>Lesson ${meta.module.n}.${meta.index}</span><span>About ${L.minutes || 20} minutes</span>${done ? '<span style="color:var(--ok);font-weight:700">Completed</span>' : ''}</div>
      <nav aria-label="Jump to a part of this lesson"><ul class="lesson-jump">${sec.map(s => `<li><a href="#/lesson/${id}/${s.key}">${esc(s.title.replace(/^Mini-project: .*/, 'Mini-project'))}</a></li>`).join('')}<li><a href="#/lesson/${id}/recap">Recap</a></li></ul></nav>
      <section class="goal" aria-labelledby="goal-h"><h2 id="goal-h">By the end of this lesson you will be able to…</h2><ul>${(L.goal || []).map(g => `<li>${inline(g)}</li>`).join('')}</ul></section>
      ${sec.map(s => `<section id="${s.key}" aria-labelledby="h-${s.key}"><h2 id="h-${s.key}">${inline(s.title)}</h2>${s.html}</section>`).join('')}
      <section class="recap" id="recap" aria-labelledby="h-recap"><h2 id="h-recap">Recap</h2><ul>${(L.recap || []).map(r => `<li>${inline(r)}</li>`).join('')}</ul></section>
      <div class="lesson-end">
        <div class="complete-row"><button class="btn ${done ? 'done' : ''}" type="button" id="completeBtn" aria-pressed="${done}">${done ? 'Completed ✓ (click to undo)' : 'Mark lesson complete'}</button>
        <span style="color:var(--ink-3)">Your progress is saved in this browser.</span></div>
        <nav class="pager" aria-label="Lesson navigation">
          ${prev ? `<a class="prev" href="#/lesson/${prev.id}" rel="prev"><span class="dir">Previous lesson</span><span class="t">${esc(prev.title)}</span></a>` : ''}
          ${next ? `<a class="next" href="#/lesson/${next.id}" rel="next"><span class="dir">Next lesson</span><span class="t">${esc(next.title)}</span></a>` : `<a class="next" href="#/progress"><span class="dir">You've reached the newest lesson</span><span class="t">See your progress</span></a>`}
        </nav>
      </div></article>`;

    const notes = mainCode && mainCode.notes ? mainCode.notes : {};
    $$('.stepper', main).forEach(el => mountStepper(el, notes));
    $$('.runner:not(.playground):not(.flasklab):not(.sqlbox)', main).forEach(mountRunner);
    $$('.sqlbox', main).forEach(el => window.SqlRunner.mount(el));
    $$('.flasklab', main).forEach(el => window.FlaskLab.mount(el));
    $$('.playground', main).forEach(mountPlayground);
    $$('.quiz', main).forEach(el => mountQuiz(el, L.quiz));
    $('#completeBtn').addEventListener('click', () => {
      const now = !progress()[id]; setComplete(id, now);
      toast(now ? 'Lesson complete. Nice work!' : 'Marked as not complete.');
      const b = $('#completeBtn'); b.classList.toggle('done', now); b.setAttribute('aria-pressed', now);
      b.textContent = now ? 'Completed ✓ (click to undo)' : 'Mark lesson complete';
    });
  }

  function pageSoon(meta) {
    setTitle(meta.title);
    main.innerHTML = `<div class="page"><nav class="crumbs"><a href="#/course">Course</a> / Module ${meta.module.n}</nav><h1>${esc(meta.title)}</h1>
      <aside class="callout note"><span class="c-title">This lesson is coming next</span><p>The course is being built module by module. While you wait, work through the lessons that are ready: this one builds on them.</p></aside>
      <p><a class="btn" href="#/course">Back to the course overview</a></p></div>`;
  }
  function pageNotFound() {
    setTitle('Page not found');
    main.innerHTML = `<div class="page"><h1>That page doesn't exist</h1><p>The link may be mistyped, or the page may have moved. Try the <a href="#/course">course overview</a> or the search box at the top.</p></div>`;
  }

  function pageGlossary(focus) {
    setTitle('Glossary');
    const keys = Object.keys(GLOSSARY).sort((a, b) => GLOSSARY[a].term.localeCompare(GLOSSARY[b].term));
    const groups = {};
    keys.forEach(k => { const L0 = GLOSSARY[k].term[0].toUpperCase(); const letter = /[A-Z]/.test(L0) ? L0 : '#'; (groups[letter] = groups[letter] || []).push(k); });
    const letters = Object.keys(groups).sort();
    main.innerHTML = `<div class="page"><h1>Glossary</h1>
      <p>Every term used in the course, in plain language. In lessons, <span class="term" tabindex="0" role="button" data-term="variable">highlighted words</span> show these definitions when you hover over, tap, or tab to them.</p>
      <label for="gFilter" class="sr-only">Filter the glossary</label><input id="gFilter" class="glossary-filter" type="search" placeholder="Filter terms, for example: loop">
      <nav class="glossary-index" aria-label="Jump to letter">${letters.map(l => `<a href="#/glossary/letter-${l}">${l}</a>`).join('')}</nav>
      <div id="gList">${letters.map(l => `<section data-letter><h2 class="letter-h" id="letter-${l}">${l}</h2><dl class="glossary">${groups[l].map(k => {
        const g = GLOSSARY[k]; const w = byId[g.where];
        return `<div data-gkey="${esc(k)} ${esc(g.term.toLowerCase())}"><dt id="g-${esc(k.replace(/[^a-z0-9]+/g, '-'))}">${esc(g.term)}</dt><dd>${esc(g.def)}${w ? `<span class="seen">First taught in ${w.ready ? `<a href="#/lesson/${w.id}">Lesson ${w.module.n}.${w.index}: ${esc(w.title)}</a>` : `Lesson ${w.module.n}.${w.index}: ${esc(w.title)}`}</span>` : ''}</dd></div>`;
      }).join('')}</dl></section>`).join('')}</div></div>`;
    $('#gFilter').addEventListener('input', e => {
      const q = e.target.value.trim().toLowerCase();
      $$('[data-gkey]', main).forEach(d => { d.hidden = q && !(d.dataset.gkey + ' ' + d.textContent.toLowerCase()).includes(q); });
      $$('[data-letter]', main).forEach(s => { s.hidden = !$$('[data-gkey]', s).some(d => !d.hidden); });
    });
    if (focus) {
      const el = focus.startsWith('letter-') ? document.getElementById(focus) : document.getElementById('g-' + focus.replace(/[^a-z0-9]+/g, '-'));
      if (el) setTimeout(() => { el.scrollIntoView({ block: 'start' }); el.style.background = 'var(--marker-soft)'; }, 30);
    }
  }

  function pageProgress() {
    setTitle('Your progress');
    const p = progress(), q = quizScores();
    const doneCount = READY.filter(l => p[l.id]).length;
    const quizzes = Object.values(q); const qTotal = quizzes.reduce((a, s) => a + s.total, 0), qRight = quizzes.reduce((a, s) => a + s.score, 0);
    const next = READY.find(l => !p[l.id]);
    main.innerHTML = `<div class="page"><h1>Your progress</h1>
      <p>Saved in this browser only. ${next ? `Up next: <a href="#/lesson/${next.id}">${esc(next.title)}</a>.` : 'You have finished every available lesson. Fantastic work!'}</p>
      <div class="marker-bar big-bar" role="progressbar" aria-valuenow="${pct()}" aria-valuemin="0" aria-valuemax="100" aria-label="Course progress"><span style="width:${pct()}%"></span></div>
      <div class="stats">
        <div class="stat"><div class="v">${pct()}%</div><div class="k">of available lessons complete</div></div>
        <div class="stat"><div class="v">${doneCount} / ${READY.length}</div><div class="k">lessons complete (${ALL.length} planned in total)</div></div>
        <div class="stat"><div class="v">${qTotal ? Math.round(qRight / qTotal * 100) + '%' : '–'}</div><div class="k">first-try quiz score (${quizzes.length} quizzes taken)</div></div>
      </div>
      ${COURSE.modules.map(m => {
        const ready = m.lessons.filter(([id]) => LESSONS[id]); const d = ready.filter(([id]) => p[id]).length;
        return `<section class="prog-mod"><h3>Module ${m.n}: ${esc(m.title)} <span>${ready.length ? `${d} of ${ready.length}` : 'coming soon'}</span></h3>
          <div class="marker-bar" aria-hidden="true"><span style="width:${ready.length ? d / ready.length * 100 : 0}%"></span></div>
          ${ready.length ? `<ul>${ready.map(([id, t]) => `<li><span class="tick ${p[id] ? 'done' : ''}" aria-hidden="true"></span><a href="#/lesson/${id}">${esc(t)}</a><span class="sr-only">${p[id] ? 'complete' : 'not complete'}</span>${q[id] ? `<span class="qs">quiz ${q[id].score}/${q[id].total}</span>` : ''}</li>`).join('')}</ul>` : ''}</section>`;
      }).join('')}
      <hr><button class="btn secondary small" type="button" id="resetProg">Reset all progress</button></div>`;
    $('#resetProg').addEventListener('click', () => {
      if (confirm('Erase all saved progress and quiz scores in this browser? This cannot be undone.')) {
        store.set('pyweb.progress', {}); store.set('pyweb.quiz', {}); renderToc(); pageProgress(); toast('Progress reset.');
      }
    });
  }

  /* ---------------- search ---------------- */
  const INDEX = READY.map(l => {
    const L = LESSONS[l.id];
    const codes = [].concat(L.code || []);
    const body = [L.goal, L.analogy && L.analogy.md, L.explain, (L.sections || []).map(s => [s.h, s.md, (s.tabs || []).map(t => t.md)]), L.walkthrough,
      codes.map(c => c.src), (L.mistakes || []).map(m => [m.title, m.md, m.error, m.fix]), L.project && [L.project.title, L.project.md], L.exercise && L.exercise.md, L.recap].flat(4).filter(Boolean).map(plain).join(' ');
    return { type: 'lesson', id: l.id, title: l.title, meta: `Lesson ${l.module.n}.${l.index} · ${l.module.title}`, body, href: `#/lesson/${l.id}` };
  }).concat(Object.keys(GLOSSARY).map(k => ({ type: 'term', id: k, title: GLOSSARY[k].term, meta: 'Glossary', body: GLOSSARY[k].def, href: `#/glossary/${encodeURIComponent(k)}` })));

  function search(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return [];
    return INDEX.map(r => {
      const t = r.title.toLowerCase(), b = r.body.toLowerCase(); let score = 0;
      for (const w of words) {
        const inT = t.includes(w), inB = b.includes(w);
        if (!inT && !inB) return null;
        score += (inT ? 10 : 0) + (inB ? Math.min(5, b.split(w).length - 1) : 0) + (r.type === 'term' && t === w ? 20 : 0);
      }
      let snip = '';
      const pos = b.indexOf(words[0]);
      if (pos >= 0) { const s = Math.max(0, pos - 50); snip = (s ? '…' : '') + r.body.slice(s, pos + 90) + '…'; }
      return { ...r, score, snip };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
  }
  const markWords = (text, q) => { let h = esc(text); q.split(/\s+/).filter(w => w.length > 1).forEach(w => { h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; };

  const sIn = $('#searchInput'), sOut = $('#searchResults');
  let sSel = -1;
  function closeSearch() { sOut.hidden = true; sIn.setAttribute('aria-expanded', 'false'); sSel = -1; }
  sIn.addEventListener('input', () => {
    const q = sIn.value.trim();
    if (!q) return closeSearch();
    const res = search(q).slice(0, 8);
    sOut.innerHTML = res.length ? res.map((r, i) => `<a href="${r.href}" role="option" id="sr-${i}" aria-selected="false"><div class="r-title">${markWords(r.title, q)}</div><div class="r-meta">${esc(r.meta)}</div>${r.snip && r.type === 'lesson' ? `<div class="r-snip">${markWords(r.snip, q)}</div>` : ''}</a>`).join('') + `<a href="#/search/${encodeURIComponent(q)}" role="option" id="sr-${res.length}" aria-selected="false"><div class="r-meta">See all results for “${esc(q)}”</div></a>`
      : `<div class="empty">No matches for “${esc(q)}”. Try a simpler word, like “loop” or “install”.</div>`;
    sOut.hidden = false; sIn.setAttribute('aria-expanded', 'true'); sSel = -1;
  });
  sIn.addEventListener('keydown', e => {
    const items = $$('a', sOut);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!items.length) return;
      sSel = (sSel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((a, i) => a.setAttribute('aria-selected', i === sSel));
      sIn.setAttribute('aria-activedescendant', items[sSel].id);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      location.hash = sSel >= 0 && items[sSel] ? items[sSel].getAttribute('href') : '#/search/' + encodeURIComponent(sIn.value.trim());
      closeSearch(); sIn.blur();
    }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) closeSearch(); else if (e.target.closest('.search-results a')) { closeSearch(); sIn.value = ''; } });

  function pageSearch(q) {
    setTitle('Search');
    const res = search(q);
    main.innerHTML = `<div class="page"><h1>Search results</h1><p>${res.length} result${res.length === 1 ? '' : 's'} for “${esc(q)}”.</p>
      <div class="search-page">${res.map(r => `<p><a href="${r.href}"><strong>${markWords(r.title, q)}</strong></a><br><small style="color:var(--ink-3)">${esc(r.meta)}</small>${r.snip ? `<br>${markWords(r.snip, q)}` : ''}</p>`).join('') || '<p>Nothing matched. Try fewer or simpler words.</p>'}</div></div>`;
  }

  /* ---------------- sidebar TOC ---------------- */
  function renderToc() {
    const p = progress(); const cur = (location.hash.match(/^#\/lesson\/([\w-]+)/) || [])[1];
    const open = store.get('pyweb.tocOpen', null);
    $('#toc').innerHTML = `<a href="#/course" style="display:block;padding:6px 8px 10px;font-weight:700">Course overview</a>` + COURSE.modules.map(m => {
      const has = m.lessons.some(([id]) => id === cur);
      const expanded = open && m.n in open ? open[m.n] : (has || (cur ? false : m.n <= 0));
      return `<div class="toc-module"><button type="button" aria-expanded="${expanded || has}" data-mod="${m.n}"><span class="num">${m.n}</span><span>${esc(m.title)}</span><span class="chev" aria-hidden="true">▾</span></button>
      <ol ${expanded || has ? '' : 'hidden'}>${m.lessons.map(([id, t], i) => LESSONS[id]
        ? `<li><a href="#/lesson/${id}" ${id === cur ? 'aria-current="page"' : ''}><span class="tick ${p[id] ? 'done' : ''}" aria-hidden="true"></span><span>${m.n}.${i + 1} ${esc(t)}<span class="sr-only">${p[id] ? ' (complete)' : ''}</span></span></a></li>`
        : `<li><span class="soon"><span class="tick locked" aria-hidden="true"></span><span>${m.n}.${i + 1} ${esc(t)}<span class="sr-only"> (coming soon)</span></span></span></li>`).join('')}</ol></div>`;
    }).join('');
    $('#sideProgressText').textContent = pct() + '%';
    $('#sideProgressBar').style.width = pct() + '%';
  }
  $('#toc').addEventListener('click', e => {
    const b = e.target.closest('button[data-mod]'); if (b) {
      const ex = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', ex); b.nextElementSibling.hidden = !ex;
      const o = store.get('pyweb.tocOpen', {}) || {}; o[b.dataset.mod] = ex; store.set('pyweb.tocOpen', o);
    }
    if (e.target.closest('a')) closeMenu();
  });

  /* ---------------- menu, theme, toast ---------------- */
  const sidebar = $('#sidebar'), scrim = $('#scrim'), menuBtn = $('#menuBtn');
  function closeMenu() { sidebar.classList.remove('open'); scrim.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => { const o = !sidebar.classList.contains('open'); sidebar.classList.toggle('open', o); scrim.hidden = !o; menuBtn.setAttribute('aria-expanded', o); if (o) { const a = $('a', sidebar); a && a.focus(); } });
  scrim.addEventListener('click', closeMenu);
  const themeBtn = $('#themeBtn');
  const syncThemeLabel = () => themeBtn.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  themeBtn.addEventListener('click', () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('pyweb.theme', t); } catch { /* storage blocked */ } syncThemeLabel(); });
  syncThemeLabel();
  let toastT; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

  /* ---------------- router ---------------- */
  let lastPage = '';
  // The "Skip to content" link must not change the hash: "#main" is not a route and would show "page not found".
  $('.skip').addEventListener('click', e => { e.preventDefault(); main.focus(); main.scrollIntoView({ block: 'start' }); });
  function route() {
    let h = location.hash || '#/';
    if (!h.startsWith('#/')) {         // a plain in-page anchor, not a route: leave the page as it is
      if (lastPage) return;
      h = '#/';
    }
    const parts = h.slice(2).split('/').map(decodeURIComponent);
    const page = parts[0] + '/' + (parts[1] || '');
    hideTip(); closeMenu();
    const samePage = page === lastPage && parts[0] === 'lesson';
    if (!samePage) {
      if (parts[0] === '' ) pageHome();
      else if (parts[0] === 'course') pageCourse();
      else if (parts[0] === 'lesson') pageLesson(parts[1]);
      else if (parts[0] === 'glossary') pageGlossary(parts[1]);
      else if (parts[0] === 'progress') pageProgress();
      else if (parts[0] === 'search') pageSearch(parts.slice(1).join('/'));
      else pageNotFound();
      renderToc();
      $$('.top-links a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#/' + parts[0]));
      if (a11yFocusNext) main.focus({ preventScroll: true });
      a11yFocusNext = true;
    }
    lastPage = page;
    const anchor = parts[0] === 'lesson' ? parts[2] : null;
    if (anchor) { const el = document.getElementById(anchor); if (el) el.scrollIntoView({ block: 'start' }); }
    else if (!samePage && parts[0] !== 'glossary') window.scrollTo(0, 0);
  }
  let a11yFocusNext = false;
  window.addEventListener('hashchange', route);
  route();
})();
