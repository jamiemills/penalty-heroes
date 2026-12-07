'use strict';

const { test, expect } = require('@playwright/test');
const {
  openGame,
  startMatch,
  answerCorrect,
  answerWrong,
  resolveAim,
  snapshot,
  collectErrors,
  expectNoErrors
} = require('./helpers');

async function waitForNextQuestion(page, index) {
  await page.waitForFunction(
    function (expected) {
      const api = window.__penaltyHeroes;
      return (
        api.state.mode === 'result' ||
        (api.state.mode === 'match' && api.state.phase === 'question' && api.state.roundIndex >= expected)
      );
    },
    index,
    { timeout: 12000 }
  );
}

test.describe('Gameplay rules @gameplay', function () {
  test('correct answers score and open the aim screen', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await startMatch(page);
    const round = await page.evaluate(function () {
      return window.__penaltyHeroes.getRound();
    });
    expect(round.choices).toHaveLength(3);
    expect(round.choices[round.correctIndex]).toBe(round.answer);
    await answerCorrect(page);
    const state = await snapshot(page);
    expect(state.correct).toBe(1);
    expect(state.streak).toBe(1);
    expect(state.aimVisible).toBe(true);
    expectNoErrors(errors);
  });

  test('wrong answers lose the round without opening aim', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await startMatch(page);
    await answerWrong(page);
    await waitForNextQuestion(page, 1);
    const state = await snapshot(page);
    expect(state.correct).toBe(0);
    expect(state.streak).toBe(0);
    expect(state.roundIndex).toBe(1);
    expectNoErrors(errors);
  });

  test('alternate mode swaps the striker and goalie heroes each round', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page, {
      role: 'alternate',
      profile: { squad: { striker: 'ronaldo', goalie: 'courtois' } }
    });
    await startMatch(page);
    expect(await snapshot(page)).toMatchObject({ role: 'striker', character: 'ronaldo' });
    await answerCorrect(page);
    await resolveAim(page, 'center-high');
    await waitForNextQuestion(page, 1);
    expect(await snapshot(page)).toMatchObject({ role: 'goalie', character: 'courtois' });
    expectNoErrors(errors);
  });

  test('wall, scout and bonus target are generated for striker rounds', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await startMatch(page);
    await answerCorrect(page);
    await resolveAim(page, 'center-high');
    await waitForNextQuestion(page, 1);
    await answerCorrect(page);
    const state = await page.evaluate(function () {
      const api = window.__penaltyHeroes;
      return {
        wall: api.state.wall,
        scout: api.state.scoutZone,
        bonus: api.state.bonusTarget,
        powers: api.state.powerCards
      };
    });
    expect(state.wall).not.toBeNull();
    expect(state.wall.zones.length).toBeGreaterThan(0);
    expect(state.scout).toBeTruthy();
    expect(state.bonus).toBeTruthy();
    expect(state.powers.slow + state.powers.magnet + state.powers.wall).toBeGreaterThan(0);
    expectNoErrors(errors);
  });

  test('goalie mode uses save language and defense zones', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page, { role: 'goalie' });
    await startMatch(page);
    expect(await snapshot(page)).toMatchObject({ role: 'goalie', character: 'alisson' });
    await answerCorrect(page);
    await expect(page.locator('#aim')).toHaveClass(/is-goalie/);
    await expect(page.locator('#aim-title')).toContainText('dive');
    expectNoErrors(errors);
  });

  test('round results build the HUD pips and the match can finish', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await startMatch(page);
    await answerCorrect(page);
    await resolveAim(page, 'center-high');
    await waitForNextQuestion(page, 1);
    await expect(page.locator('.pip.is-success')).toHaveCount(1);
    await page.evaluate(function () {
      window.__penaltyHeroes.showResult(5);
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'result');
    expect(await snapshot(page)).toMatchObject({ correct: 5, screen: 'result' });
    expectNoErrors(errors);
  });
});
