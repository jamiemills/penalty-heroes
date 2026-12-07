import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const map = JSON.parse(fs.readFileSync(path.join(root, 'test', 'impact-map.json'), 'utf8'));
const args = process.argv.slice(2);

function argValue(name, fallback) {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
}

const stagedOnly = args.includes('--staged');
const dryRun = args.includes('--dry-run');
const skipFast = args.includes('--no-fast');
let base = argValue('--base', process.env.BASE_REF || '');

if (!base) {
  const remotes = execFileSync('git', ['-C', root, 'remote'], { encoding: 'utf8' }).split(/\s+/).filter(Boolean);
  base = remotes.includes('origin') ? 'origin/main' : 'HEAD';
}

function git(argsList) {
  return execFileSync('git', ['-C', root].concat(argsList), { encoding: 'utf8' }).split('\n').filter(Boolean);
}

function changedFiles() {
  const files = new Set();
  if (stagedOnly) {
    git(['diff', '--name-only', '--cached']).forEach((file) => files.add(file));
  } else {
    try {
      git(['diff', '--name-only', base]).forEach((file) => files.add(file));
    } catch {}
    git(['diff', '--name-only']).forEach((file) => files.add(file));
    git(['diff', '--name-only', '--cached']).forEach((file) => files.add(file));
  }
  git(['ls-files', '--others', '--exclude-standard']).forEach((file) => files.add(file));
  return [...files].sort();
}

function globToRegex(glob) {
  return new RegExp(
    '^' +
      glob
        .split('*')
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
        .join('.*') +
      '$'
  );
}

const changed = changedFiles();
const tags = new Set();

for (const file of changed) {
  let matched = false;
  for (const [glob, mapped] of Object.entries(map)) {
    if (globToRegex(glob).test(file)) {
      mapped.forEach((tag) => tags.add(tag));
      matched = true;
    }
  }
  if (!matched && !/^(?:\.agents|README\.md|\.gitignore|\.github)/.test(file)) {
    tags.add('@smoke');
  }
}

if (tags.size === 0 && changed.some((file) => !/^(?:\.agents|README\.md|\.gitignore|\.github)/.test(file))) {
  tags.add('@smoke');
}

const list = [...tags].sort();
console.log('changed files:');
console.log(changed.length ? changed.map((file) => '  ' + file).join('\n') : '  (none)');
console.log('selected browser tags: ' + (list.length ? list.join(', ') : '(none)'));

if (dryRun) process.exit(0);

if (!skipFast) {
  const fast = spawnSync('npm', ['run', 'test:fast'], { cwd: root, stdio: 'inherit', env: process.env });
  if (fast.status !== 0) process.exit(fast.status || 1);
}

if (list.length) {
  const result = spawnSync('npx', ['playwright', 'test', '--grep', list.join('|'), '--project=chromium'], {
    cwd: root,
    stdio: 'inherit',
    env: process.env
  });
  process.exit(result.status || 0);
}

console.log('no browser suites selected');
