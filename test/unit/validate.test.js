'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { cleanName, validateScore } = require('../../server/validate');

test('cleanName normalizes friendly names and rejects unsafe values', function () {
  assert.deepEqual(cleanName('  Sam   the  Striker  '), { ok: true, value: 'Sam the Striker' });
  assert.deepEqual(cleanName('#1 Hero'), { ok: true, value: '#1 Hero' });
  for (const value of [
    '',
    'A',
    '<script>alert(1)</script>',
    'https://example.com',
    'hero@example.com',
    'fuck',
    'a'.repeat(25),
    null,
    42
  ]) {
    assert.equal(cleanName(value).ok, false, String(value));
  }
});

test('validateScore accepts each role and question mode', function () {
  const base = {
    name: 'Sam the Striker',
    character: 'ronaldo',
    role: 'striker',
    mode: 'both',
    score: 4,
    spelling: 2,
    durationMs: 8200
  };
  assert.equal(validateScore(base).ok, true);
  assert.equal(validateScore(Object.assign({}, base, { role: 'goalie' })).ok, true);
  assert.equal(validateScore(Object.assign({}, base, { role: 'alternate' })).ok, true);
  assert.equal(validateScore(Object.assign({}, base, { role: 'both' })).ok, true);
  assert.equal(
    validateScore({
      name: 'Math Hero',
      character: 'messi',
      role: 'striker',
      mode: 'math',
      score: 5,
      spelling: 0,
      durationMs: 5000
    }).ok,
    true
  );
  assert.equal(
    validateScore({
      name: 'Spell Hero',
      character: 'custom',
      role: 'goalie',
      mode: 'spelling',
      score: 5,
      spelling: 5,
      durationMs: 7000
    }).ok,
    true
  );
});

test('validateScore enforces mode-specific answer counts', function () {
  const payload = {
    name: 'Sam the Striker',
    character: 'ronaldo',
    role: 'striker',
    mode: 'both',
    score: 5,
    spelling: 2,
    durationMs: 8200
  };
  assert.equal(validateScore(payload).ok, false);
  assert.equal(validateScore(Object.assign({}, payload, { spelling: 3 })).ok, true);
  assert.equal(validateScore(Object.assign({}, payload, { mode: 'math', spelling: 0 })).ok, true);
  assert.equal(validateScore(Object.assign({}, payload, { mode: 'spelling', spelling: 5 })).ok, true);
});

test('validateScore rejects implausible and malformed scores', function () {
  const base = {
    name: 'Sam the Striker',
    character: 'ronaldo',
    role: 'striker',
    mode: 'both',
    score: 4,
    spelling: 2,
    durationMs: 8200
  };
  for (const patch of [
    { character: 'dragon' },
    { role: 'keeper' },
    { mode: 'quiz' },
    { score: -1 },
    { score: 6 },
    { spelling: -1 },
    { spelling: 5 },
    { durationMs: 999 },
    { durationMs: 120001 },
    { score: 5, spelling: 3, durationMs: 1000 }
  ]) {
    assert.equal(validateScore(Object.assign({}, base, patch)).ok, false, JSON.stringify(patch));
  }
});

test('client ids are optional but sanitized', function () {
  const base = {
    name: 'Sam the Striker',
    character: 'ronaldo',
    role: 'striker',
    mode: 'both',
    score: 4,
    spelling: 2,
    durationMs: 8200
  };
  assert.equal(validateScore(Object.assign({}, base, { clientId: 'client_1234' })).value.clientId, 'client_1234');
  assert.equal(validateScore(Object.assign({}, base, { clientId: '<bad>' })).value.clientId, '');
});
