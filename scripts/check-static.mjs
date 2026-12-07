import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ignored = new Set([
  'node_modules',
  'test-results',
  'playwright-report',
  'blob-report',
  '.cache',
  'coverage',
  '.git'
]);
const failures = [];

function walk(dir, extensions) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, extensions));
    else if (extensions.includes(path.extname(entry.name))) out.push(full);
  }
  return out;
}

const jsFiles = walk(root, ['.js', '.cjs', '.mjs']);
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch {
    failures.push('syntax: ' + path.relative(root, file));
  }
}

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
const localRefs = [...new Set(refs.filter((ref) => ref && !/^(?:[a-z]+:|#|\/\/)/i.test(ref)))];
for (const ref of localRefs) {
  const clean = ref.split('?')[0];
  if (clean === '' || clean === './') continue;
  if (!fs.existsSync(path.resolve(root, clean))) failures.push('missing html asset: ' + ref);
}

const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const cssRefs = [...css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map((match) => match[2]);
for (const ref of new Set(cssRefs)) {
  if (/^(?:data:|https?:|\/)/i.test(ref)) continue;
  if (!fs.existsSync(path.resolve(root, ref))) failures.push('missing css asset: ' + ref);
}

try {
  JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
} catch {
  failures.push('invalid manifest.webmanifest');
}

const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const handled = new Set([...game.matchAll(/action === '([a-z0-9-]+)'/g)].map((match) => match[1]));
handled.add('home');
const rendered = new Set();
for (const match of game.matchAll(/data-action="([^"]*)"/g)) {
  const literal = match[1].trim();
  if (/^[a-z0-9-]+$/.test(literal)) rendered.add(literal);
  for (const quoted of match[1].matchAll(/'([a-z0-9-]+)'/g)) rendered.add(quoted[1]);
}
for (const match of game.matchAll(/dataset\.action = '([a-z0-9-]+)'/g)) rendered.add(match[1]);
for (const action of rendered) {
  if (!handled.has(action)) failures.push('unhandled data-action: ' + action);
}

const testFiles = jsFiles.filter(
  (file) => file.includes(path.sep + 'e2e' + path.sep) || file.includes(path.sep + 'test' + path.sep)
);
for (const file of testFiles) {
  const source = fs.readFileSync(file, 'utf8');
  if (/\b(?:test|describe)\.only\s*\(/.test(source)) failures.push('focused test left in ' + path.relative(root, file));
}

const requiredMeta = ['name="viewport"', 'name="theme-color"', 'rel="manifest"'];
for (const needle of requiredMeta) {
  if (!html.includes(needle)) failures.push('missing meta: ' + needle);
}

if (!fs.existsSync(path.join(root, 'playwright.config.js'))) failures.push('missing playwright.config.js');
if (!fs.existsSync(path.join(root, 'lefthook.yml'))) failures.push('missing lefthook.yml');

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(
  'static checks passed: ' +
    jsFiles.length +
    ' scripts, ' +
    localRefs.length +
    ' html assets, ' +
    rendered.size +
    ' rendered actions'
);
