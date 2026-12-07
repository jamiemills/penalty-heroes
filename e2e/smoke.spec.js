'use strict';

const { test, expect } = require('@playwright/test');
const {
  openGame,
  startMatch,
  answerCorrect,
  resolveAim,
  openScreen,
  snapshot,
  collectErrors,
  expectNoErrors
} = require('./helpers');

test.describe('Smoke @smoke', function () {
  test('boots to the title with the full team sheet', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    await expect(page.locator('.role-option')).toHaveCount(3);
    await expect(page.locator('.mode-option')).toHaveCount(3);
    await expect(page.locator('.venue-option')).toHaveCount(4);
    await expect(page.locator('.character-card')).toHaveCount(11);
    await expect(page.locator('[data-action="start"]')).toBeVisible();
    expectNoErrors(errors);
  });

  test('starts a shootout and answers a round', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await startMatch(page);
    await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
    await expect(page.locator('.choice')).toHaveCount(3);
    expect((await snapshot(page)).phase).toBe('question');
    await answerCorrect(page);
    await expect(page.locator('#aim')).not.toHaveClass(/is-hidden/);
    await resolveAim(page, 'center-high');
    await page.waitForFunction(function () {
      const api = window.__penaltyHeroes;
      return api.state.mode === 'result' || (api.state.mode === 'match' && api.state.phase === 'question');
    });
    expect((await snapshot(page)).correct).toBe(1);
    expectNoErrors(errors);
  });

  test('pause and resume keep the match available', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await startMatch(page);
    await page.locator('#btn-pause').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'pause');
    await expect(page.locator('[data-action="resume"]')).toBeVisible();
    await page.locator('[data-action="resume"]').click();
    await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
    expect((await snapshot(page)).phase).toBe('question');
    expectNoErrors(errors);
  });

  test('leaderboard route loads entries', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'leaderboard');
    await expect(page.locator('#board-list')).not.toContainText('Loading scores');
    expectNoErrors(errors);
  });

  test('home hard reloads from overlays and the HUD', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'arcade');
    await page.locator('#overlay-home').click();
    await page.waitForURL(/\/\?v=/);
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    await openGame(page);
    await startMatch(page);
    await page.locator('#btn-home').click();
    await page.waitForURL(/\/\?v=/);
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    expectNoErrors(errors);
  });

  test('debug hooks are absent without the debug flag', async function ({ page }) {
    await page.goto('/index.html');
    await page.waitForFunction(function () {
      return Boolean(document.querySelector('.title-dock'));
    });
    expect(
      await page.evaluate(function () {
        return typeof window.__penaltyHeroes;
      })
    ).toBe('undefined');
  });

  test('API health and static app are reachable', async function ({ request }) {
    const health = await request.get('/api/health');
    expect(health.ok()).toBeTruthy();
    expect(await health.json()).toMatchObject({ ok: true });
    const index = await request.get('/index.html');
    expect(index.ok()).toBeTruthy();
    expect(await index.text()).toContain('<title>Penalty Heroes');
  });

  test('boots without page errors on WebKit @webkit', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    expectNoErrors(errors);
  });
});
