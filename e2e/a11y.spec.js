'use strict';

const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const {
  openGame,
  openScreen,
  startMatch,
  answerCorrect,
  showResult,
  collectErrors,
  expectNoErrors
} = require('./helpers');

async function seriousViolations(page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return results.violations
    .filter(function (violation) {
      return violation.impact === 'critical' || violation.impact === 'serious';
    })
    .map(function (violation) {
      return {
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        nodes: violation.nodes.map(function (node) {
          return node.target;
        })
      };
    });
}

test.describe('Accessibility @a11y', function () {
  test.describe.configure({ timeout: 90000 });

  test('title and Arcade have no serious accessibility violations', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    expect(await seriousViolations(page)).toEqual([]);
    await openScreen(page, 'arcade');
    expect(await seriousViolations(page)).toEqual([]);
    expectNoErrors(errors);
  });

  test('daily, achievements and style screens pass accessibility checks', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    for (const screen of ['daily', 'achievements', 'style', 'rivals', 'gear', 'howto']) {
      await openScreen(page, screen);
      expect(await seriousViolations(page), screen).toEqual([]);
    }
    expectNoErrors(errors);
  });

  test('question and aim screens pass accessibility checks', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await startMatch(page);
    expect(await seriousViolations(page)).toEqual([]);
    await answerCorrect(page);
    expect(await seriousViolations(page)).toEqual([]);
    expectNoErrors(errors);
  });

  test('result screen passes accessibility checks', async function ({ page }) {
    const errors = collectErrors(page);
    await openGame(page);
    await showResult(page, 4);
    expect(await seriousViolations(page)).toEqual([]);
    expectNoErrors(errors);
  });
});
