'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createGameServer } = require('../server/server');

let app;
let server;
let base;
let tempDir;
let dbPath;

before(async function () {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'penalty-test-'));
  dbPath = path.join(tempDir, 'leaderboard.db');
  app = createGameServer({
    dbPath: dbPath,
    root: path.resolve(__dirname, '..'),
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

function scorePayload(overrides) {
  return Object.assign(
    {
      name: 'Sam Striker',
      character: 'ronaldo',
      role: 'striker',
      mode: 'both',
      score: 4,
      spelling: 2,
      durationMs: 8200,
      clientId: 'client-abc-123'
    },
    overrides || {}
  );
}

test('health responds', async function () {
  const response = await fetch(base + '/api/health');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
});

test('scores rank by correct answers, then spelling and fastest time', async function () {
  const slow = await post(scorePayload({ name: 'Slow Sam', score: 4, spelling: 2, durationMs: 12000 }));
  assert.equal(slow.status, 201);
  const slowBody = await slow.json();
  assert.equal(slowBody.rank, 1);

  const perfect = await post(
    scorePayload({ name: 'Perfect Pat', character: 'messi', score: 5, spelling: 3, durationMs: 15000 })
  );
  assert.equal(perfect.status, 201);
  const perfectBody = await perfect.json();
  assert.equal(perfectBody.rank, 1);

  const quick = await post(
    scorePayload({ name: 'Quick Quinn', character: 'alisson', role: 'goalie', score: 4, spelling: 3, durationMs: 6100 })
  );
  assert.equal(quick.status, 201);
  const quickBody = await quick.json();
  assert.equal(quickBody.rank, 2);

  const board = await fetch(base + '/api/leaderboard?limit=50');
  assert.equal(board.status, 200);
  const body = await board.json();
  assert.equal(body.entries[0].name, 'Perfect Pat');
  assert.equal(body.entries[1].name, 'Quick Quinn');
  assert.equal(body.entries[2].name, 'Slow Sam');
  assert.equal(body.entries[1].role, 'goalie');
  assert.equal(body.entries[1].spelling, 3);
});

test('more spelling answers wins a tie before speed', async function () {
  const fasterFewerSpells = await post(
    scorePayload({ name: 'Fast Maths', character: 'kane', score: 4, spelling: 2, durationMs: 5100 })
  );
  assert.equal(fasterFewerSpells.status, 201);
  const slowerMoreSpells = await post(
    scorePayload({ name: 'Spell Star', character: 'bellingham', score: 4, spelling: 3, durationMs: 6900 })
  );
  assert.equal(slowerMoreSpells.status, 201);
  const board = await fetch(base + '/api/leaderboard?limit=50');
  const body = await board.json();
  const spellIndex = body.entries.findIndex((entry) => entry.name === 'Spell Star');
  const fastIndex = body.entries.findIndex((entry) => entry.name === 'Fast Maths');
  assert.ok(spellIndex < fastIndex);
});

test('alternate roles and custom players are accepted', async function () {
  const alternate = await post(
    scorePayload({ name: 'Two Way', character: 'messi', role: 'alternate', score: 5, spelling: 3, durationMs: 6800 })
  );
  assert.equal(alternate.status, 201);
  const alternateBody = await alternate.json();
  assert.equal(alternateBody.entry.role, 'alternate');

  const legacy = await post(
    scorePayload({ name: 'Legacy Two Way', character: 'messi', role: 'both', score: 4, spelling: 2, durationMs: 7800 })
  );
  assert.equal(legacy.status, 201);
  const legacyBody = await legacy.json();
  assert.equal(legacyBody.entry.role, 'both');

  const custom = await post(
    scorePayload({ name: 'Homegrown', character: 'custom', role: 'striker', score: 3, spelling: 2, durationMs: 7100 })
  );
  assert.equal(custom.status, 201);
  const customBody = await custom.json();
  assert.equal(customBody.entry.character, 'custom');
});

test('maths-only and spelling-only modes are accepted', async function () {
  const math = await post(
    scorePayload({ name: 'Maths Max', character: 'haaland', score: 5, spelling: 0, mode: 'math', durationMs: 5200 })
  );
  assert.equal(math.status, 201);
  const mathBody = await math.json();
  assert.equal(mathBody.entry.mode, 'math');

  const spelling = await post(
    scorePayload({ name: 'Spell Sal', character: 'salah', score: 5, spelling: 5, mode: 'spelling', durationMs: 6100 })
  );
  assert.equal(spelling.status, 201);
  const spellingBody = await spelling.json();
  assert.equal(spellingBody.entry.mode, 'spelling');

  const board = await fetch(base + '/api/leaderboard?limit=50');
  const body = await board.json();
  const mathEntry = body.entries.find((entry) => entry.name === 'Maths Max');
  const spellingEntry = body.entries.find((entry) => entry.name === 'Spell Sal');
  assert.equal(mathEntry.mode, 'math');
  assert.equal(spellingEntry.mode, 'spelling');
});

test('mode-specific score rules are enforced', async function () {
  const cases = [
    scorePayload({ name: 'Bad Math', mode: 'math', score: 4, spelling: 1 }),
    scorePayload({ name: 'Bad Spell', mode: 'spelling', score: 4, spelling: 3 }),
    scorePayload({ name: 'Bad Both', mode: 'both', score: 5, spelling: 4 }),
    scorePayload({ name: 'Bad Mode', mode: 'quiz', score: 4, spelling: 2 })
  ];
  for (const payload of cases) {
    const response = await post(payload);
    assert.equal(response.status, 400, JSON.stringify(payload));
  }
});

test('weekly board returns recent scores', async function () {
  const response = await fetch(base + '/api/leaderboard?period=weekly&limit=50');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.period, 'weekly');
  assert.ok(Array.isArray(body.entries));
  assert.ok(body.entries.length >= 1);
});

test('friendly names and hashtags are accepted', async function () {
  const response = await post(
    scorePayload({ name: '#1 Goalie', character: 'martinez', role: 'goalie', score: 3, spelling: 2 })
  );
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.entry.name, '#1 Goalie');
});

test('duplicate scores are suppressed', async function () {
  const payload = scorePayload({ name: 'Same Score', score: 3, spelling: 1, durationMs: 9000 });
  const first = await post(payload);
  assert.equal(first.status, 201);
  const second = await post(payload);
  assert.equal(second.status, 200);
  const firstBody = await first.json();
  const secondBody = await second.json();
  assert.equal(secondBody.entry.id, firstBody.entry.id);
});

test('invalid payloads are rejected', async function () {
  const cases = [
    scorePayload({ name: 'A' }),
    scorePayload({ name: '<script>alert(1)</script>' }),
    scorePayload({ name: 'Visit www.example.com' }),
    scorePayload({ character: 'dragon' }),
    scorePayload({ role: 'referee' }),
    scorePayload({ score: 6 }),
    scorePayload({ score: 2, spelling: 3 }),
    scorePayload({ durationMs: 500 }),
    scorePayload({ durationMs: 500000 })
  ];
  for (const payload of cases) {
    const response = await post(payload);
    assert.equal(response.status, 400, JSON.stringify(payload));
    const body = await response.json();
    assert.ok(body.error);
  }
});

test('health endpoint and leaderboard are not cached', async function () {
  const response = await fetch(base + '/api/leaderboard');
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('static files are served but server files are not', async function () {
  const page = await fetch(base + '/');
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /Penalty Heroes/);

  const script = await fetch(base + '/game.js');
  assert.equal(script.status, 200);
  assert.match(script.headers.get('content-type'), /javascript/);

  const hidden = await fetch(base + '/server/server.js');
  assert.equal(hidden.status, 404);

  const traversal = await fetch(base + '/%2e%2e/%2e%2e/etc/passwd');
  assert.equal(traversal.status, 404);
});
