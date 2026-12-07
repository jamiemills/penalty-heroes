'use strict';

const { test, expect } = require('@playwright/test');
const {
  openGame,
  openScreen,
  showResult,
  showTrickResult,
  collectErrors,
  expectNoErrors,
  setShareMock
} = require('./helpers');

test.describe('Screens and overlays @screens', function () {
  test('all menu screens open with their primary content', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    const expected = [
      ['arcade', 'Pick your challenge', '.arcade-card'],
      ['daily', "Today's shootout", '.daily-calendar'],
      ['achievements', 'Badge cabinet', '.achievement-card'],
      ['style', 'Celebration wheel', '.style-card'],
      ['rivals', 'The keeper ladder', '.rival-card'],
      ['league', "This week's table", '.league-list'],
      ['squad', 'Build your Alternate squad', '.squad-roster-card'],
      ['gear', 'Boots & gloves', '.gear-list'],
      ['howto', 'Your matchday guide', '.how-item'],
      ['creator', 'Make your hero', '.creator-preview'],
      ['leaderboard', 'Penalty Heroes board', '#board-list'],
      ['duel-setup', 'Pass and play', '#duel-p1']
    ];
    for (const [screen, heading, child] of expected) {
      await openScreen(page, screen);
      await expect(page.locator('.result-heading')).toContainText(heading);
      await expect(page.locator(child).first()).toBeVisible();
      await expect(page.locator('#overlay-home')).toBeVisible();
    }
    await page.evaluate(function () {
      window.__penaltyHeroes.showTitle();
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    await expect(page.locator('#overlay-home')).toBeHidden();
    expectNoErrors(errors);
  });

  test('normal, cup, daily and rival result screens render their own content', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await showResult(page, 5);
    await expect(page.locator('.ribbon')).toContainText('Perfect shootout');
    await expect(page.locator('.stats-grid .stat')).toHaveCount(4);
    await expect(page.locator('[data-action="share-result"]')).toBeVisible();
    await expect(page.locator('#overlay-home')).toBeVisible();

    await page.evaluate(function () {
      window.__penaltyHeroes.showTitle();
      window.__penaltyHeroes.startCup();
      window.__penaltyHeroes.showResult(5);
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'result');
    await expect(page.locator('.cup-progress')).toBeVisible();
    await expect(page.locator('[data-action="cup-next"]')).toBeVisible();

    await page.evaluate(function () {
      window.__penaltyHeroes.showTitle();
      window.__penaltyHeroes.startDaily();
      window.__penaltyHeroes.showResult(5);
    });
    await expect(page.locator('.panel-kicker')).toContainText('Daily Challenge');
    await expect(page.locator('[data-action="daily-replay"]')).toBeVisible();
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.snapshot().dailyStreak;
      })
    ).toBe(1);

    await page.evaluate(function () {
      window.__penaltyHeroes.showTitle();
      window.__penaltyHeroes.startRival('alisson');
      window.__penaltyHeroes.showResult(5);
    });
    await expect(page.locator('.panel-kicker')).toContainText('Rival: Alisson');
    await expect(page.locator('.result-heading')).toContainText('Alisson beaten');
    await expect(page.locator('[data-action="rival-next"]')).toBeVisible();
    expectNoErrors(errors);
  });

  test('trick, duel handoff and duel final screens render', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await showTrickResult(page, 5);
    await expect(page.locator('.ribbon')).toContainText('Perfect round');
    await expect(page.locator('[data-action="trick-start"]')).toBeVisible();
    await expect(page.locator('#overlay-home')).toBeVisible();

    await page.evaluate(function () {
      window.__penaltyHeroes.showTitle();
      window.__penaltyHeroes.showDuelHandoff(['Sam', 'Alex']);
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'duel-handoff');
    await expect(page.locator('.result-heading')).toContainText('Sam scores');
    await expect(page.locator('[data-action="duel-next"]')).toBeVisible();

    await page.evaluate(function () {
      window.__penaltyHeroes.showTitle();
      window.__penaltyHeroes.showDuelFinal(['Sam', 'Alex'], 5, 3);
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'duel-final');
    await expect(page.locator('.ribbon')).toContainText('Sam wins');
    await expect(page.locator('.duel-result-card')).toHaveCount(2);
    expectNoErrors(errors);
  });

  test('back controls return through Arcade and to the title', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'arcade');
    await page.locator('[data-action="daily-panel"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'daily');
    await page.locator('[data-action="arcade-return"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'arcade');
    await page.locator('[data-action="arcade-back"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    expectNoErrors(errors);
  });

  test('share result builds a card and passes a PNG to the share sheet', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await showResult(page, 5);
    await setShareMock(page);
    await page.locator('[data-action="share-result"]').click();
    await expect
      .poll(function () {
        return page.evaluate(function () {
          return window.__sharePayload;
        });
      })
      .not.toBeNull();
    const payload = await page.evaluate(function () {
      return window.__sharePayload;
    });
    expect(payload.files).toBe(1);
    expect(payload.fileName).toBe('penalty-heroes-card.png');
    expect(payload.fileType).toBe('image/png');
    expect(payload.text).toContain('5/5');
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'result');
    expectNoErrors(errors);
  });

  test('result actions navigate to leaderboard and title', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await showResult(page, 4);
    await page.locator('[data-action="leaderboard"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'leaderboard');
    await page.locator('[data-action="board-back"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'result');
    await page.locator('[data-action="title"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    expectNoErrors(errors);
  });
});
