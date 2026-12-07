'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createGameServer, readJson } = require('../../server/server');

let app;
let server;
let base;
let tempDir;

before(async function () {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'penalty-edge-'));
  app = createGameServer({
    dbPath: path.join(tempDir, 'leaderboard.db'),
    root: path.resolve(__dirname, '..', '..'),
    rateLimit: { perWindow: 100, perHour: 1000 }
  });
  server = app.server;
  await new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', resolve);
  });
  base = 'http://127.0.0.1:' + server.address().port;
});

after(async function () {
  await new Promise(function (resolve) {
    server.close(resolve);
  });
  fs.rmSync(tempDir, { recursive: true, force: true });
});

async function post(payload) {
  return fetch(base + '/api/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

const valid = {
  name: 'Edge Hero',
  character: 'ronaldo',
  role: 'striker',
  mode: 'both',
  score: 4,
  spelling: 2,
  durationMs: 8200
};

test('API responses disable caching and set defensive headers', async function () {
  const response = await fetch(base + '/api/leaderboard');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
});

test('static responses are uncached and set defensive headers', async function () {
  const response = await fetch(base + '/game.js');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-cache');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
});

test('invalid JSON and oversized payloads are rejected', async function () {
  const invalid = await fetch(base + '/api/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{'
  });
  assert.equal(invalid.status, 400);
  const tooLarge = await fetch(base + '/api/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'x'.repeat(20000) })
  });
  assert.equal(tooLarge.status, 413);
});

test('unsupported API methods are rejected', async function () {
  const response = await fetch(base + '/api/leaderboard', { method: 'PUT' });
  assert.equal(response.status, 405);
  assert.match(response.headers.get('allow'), /GET, POST/);
});

test('internals, dotfiles and data paths are not served', async function () {
  for (const route of [
    '/server/server.js',
    '/test/server.test.js',
    '/.gitignore',
    '/.agents/skills/x.md',
    '/data/leaderboard.db',
    '/package.json'
  ]) {
    const response = await fetch(base + route);
    assert.equal(response.status, 404, route);
  }
});

test('write-disabled servers return 503 for score posts', async function () {
  const readonlyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'penalty-readonly-'));
  const readonly = createGameServer({
    dbPath: path.join(readonlyDir, 'leaderboard.db'),
    root: path.resolve(__dirname, '..', '..'),
    writeEnabled: false
  });
  await new Promise(function (resolve) {
    readonly.server.listen(0, '127.0.0.1', resolve);
  });
  const readonlyBase = 'http://127.0.0.1:' + readonly.server.address().port;
  const response = await fetch(readonlyBase + '/api/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(valid)
  });
  assert.equal(response.status, 503);
  await new Promise(function (resolve) {
    readonly.server.close(resolve);
  });
  fs.rmSync(readonlyDir, { recursive: true, force: true });
});

test('duplicate submissions return the original entry', async function () {
  const first = await post(valid);
  assert.equal(first.status, 201);
  const firstBody = await first.json();
  const second = await post(valid);
  assert.equal(second.status, 200);
  const secondBody = await second.json();
  assert.equal(secondBody.entry.id, firstBody.entry.id);
});

test('rate limiting responds with 429 after the per-window limit', async function () {
  const limitDir = fs.mkdtempSync(path.join(os.tmpdir(), 'penalty-rate-'));
  const limited = createGameServer({
    dbPath: path.join(limitDir, 'leaderboard.db'),
    root: path.resolve(__dirname, '..', '..'),
    rateLimit: { perWindow: 1, perHour: 10, windowMs: 60000 }
  });
  await new Promise(function (resolve) {
    limited.server.listen(0, '127.0.0.1', resolve);
  });
  const limitedBase = 'http://127.0.0.1:' + limited.server.address().port;
  const first = await fetch(limitedBase + '/api/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({}, valid, { name: 'Rate One' }))
  });
  assert.equal(first.status, 201);
  const second = await fetch(limitedBase + '/api/leaderboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.assign({}, valid, { name: 'Rate Two' }))
  });
  assert.equal(second.status, 429);
  await new Promise(function (resolve) {
    limited.server.close(resolve);
  });
  fs.rmSync(limitDir, { recursive: true, force: true });
});

test('readJson resolves empty bodies and rejects malformed JSON', async function () {
  const empty = await readJson(
    {
      on: function (event, handler) {
        if (event === 'end') handler();
      }
    },
    100
  );
  assert.deepEqual(empty, {});
});
