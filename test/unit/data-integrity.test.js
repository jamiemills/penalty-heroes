'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadData() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, '..', '..', 'data.js'), 'utf8'), sandbox);
  return sandbox.window.FootballData;
}

test('hero roster is complete and internally valid', function () {
  const data = loadData();
  assert.equal(data.CHARACTERS.length, 10);
  const ids = new Set();
  for (const character of data.CHARACTERS) {
    assert.ok(character.id && character.name && character.shortName && character.country);
    assert.ok(!ids.has(character.id), 'duplicate hero ' + character.id);
    ids.add(character.id);
    assert.ok(Number.isInteger(character.number) && character.number >= 1 && character.number <= 99);
    assert.ok(['striker', 'goalie', 'midfielder'].includes(character.role));
    assert.ok(['Forward', 'Goalkeeper', 'Midfielder'].includes(character.roleLabel));
    for (const key of ['skin', 'skinShade', 'hair', 'kit', 'kitAlt', 'accent', 'shorts', 'socks', 'boots', 'gloves']) {
      assert.match(character[key], /^#[0-9a-f]{6}$/i, character.id + ' ' + key);
    }
  }
});

test('roles, modes, venues and gear are linked to real ids', function () {
  const data = loadData();
  for (const role of ['striker', 'goalie', 'alternate']) {
    assert.ok(data.PLAY_ROLES[role], role);
  }
  assert.ok(data.ROLES.striker);
  assert.ok(data.ROLES.goalie);
  for (const mode of ['both', 'math', 'spelling']) {
    const entry = data.QUESTION_MODES[mode];
    assert.ok(entry, mode);
    assert.ok(entry.label);
    assert.equal(entry.spellingRounds + entry.mathRounds, 5);
  }
  assert.equal(data.VENUES.length, 4);
  assert.equal(data.GEAR.length, 5);
  assert.equal(Object.keys(data.POWER_UPS).length, 3);
  assert.equal(data.CUP_STAGES.length, 3);
  assert.equal(data.ROUNDS, 5);
  for (const venue of data.VENUES) {
    assert.ok(venue.id && venue.name && venue.quirk);
  }
  const gearIds = new Set(
    data.GEAR.map(function (item) {
      return item.id;
    })
  );
  assert.ok(gearIds.has('classic'));
  assert.ok(gearIds.has('golden'));
});

test('achievements, celebrations and rivals reference complete data', function () {
  const data = loadData();
  assert.equal(data.ACHIEVEMENTS.length, 12);
  assert.equal(data.CELEBRATIONS.length, 5);
  assert.equal(data.RIVALS.length, 5);
  const achievementIds = new Set();
  for (const achievement of data.ACHIEVEMENTS) {
    assert.ok(achievement.id && achievement.name && achievement.description);
    assert.ok(!achievementIds.has(achievement.id));
    achievementIds.add(achievement.id);
    assert.ok(Number.isInteger(achievement.target) && achievement.target > 0);
    assert.ok(Number.isInteger(achievement.reward) && achievement.reward > 0);
  }
  const levels = data.CELEBRATIONS.map(function (item) {
    return item.level;
  });
  assert.deepEqual(levels, [1, 2, 3, 4, 5]);
  for (const rival of data.RIVALS) {
    assert.ok(
      data.CHARACTERS.some(function (character) {
        return character.id === rival.id;
      }),
      rival.id
    );
    assert.ok(rival.reward > 0 && rival.taunt && rival.nickname);
  }
});

test('custom player options are valid', function () {
  const data = loadData();
  assert.ok(data.CUSTOM_OPTIONS.skins.length >= 4);
  assert.ok(data.CUSTOM_OPTIONS.hairColours.length >= 4);
  assert.ok(data.CUSTOM_OPTIONS.hairStyles.length >= 4);
  assert.ok(data.CUSTOM_OPTIONS.kits.length >= 4);
  for (const group of ['skins', 'hairColours', 'hairStyles', 'kits']) {
    for (const item of data.CUSTOM_OPTIONS[group]) {
      assert.ok(item.value && item.label);
    }
  }
});
