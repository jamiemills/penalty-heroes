'use strict';

const { test, expect } = require('@playwright/test');
const { openGame, startMatch, answerCorrect } = require('./helpers');

test.describe('Performance @perf', function () {
  test('boot and playable frame samples stay within budget', async function ({ page }) {
    const started = Date.now();
    await openGame(page);
    const bootMs = Date.now() - started;
    const nav = await page.evaluate(function () {
      const entry = performance.getEntriesByType('navigation')[0];
      return entry ? { duration: entry.duration, domContentLoaded: entry.domContentLoadedEventEnd } : null;
    });
    expect(bootMs).toBeLessThan(8000);
    expect(nav.duration).toBeLessThan(5000);
    await startMatch(page);
    await answerCorrect(page);
    const frames = await page.evaluate(function () {
      return new Promise(function (resolve) {
        const samples = [];
        let previous = performance.now();
        let count = 0;
        function frame(now) {
          samples.push(now - previous);
          previous = now;
          count += 1;
          if (count >= 45) {
            samples.sort(function (a, b) {
              return a - b;
            });
            resolve({ p50: samples[22], p95: samples[42], max: samples[samples.length - 1] });
            return;
          }
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
    });
    expect(frames.p50).toBeLessThan(650);
    expect(frames.p95).toBeLessThan(1200);
    expect(frames.max).toBeLessThan(3000);
    test.info().annotations.push({
      type: 'performance',
      description: JSON.stringify({
        note: 'Headless CI scheduling allowance',
        bootMs: bootMs,
        nav: nav,
        frames: frames
      })
    });
  });
});
