/* Checks local script, stylesheet and asset references without external packages. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [];
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const ref = match[1];
  if (/^(?:https?:|data:|#)/i.test(ref)) continue;
  refs.push(ref);
}
for (const file of fs.readdirSync(path.join(root, 'css')).filter(f => f.endsWith('.css'))) {
  const css = fs.readFileSync(path.join(root, 'css', file), 'utf8');
  for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    const ref = match[1].trim();
    if (/^(?:https?:|data:|#)/i.test(ref)) continue;
    refs.push(path.posix.join('css', ref));
  }
}
const missing = [...new Set(refs)].filter(ref => !fs.existsSync(path.join(root, ref)));
if (missing.length) {
  console.error('Missing local references:\n' + missing.map(x => ' - ' + x).join('\n'));
  process.exit(1);
}
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const script of scripts) {
  const result = require('node:child_process').spawnSync(process.execPath, ['--check', path.join(root, script)], { encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(result.stderr || `Syntax check failed: ${script}`);
    process.exit(result.status || 1);
  }
}
console.log(`PASS: ${refs.length} local references exist; ${scripts.length} JavaScript files parse cleanly.`);
