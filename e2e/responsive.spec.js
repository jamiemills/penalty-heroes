'use strict';

const { test, expect } = require('@playwright/test');
const {
  openGame,
  openScreen,
  startMatch,
  answerCorrect,
  collectErrors,
  expectNoErrors,
  expectNoPageOverflow
} = require('./helpers');

test.describe('Responsive layout @responsive', function () {
  test('small portrait title and menu screens do not overflow', async function ({ page }) {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await openGame(page);
    await expectNoPageOverflow(page);
    await expect(page.locator('[data-action="start"]')).toBeVisible();
    for (const screen of ['arcade', 'daily', 'achievements', 'style', 'leaderboard']) {
      await openScreen(page, screen);
      await expectNoPageOverflow(page);
      await page.evaluate(function () {
        window.__penaltyHeroes.showTitle();
      });
    }
    expectNoErrors(errors);
  });

  test('mobile HUD pips stay between the hero and controls', async function ({ page }) {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await openGame(page);
    await startMatch(page);
    const boxes = await page.evaluate(function () {
      const rect = function (selector) {
        const box = document.querySelector(selector).getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
      };
      return {
        left: rect('.hud-left'),
        pips: rect('#hud-pips'),
        right: rect('.hud-right'),
        home: rect('#btn-home'),
        pause: rect('#btn-pause'),
        viewport: window.innerWidth
      };
    });
    expect(boxes.pips.left).toBeGreaterThanOrEqual(boxes.left.right - 1);
    expect(boxes.pips.right).toBeLessThanOrEqual(boxes.right.left + 1);
    expect(boxes.pause.right).toBeLessThanOrEqual(boxes.viewport - 5);
    expectNoErrors(errors);
  });

  test('landscape play area uses the reclaimed vertical space', async function ({ page }) {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await openGame(page);
    await expectNoPageOverflow(page);
    await expect(page.locator('[data-action="start"]')).toBeVisible();
    await expect(page.locator('.title-secondary .btn')).toHaveCount(4);
    await startMatch(page);
    const questionTop = await page.evaluate(function () {
      return document.getElementById('question').getBoundingClientRect().top;
    });
    expect(questionTop).toBeGreaterThan(285);
    await answerCorrect(page);
    const aim = await page.evaluate(function () {
      const panel = document.querySelector('.aim-panel').getBoundingClientRect();
      const grid = document.getElementById('aim-grid').getBoundingClientRect();
      return { panelHeight: panel.height, gridWidth: grid.width, gridHeight: grid.height };
    });
    expect(aim.panelHeight).toBeLessThan(90);
    expect(aim.gridWidth).toBeGreaterThan(330);
    expect(aim.gridHeight).toBeGreaterThan(125);
    expectNoErrors(errors);
  });

  test('short landscape keeps question and aim controls visible', async function ({ page }) {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 568, height: 320 });
    await openGame(page);
    await expectNoPageOverflow(page);
    await startMatch(page);
    await expect(page.locator('.choice')).toHaveCount(3);
    await expect(page.locator('#question')).toBeVisible();
    await answerCorrect(page);
    await expect(page.locator('.aim-zone')).toHaveCount(6);
    await expect(page.locator('.aim-panel')).toBeVisible();
    expectNoErrors(errors);
  });

  test('overlay home stays fixed while a long screen scrolls', async function ({ page }) {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await openGame(page);
    await openScreen(page, 'arcade');
    const before = await page.locator('#overlay-home').boundingBox();
    await page.evaluate(function () {
      document.getElementById('overlay').scrollTop = 9999;
    });
    const after = await page.locator('#overlay-home').boundingBox();
    expect(after.y).toBeCloseTo(before.y, 0);
    await expect(page.locator('#overlay-home')).toBeVisible();
    expectNoErrors(errors);
  });
});

test.describe('Mobile touch layout @responsive', function () {
  test.use({
    viewport: { width: 430, height: 932 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  });

  test('mobile title and game controls are usable', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await expectNoPageOverflow(page);
    await startMatch(page);
    await expect(page.locator('#btn-home')).toBeVisible();
    await expectNoPageOverflow(page);
    await expect(page.locator('.choice')).toHaveCount(3);
    await page.locator('.choice').first().click();
    await expect(page.locator('.question-timer')).toBeVisible();
    await page.locator('#btn-pause').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'pause');
    await expect(page.locator('[data-action="resume"]')).toBeVisible();
    expectNoErrors(errors);
  });

  test('mobile Arcade scrolls and keeps home reachable', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'arcade');
    await expectNoPageOverflow(page);
    await page.evaluate(function () {
      document.getElementById('overlay').scrollTop = 9999;
    });
    const home = await page.locator('#overlay-home').boundingBox();
    expect(home.y).toBeGreaterThanOrEqual(0);
    await expect(page.locator('#overlay-home')).toBeVisible();
    expectNoErrors(errors);
  });
});
