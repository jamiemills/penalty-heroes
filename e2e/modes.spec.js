'use strict';

const { test, expect } = require('@playwright/test');
const {
  openGame,
  openScreen,
  startMatch,
  showResult,
  showTrickResult,
  snapshot,
  collectErrors,
  expectNoErrors
} = require('./helpers');

test.describe('Modes and progression @modes', function () {
  test('cup result advances to the next round', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await page.evaluate(function () {
      window.__penaltyHeroes.startCup();
    });
    await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
    await page.evaluate(function () {
      window.__penaltyHeroes.showResult(5);
    });
    await expect(page.locator('.cup-progress')).toBeVisible();
    expect(await snapshot(page)).toMatchObject({ cup: { active: true, stage: 0, stageWon: true } });
    await page.locator('[data-action="cup-next"]').click();
    await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
    expect(await snapshot(page)).toMatchObject({ cup: { active: true, stage: 1, stageWon: false } });
    expectNoErrors(errors);
  });

  test('daily challenge completes once, awards streak and restores prefs on exit', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page, { role: 'goalie', venue: 'azteca' });
    await page.evaluate(function () {
      window.__penaltyHeroes.startDaily();
    });
    const started = await snapshot(page);
    expect(started.daily).not.toBeNull();
    expect(started).toMatchObject({ playRole: 'striker', questionMode: 'both', daily: { newDay: true } });
    await page.evaluate(function () {
      window.__penaltyHeroes.showResult(5);
    });
    await expect(page.locator('.panel-kicker')).toContainText('Daily Challenge');
    const done = await snapshot(page);
    expect(done.dailyStreak).toBe(1);
    expect(done.coins).toBeGreaterThan(0);
    await page.locator('[data-action="title"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    const restored = await snapshot(page);
    expect(restored.playRole).toBe('goalie');
    expect(restored.venueId).toBe('azteca');
    expectNoErrors(errors);
  });

  test('trick shots count hits and persist a best score', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await page.evaluate(function () {
      window.__penaltyHeroes.startTrickShots();
    });
    await expect(page.locator('#aim')).not.toHaveClass(/is-hidden/);
    expect(await snapshot(page)).toMatchObject({ trickMode: true, trickShots: 0, phase: 'aim' });
    const target = await page.evaluate(function () {
      return window.__penaltyHeroes.state.trickTarget;
    });
    await page.evaluate(function (zone) {
      window.__penaltyHeroes.resolveAim(zone);
    }, target);
    await expect
      .poll(function () {
        return page.evaluate(function () {
          return window.__penaltyHeroes.snapshot().trickShots;
        });
      })
      .toBe(1);
    await showTrickResult(page, 5);
    const state = await snapshot(page);
    expect(state.trickHits).toBe(5);
    expect(state.trickBest).toBe(5);
    await expect(page.locator('.ribbon')).toContainText('Perfect round');
    expectNoErrors(errors);
  });

  test('rival wins unlock the next keeper', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await page.evaluate(function () {
      window.__penaltyHeroes.startRival('alisson');
    });
    await page.evaluate(function () {
      window.__penaltyHeroes.showResult(5);
    });
    await expect(page.locator('.result-heading')).toContainText('Alisson beaten');
    const state = await snapshot(page);
    expect(state.rivalResult).toMatchObject({ id: 'alisson', won: true });
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.rivalsBeaten;
      })
    ).toContain('alisson');
    await page.locator('[data-action="rival-next"]').click();
    await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
    expect((await snapshot(page)).rivalId).toBe('courtois');
    expectNoErrors(errors);
  });

  test('weekly bonus is awarded once per week', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await showResult(page, 4);
    const first = await snapshot(page);
    expect(first.coins).toBeGreaterThan(0);
    const week = await page.evaluate(function () {
      return window.__penaltyHeroes.currentWeekKey();
    });
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.weeklyBonusWeek;
      })
    ).toBe(week);
    await page.locator('[data-action="title"]').click();
    await showResult(page, 3);
    expect((await snapshot(page)).coins).toBeLessThan(first.coins + 100);
    expectNoErrors(errors);
  });

  test('perfect results unlock achievements and hero XP', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await showResult(page, 5);
    const state = await snapshot(page);
    expect(state.achievements).toEqual(expect.arrayContaining(['first-goal', 'hot-streak', 'perfect-five']));
    expect(state.coins).toBeGreaterThan(0);
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.heroXp.ronaldo;
      })
    ).toBeGreaterThan(0);
    await openScreen(page, 'achievements');
    await expect(page.locator('.achievement-card.is-unlocked')).toHaveCount(3);
    expectNoErrors(errors);
  });

  test('squad builder assigns a separate goalie and starts Alternate mode', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'squad');
    await page.locator('[data-action="squad-builder-slot"][data-slot="goalie"]').click();
    await page.locator('[data-action="squad-builder-hero"][data-character="courtois"]').click();
    await page.locator('[data-action="squad-use-alternate"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    expect(await snapshot(page)).toMatchObject({
      playRole: 'alternate',
      squad: { striker: 'ronaldo', goalie: 'courtois' }
    });
    await startMatch(page);
    expect(await snapshot(page)).toMatchObject({ role: 'striker', character: 'ronaldo' });
    expectNoErrors(errors);
  });
});
