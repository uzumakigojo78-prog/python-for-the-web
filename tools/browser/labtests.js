// Runs every Flask example of the given lessons inside real Pyodide, in headless Edge.
// usage: node tools/browser/labtests.js m5-4 m5-5
const { spawn, spawnSync } = require('child_process');
const path = require('path');
const py = path.join(__dirname, '../../.venv/Scripts/python.exe');
const srv = spawn(py, [path.join(__dirname, 'srv.py')], { stdio: 'ignore' }); // a second server fails quietly and the first one is used
setTimeout(() => {
  spawnSync('node', [path.join(__dirname, 'cdp.js'), 'http://127.0.0.1:8765/tools/browser/labtests.html#' + process.argv.slice(2).join(',')], { stdio: 'inherit' });
  srv.kill();
}, 1200);
