'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadQuestions() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, '..', '..', 'data.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, '..', '..', 'questions.js'), 'utf8'), sandbox);
  return { data: sandbox.window.FootballData, questions: sandbox.window.PenaltyQuestions };
}

function seeded(seed) {
  let value = seed >>> 0;
  return function () {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('every question mode produces five valid rounds', function () {
  const loaded = loadQuestions();
  for (const mode of ['both', 'math', 'spelling']) {
    const rounds = loaded.questions.createRounds(seeded(42), mode);
    const config = loaded.data.QUESTION_MODES[mode];
    assert.equal(rounds.length, 5);
    assert.equal(
      rounds.filter(function (round) {
        return round.type === 'spelling';
      }).length,
      config.spellingRounds
    );
    assert.equal(
      rounds.filter(function (round) {
        return round.type === 'math';
      }).length,
      config.mathRounds
    );
    for (const round of rounds) {
      assert.equal(round.choices.length, 3);
      assert.equal(new Set(round.choices).size, 3);
      assert.ok(round.choices.includes(round.answer));
      assert.ok(
        round.choices.every(function (choice) {
          return typeof choice === 'string' && choice.length > 0;
        })
      );
      assert.ok(round.correctIndex >= 0 && round.correctIndex < 3);
      assert.equal(round.choices[round.correctIndex], round.answer);
      assert.ok(round.prompt && round.typeLabel);
    }
  }
});

test('seeded question rounds are deterministic', function () {
  const loaded = loadQuestions();
  const first = loaded.questions.createRounds(seeded(99), 'both');
  const second = loaded.questions.createRounds(seeded(99), 'both');
  assert.deepEqual(first, second);
  const third = loaded.questions.createRounds(seeded(100), 'both');
  assert.notDeepEqual(first, third);
});

test('spelling rounds use the configured word pool', function () {
  const loaded = loadQuestions();
  const rounds = loaded.questions.createRounds(seeded(7), 'spelling');
  const words = loaded.data.SPELLING.map(function (item) {
    return item.word;
  });
  const selected = rounds.map(function (round) {
    return round.answer;
  });
  assert.equal(new Set(selected).size, selected.length);
  for (const word of selected) {
    assert.ok(words.includes(word), word);
  }
});

test('maths rounds keep arithmetic answers plausible', function () {
  const loaded = loadQuestions();
  const rounds = loaded.questions.createRounds(seeded(11), 'math');
  for (const round of rounds) {
    assert.equal(round.type, 'math');
    assert.ok(round.prompt.includes('?'));
    assert.ok(round.answer.length > 0);
    assert.ok(
      round.choices.every(function (choice) {
        return /^-?\d+$/.test(choice);
      })
    );
    assert.ok(
      !round.choices.some(function (choice) {
        return String(Number(choice)) !== choice;
      })
    );
  }
});
