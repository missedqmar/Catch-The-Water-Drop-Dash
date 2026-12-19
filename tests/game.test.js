const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

let browser, page;
before(async () => {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
after(async () => browser.close());

beforeEach(async (t) => {
    page = await browser.newPage();
    t.after(() => page.close());
    await page.route('https://**', route => route.abort()); // Skip third-party fonts and styles.
    await page.clock.install({ time: new Date('2025-01-01T00:00:00Z') });
    await page.clock.pauseAt(new Date('2025-01-01T00:00:01Z'));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
});

test('one falling item can only score or penalize once', async () => {
    await page.evaluate(() => {
        startGame();
        Math.random = () => 0.9;
        for (let i = 0; i < 3; i++) {
            spawnItem();
            const can = [...state.items][0].el;
            can.click();
            can.click();
        }
    });
    assert.equal(await page.textContent('#score'), '3');
    assert.equal(await page.textContent('#bestCombo'), '3');
    await page.evaluate(() => {
        Math.random = () => 0;
        spawnItem();
        const hazard = document.querySelector('.hazard');
        hazard.click();
        hazard.click();
    });
    assert.equal(await page.textContent('#score'), '2');
    assert.equal(await page.textContent('#combo'), 'x0');
    assert.equal(await page.evaluate(() => state.items.size), 0);
});

test('cart position matches the hitbox and a pause adds no movement', async () => {
    await page.evaluate(() => {
        startGame();
        spawnItem();
    });
    await page.clock.runFor(100);
    const offset = await page.evaluate(() =>
        playerEl.getBoundingClientRect().left - gameArea.getBoundingClientRect().left
        - gameArea.clientLeft - player.x);
    assert.ok(Math.abs(offset) < 1);
    const itemY = () => page.evaluate(() => [...state.items][0].y);
    const initial = await itemY();
    await page.evaluate(() => pauseBtn.click());
    await page.clock.runFor(5000);
    await page.evaluate(() => pauseBtn.click());
    await page.clock.runFor(16);
    assert.equal(await itemY(), initial);
    await page.clock.runFor(32);
    assert.ok(await itemY() > initial);
});

test('keyboard difficulty selection, goal-relative milestones, and replay', async () => {
    await page.focus('#diffNormal');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.textContent('#timer'), '45');
    await page.evaluate(() => {
        startGame();
        adjustProgress(60);
        checkMilestones();
        updateHUD();
    });
    assert.equal(await page.textContent('#progressPct'), '50%');
    assert.equal(await page.locator('#badges .badge').count(), 2);
    assert.ok(await page.isDisabled('#diffHard'));
    await page.evaluate(() => {
        adjustProgress(60);
        checkMilestones();
    });
    assert.equal(await page.textContent('#bestPct'), '100%');
    assert.ok(await page.isDisabled('#pauseBtn'));
    await page.evaluate(() => document.querySelector('#playAgain').click());
    assert.equal(await page.textContent('#progressPct'), '0%');
    assert.equal(await page.textContent('#bestPct'), '100%');
    assert.equal(await page.textContent('#badges'), '');
});
