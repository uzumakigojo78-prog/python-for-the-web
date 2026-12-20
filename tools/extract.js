// Loads every data script listed in index.html (in order) inside a sandbox and prints
// the lessons + glossary as JSON. Used by tools/check.py.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1])
  .filter(s => /glossary|course|lessons\//.test(s));

const sandbox = { window: {} };
vm.createContext(sandbox);
const loaded = [], missing = [], failed = [];
for (const s of scripts) {
  const file = path.join(root, s);
  if (!fs.existsSync(file)) { missing.push(s); continue; }
  try {
    vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: s });
    loaded.push(s);
  } catch (e) {
    failed.push({ file: s, error: String(e && e.stack || e).split('\n').slice(0, 3).join(' | ') });
  }
}
const w = sandbox.window;
process.stdout.write(JSON.stringify({
  loaded, missing, failed,
  course: w.COURSE,
  lessons: w.LESSONS || {},
  glossary: Object.keys(w.GLOSSARY || {})
}));
