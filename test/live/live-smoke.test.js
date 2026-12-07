'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const base = process.env.BASE_URL || 'https://45c9cb70d934ff39.c5l2ubnmx35l.opentunnel.xyz';

test('deployed app and API are healthy', async function () {
  const health = await fetch(base + '/api/health');
  assert.equal(health.status, 200);
  assert.equal((await health.json()).ok, true);
  const index = await fetch(base + '/index.html');
  assert.equal(index.status, 200);
  assert.match(await index.text(), /<title>Penalty Heroes/);
  const board = await fetch(base + '/api/leaderboard?limit=1');
  assert.equal(board.status, 200);
  const payload = await board.json();
  assert.ok(Array.isArray(payload.entries));
});
