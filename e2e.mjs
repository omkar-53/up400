import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const names = ['Mira', 'Jules', 'Pip', 'Nova', 'Bo'];
const contexts = await Promise.all(names.map((_, i) => browser.newContext({ viewport: i === 1 ? { width: 390, height: 844 } : { width: 1200, height: 850 } })));
const pages = await Promise.all(contexts.map(context => context.newPage()));
const errors = [];
for (const page of pages) page.on('pageerror', error => errors.push(error.message));
try {
  await Promise.all(pages.map(page => page.goto(process.env.UP400_BASE_URL ?? 'http://127.0.0.1:5180/')));
  await pages[0].getByRole('button', { name: 'Enable sounds' }).click();
  await Promise.all(pages.map(page => page.getByRole('button', { name: /Race with friends/ }).click()));
  const host = pages[0];
  await host.getByLabel('YOUR NAME').fill(names[0]);
  await host.getByRole('button', { name: /Create a room/ }).click();
  await host.getByText('Gather your flyers.').waitFor();
  const code = (await host.locator('.room-code span').innerText()).split(' ')[1];
  await Promise.all(pages.slice(1).map(async (page, i) => {
    await page.getByLabel('YOUR NAME').fill(names[i + 1]);
    await page.getByLabel('Room code').fill(code);
    await page.getByRole('button', { name: /Join friends/ }).click();
    await page.getByText('Gather your flyers.').waitFor();
  }));
  await host.locator('.friend-flyer').first().waitFor();
  assert.equal(await host.locator('.friend-flyer').count(), 5);
  await host.getByRole('button', { name: /Start the race/ }).click();
  await Promise.all(pages.map(page => page.getByText('Name something ridiculous you would pack for a trip to the Moon.').waitFor()));
  const answers = ['Rubber duck', 'rubber duck', 'Disco ball', 'paperclip', 'Bicycle'];
  await Promise.all(pages.map(async (page, i) => {
    await page.getByLabel('YOUR ANSWER').fill(answers[i]);
    await page.getByRole('button', { name: 'Submit answer' }).click();
  }));
  await Promise.all(pages.map(page => page.getByText('ROUND 01 REVEAL').waitFor()));
  const scores = await Promise.all(pages.map(async page => Number((await page.locator('.friends-result-points').innerText()).match(/\d+/)[0])));
  assert.deepEqual(scores, [45, 45, 100, 15, 60]);
  await host.waitForTimeout(1000);
  await host.screenshot({ path: 'up400/screenshots/friends-desktop.png' });
  await pages[1].screenshot({ path: 'up400/screenshots/friends-mobile.png' });
  await pages[1].reload();
  await pages[1].getByRole('region', { name: 'Shared race sky' }).waitFor();
  assert.equal(await pages[1].locator('.friend-flyer').count(), 5);
  assert.deepEqual(errors, []);
  console.log(`Five player screens agreed on scores ${scores.join(', ')} and one reconnected.`);
} finally {
  await Promise.all(contexts.map(context => context.close()));
  await browser.close();
}
