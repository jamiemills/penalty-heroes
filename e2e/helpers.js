'use strict';

const { expect } = require('@playwright/test');

const DEFAULT_PROFILE = {
  coins: 0,
  gearOwned: ['classic'],
  gear: 'classic',
  trophies: 0,
  bestStreak: 0,
  cupWins: 0,
  custom: null,
  stats: {
    goals: 0,
    saves: 0,
    perfects: 0,
    matches: 0,
    trickHits: 0,
    scoutHits: 0,
    coinsEarned: 0,
    trickPerfects: 0
  },
  achievements: [],
  heroXp: {},
  celebration: 'fist-pump',
  squad: { striker: 'ronaldo', goalie: 'alisson' },
  rivalsBeaten: [],
  dailyStreak: 0,
  lastDailyDate: '',
  dailyHistory: [],
  trickBest: 0,
  duelWins: 0,
  weeklyBonusWeek: ''
};

function mergeProfile(overrides) {
  const profile = JSON.parse(JSON.stringify(DEFAULT_PROFILE));
  const patch = overrides || {};
  for (const key of Object.keys(patch)) {
    if (key === 'stats') {
      Object.assign(profile.stats, patch.stats);
    } else {
      profile[key] = patch[key];
    }
  }
  return profile;
}

async function openGame(page, options) {
  const config = options || {};
  const profile = mergeProfile(config.profile);
  const seed = config.seed === undefined ? 12345 : config.seed;
  await page.addInitScript(
    function (payload) {
      if (!localStorage.getItem('penalty-heroes-profile-v1')) {
        localStorage.setItem('penalty-heroes-profile-v1', JSON.stringify(payload.profile));
      }
      if (!localStorage.getItem('penalty-heroes-name')) {
        localStorage.setItem('penalty-heroes-name', payload.name);
      }
      if (!localStorage.getItem('penalty-heroes-character')) {
        localStorage.setItem('penalty-heroes-character', 'ronaldo');
      }
      if (!localStorage.getItem('penalty-heroes-role')) {
        localStorage.setItem('penalty-heroes-role', payload.role);
      }
      if (!localStorage.getItem('penalty-heroes-mode')) {
        localStorage.setItem('penalty-heroes-mode', payload.mode);
      }
      if (!localStorage.getItem('penalty-heroes-venue')) {
        localStorage.setItem('penalty-heroes-venue', payload.venue);
      }
      if (!localStorage.getItem('penalty-heroes-commentary')) {
        localStorage.setItem('penalty-heroes-commentary', '0');
      }
      let value = payload.seed >>> 0;
      Math.random = function () {
        value = (value + 0x6d2b79f5) >>> 0;
        let t = value;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },
    {
      profile: profile,
      name: config.name || 'Test Hero',
      role: config.role || 'striker',
      mode: config.mode || 'both',
      venue: config.venue || 'wembley',
      seed: seed
    }
  );
  await page.goto('/index.html?debug=1&test=1');
  await page.waitForFunction(function () {
    return Boolean(window.__penaltyHeroes);
  });
  await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
  return profile;
}

async function snapshot(page) {
  return page.evaluate(function () {
    return window.__penaltyHeroes.snapshot();
  });
}

async function openScreen(page, screen) {
  await page.evaluate(function (name) {
    window.__penaltyHeroes.openScreen(name);
  }, screen);
  await expect(page.locator('#overlay')).toHaveAttribute('data-screen', screen);
}

async function startMatch(page) {
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
  await page.waitForFunction(function () {
    const api = window.__penaltyHeroes;
    return api.state.mode === 'match' && api.state.phase === 'question';
  });
}

async function answerCorrect(page) {
  const ok = await page.evaluate(function () {
    return window.__penaltyHeroes.answerCorrect();
  });
  expect(ok).toBe(true);
  await expect(page.locator('#aim')).not.toHaveClass(/is-hidden/);
}

async function answerWrong(page) {
  const ok = await page.evaluate(function () {
    return window.__penaltyHeroes.answerWrong();
  });
  expect(ok).toBe(true);
  await expect(page.locator('#aim')).toHaveClass(/is-hidden/);
}

async function resolveAim(page, zone) {
  const ok = await page.evaluate(function (value) {
    return window.__penaltyHeroes.resolveAim(value);
  }, zone || 'center-high');
  expect(ok).toBe(true);
  await expect(page.locator('#aim')).toHaveClass(/is-hidden/);
}

async function playRound(page, options) {
  const config = options || {};
  if (config.correct === false) {
    await answerWrong(page);
  } else {
    await answerCorrect(page);
    await resolveAim(page, config.zone || 'center-high');
  }
  await page.waitForFunction(
    function (mode) {
      const api = window.__penaltyHeroes;
      return (
        api.state.mode === 'result' ||
        (api.state.mode === 'match' && api.state.phase === 'question' && api.state.roundIndex >= mode)
      );
    },
    config.roundIndex === undefined ? 0 : config.roundIndex,
    { timeout: 12000 }
  );
}

async function showResult(page, correct) {
  await page.evaluate(
    function (score) {
      window.__penaltyHeroes.showResult(score);
    },
    correct === undefined ? 5 : correct
  );
  await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'result');
}

async function showTrickResult(page, hits) {
  await page.evaluate(
    function (score) {
      window.__penaltyHeroes.showTrickResult(score);
    },
    hits === undefined ? 5 : hits
  );
  await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'trick-result');
}

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', function (error) {
    errors.push(String(error));
  });
  page.on('console', function (message) {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  return errors;
}

function expectNoErrors(errors) {
  expect(errors, errors.join('\n')).toEqual([]);
}

async function expectNoPageOverflow(page) {
  const overflow = await page.evaluate(function () {
    return {
      document: document.documentElement.scrollWidth > window.innerWidth,
      body: document.body.scrollWidth > window.innerWidth
    };
  });
  expect(overflow).toEqual({ document: false, body: false });
}

async function setShareMock(page) {
  await page.evaluate(function () {
    window.__sharePayload = null;
    navigator.canShare = function () {
      return true;
    };
    navigator.share = function (payload) {
      window.__sharePayload = {
        files: payload.files ? payload.files.length : 0,
        fileName: payload.files && payload.files[0] ? payload.files[0].name : '',
        fileType: payload.files && payload.files[0] ? payload.files[0].type : '',
        text: payload.text || ''
      };
      return Promise.resolve();
    };
  });
}

module.exports = {
  DEFAULT_PROFILE,
  mergeProfile,
  openGame,
  snapshot,
  openScreen,
  startMatch,
  answerCorrect,
  answerWrong,
  resolveAim,
  playRound,
  showResult,
  showTrickResult,
  collectErrors,
  expectNoErrors,
  expectNoPageOverflow,
  setShareMock
};
