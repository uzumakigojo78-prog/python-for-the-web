// usage: node cdp.js <url> <jsExpressionReturningStringOrEmpty> [timeoutSec]
const { spawn } = require('child_process');
const os = require('os'), path = require('path'), fs = require('fs');
const [url, expr = "(document.getElementById('res').textContent.startsWith('DONE')&&document.getElementById('res').textContent)||''", tsec = '200'] = process.argv.slice(2);
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'edgecdp-'));
const port = 9300 + Math.floor(Math.random() * 500);
const p = spawn(edge, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, url], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs;
  for (let i = 0; i < 50; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (tabs.find(t => t.type === 'page')) break; } catch {} await sleep(200); }
  const tab = tabs.find(t => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); let id = 0; const pend = {}; const logs = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } if (d.method === 'Runtime.consoleAPICalled' && ['error','warning'].includes(d.params.type)) logs.push(d.params.args.map(a => a.value ?? a.description).join(' ')); if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)); };
  await new Promise(r => ws.onopen = r);
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable');
  const end = Date.now() + (+tsec) * 1000; let val = '';
  while (Date.now() < end) { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); val = r.result?.result?.value; if (val) break; await sleep(1000); }
  console.log('RESULT:', val || '(timeout)'); if (logs.length) console.log('CONSOLE:', logs.slice(0, 8).join('\n'));
  p.kill(); process.exit(0);
})();
