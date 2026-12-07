'use strict';

const { test, expect } = require('@playwright/test');
const { openGame, openScreen, showResult } = require('./helpers');

test.describe('Resilience @resilience', function () {
  test('leaderboard failure shows an inline message without crashing', async function ({ page }) {
    const pageErrors = [];
    page.on('pageerror', function (error) {
      pageErrors.push(String(error));
    });
    await page.route('**/api/leaderboard*', function (route) {
      return route.abort();
    });
    await openGame(page);
    await openScreen(page, 'leaderboard');
    await expect(page.locator('#board-list')).toContainText('unavailable');
    expect(pageErrors).toEqual([]);
  });

  test('failed score submission is queued for retry', async function ({ page }) {
    await page.route('**/api/leaderboard', function (route) {
      if (route.request().method() === 'POST') return route.abort();
      return route.continue();
    });
    await openGame(page);
    await showResult(page, 4);
    await page.locator('#score-name').fill('Queued Hero');
    await page.locator('#score-form button[type="submit"]').click();
    await expect(page.locator('#score-status')).toContainText('queued');
    const pending = await page.evaluate(function () {
      return JSON.parse(localStorage.getItem('penalty-heroes-pending') || '[]');
    });
    expect(pending).toHaveLength(1);
    expect(pending[0].name).toBe('Queued Hero');
  });

  test('corrupt local profile falls back to a usable title screen', async function ({ page }) {
    const pageErrors = [];
    page.on('pageerror', function (error) {
      pageErrors.push(String(error));
    });
    await page.addInitScript(function () {
      localStorage.setItem('penalty-heroes-profile-v1', '{not-json');
    });
    await page.goto('/index.html?debug=1&test=1');
    await page.waitForFunction(function () {
      return Boolean(window.__penaltyHeroes);
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.snapshot().coins;
      })
    ).toBe(0);
    expect(pageErrors).toEqual([]);
  });

  test('share falls back to a PNG download when native sharing is unavailable', async function ({ page }) {
    await openGame(page);
    await showResult(page, 5);
    await page.evaluate(function () {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
      Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
      window.__download = null;
      HTMLAnchorElement.prototype.click = function () {
        window.__download = { href: this.href.slice(0, 22), download: this.download };
      };
    });
    await page.locator('[data-action="share-result"]').click();
    await expect
      .poll(function () {
        return page.evaluate(function () {
          return window.__download;
        });
      })
      .not.toBeNull();
    const download = await page.evaluate(function () {
      return window.__download;
    });
    expect(download.href).toContain('data:image/png');
    expect(download.download).toBe('penalty-heroes-card.png');
  });

  test('unknown API methods and missing files fail cleanly', async function ({ request }) {
    const method = await request.fetch('/api/leaderboard', { method: 'DELETE' });
    expect(method.status()).toBe(405);
    const missing = await request.get('/missing-file.js');
    expect(missing.status()).toBe(404);
  });
});
