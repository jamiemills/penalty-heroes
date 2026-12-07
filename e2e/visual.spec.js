'use strict';

const { test, expect } = require('@playwright/test');
const { openGame, openScreen, startMatch, answerCorrect, showResult } = require('./helpers');

async function stable(page) {
  await page.addStyleTag({
    content:
      '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'
  });
  await page.evaluate(function () {
    window.requestAnimationFrame = function () {
      return 0;
    };
    return document.fonts.ready;
  });
  await page.waitForTimeout(180);
}

test.describe('Visual @visual', function () {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('title dock', async function ({ page }) {
    await openGame(page);
    await stable(page);
    await expect(page.locator('.title-dock')).toHaveScreenshot('title-dock.png');
  });

  test('arcade panel', async function ({ page }) {
    await openGame(page);
    await openScreen(page, 'arcade');
    await stable(page);
    await expect(page.locator('.arcade-panel')).toHaveScreenshot('arcade-panel.png');
  });

  test('result panel', async function ({ page }) {
    await openGame(page);
    await showResult(page, 5);
    await stable(page);
    await expect(page.locator('#overlay .panel').first()).toHaveScreenshot('result-panel.png');
  });

  test('landscape aim panel', async function ({ page }) {
    await page.setViewportSize({ width: 844, height: 390 });
    await openGame(page);
    await startMatch(page);
    await answerCorrect(page);
    await page.evaluate(function () {
      window.__penaltyHeroes.state.aimStart = performance.now();
      window.__penaltyHeroes.state.aimLimit = 600000;
    });
    await stable(page);
    await expect(page.locator('.aim-panel')).toHaveScreenshot('aim-panel-landscape.png');
  });
});
