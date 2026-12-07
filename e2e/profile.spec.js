'use strict';

const { test, expect } = require('@playwright/test');
const { openGame, openScreen, snapshot, collectErrors, expectNoErrors } = require('./helpers');

test.describe('Profile, gear and customisation @profile', function () {
  test('gear purchase and equip persist across reload', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page, { profile: { coins: 1000 } });
    await openScreen(page, 'gear');
    await page.locator('[data-action="gear-buy"][data-gear="rocket"]').click();
    await expect(page.locator('.gear-card.is-equipped')).toContainText('Rocket Boots');
    const bought = await page.evaluate(function () {
      const profile = JSON.parse(localStorage.getItem('penalty-heroes-profile-v1'));
      return { coins: profile.coins, gear: profile.gear, owned: profile.gearOwned };
    });
    expect(bought.gear).toBe('rocket');
    expect(bought.owned).toContain('rocket');
    expect(bought.coins).toBeLessThan(1000);
    await page.reload();
    await page.waitForFunction(function () {
      return Boolean(window.__penaltyHeroes);
    });
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.gear;
      })
    ).toBe('rocket');
    expectNoErrors(errors);
  });

  test('celebration unlocks with profile level and persists', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page, { profile: { heroXp: { ronaldo: 320 } } });
    await openScreen(page, 'style');
    await expect(page.locator('[data-action="celebration"][data-celebration="knee-slide"]')).toBeEnabled();
    await page.locator('[data-action="celebration"][data-celebration="knee-slide"]').click();
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.celebration;
      })
    ).toBe('knee-slide');
    await page.reload();
    await page.waitForFunction(function () {
      return Boolean(window.__penaltyHeroes);
    });
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.celebration;
      })
    ).toBe('knee-slide');
    expectNoErrors(errors);
  });

  test('commentary toggle persists in localStorage', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'arcade');
    await expect(page.locator('[data-action="toggle-commentary"]')).toContainText('Off');
    await page.locator('[data-action="toggle-commentary"]').click();
    await expect(page.locator('[data-action="toggle-commentary"]')).toContainText('On');
    expect(
      await page.evaluate(function () {
        return localStorage.getItem('penalty-heroes-commentary');
      })
    ).toBe('1');
    await page.reload();
    await page.waitForFunction(function () {
      return Boolean(window.__penaltyHeroes);
    });
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.state.commentary;
      })
    ).toBe(true);
    expectNoErrors(errors);
  });

  test('custom creator saves a player into the squad slot', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'creator');
    await page.locator('#creator-name').fill('Ash');
    await page.locator('#creator-number').fill('11');
    await page.locator('[data-action="creator-save"]').click();
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'title');
    const state = await snapshot(page);
    expect(state.character).toBe('custom');
    expect(state.squad).toMatchObject({ striker: 'custom' });
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.custom.name;
      })
    ).toBe('Ash');
    expectNoErrors(errors);
  });

  test('duel hand-off starts player two and reaches a winner', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await openScreen(page, 'duel-setup');
    await page.locator('#duel-p1').fill('Sam');
    await page.locator('#duel-p2').fill('Alex');
    await page.locator('[data-action="duel-start"]').click();
    await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
    await page.evaluate(function () {
      window.__penaltyHeroes.showResult(4);
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'duel-handoff');
    await page.locator('[data-action="duel-next"]').click();
    await expect(page.locator('#hud')).not.toHaveClass(/is-hidden/);
    expect(await snapshot(page)).toMatchObject({ duel: { turn: 1, names: ['Sam', 'Alex'] } });
    await page.evaluate(function () {
      window.__penaltyHeroes.showResult(3);
    });
    await expect(page.locator('#overlay')).toHaveAttribute('data-screen', 'duel-final');
    await expect(page.locator('.ribbon')).toContainText('Sam wins');
    expectNoErrors(errors);
  });

  test('saved profile data survives reload', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page, { profile: { coins: 77, heroXp: { ronaldo: 55 }, celebration: 'siu' } });
    expect(await snapshot(page)).toMatchObject({ coins: 77 });
    await page.reload();
    await page.waitForFunction(function () {
      return Boolean(window.__penaltyHeroes);
    });
    const state = await snapshot(page);
    expect(state.coins).toBe(77);
    expect(
      await page.evaluate(function () {
        return window.__penaltyHeroes.profile.heroXp.ronaldo;
      })
    ).toBe(55);
    expectNoErrors(errors);
  });
});
