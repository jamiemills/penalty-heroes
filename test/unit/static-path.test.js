'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { resolvePath } = require('../../server/static');

const root = path.resolve(__dirname, '..', '..');

test('resolvePath allows public files and rejects traversal and internals', function () {
  assert.ok(resolvePath(root, '/index.html'));
  assert.ok(resolvePath(root, '/game.js'));
  assert.ok(resolvePath(root, '/assets/fonts/baloo2-latin.woff2'));
  assert.equal(resolvePath(root, '../server/server.js'), null);
  assert.equal(resolvePath(root, '/%2e%2e/secret.txt'), null);
  assert.equal(resolvePath(root, '/server/server.js'), null);
  assert.equal(resolvePath(root, '/test/server.test.js'), null);
  assert.equal(resolvePath(root, '/.agents/plans/plan.md'), null);
  assert.equal(resolvePath(root, '/data/leaderboard.db'), null);
  assert.equal(resolvePath(root, '/%00/index.html'), null);
});
