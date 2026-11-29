import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch({headless:true});const a=await browser.newPage(),b=await browser.newPage();
try{
  await Promise.all([a.goto(process.env.UP400_BASE_URL ?? 'http://127.0.0.1:5180/'),b.goto(process.env.UP400_BASE_URL ?? 'http://127.0.0.1:5180/')]);
  await Promise.all([a,b].map(p=>p.getByRole('button',{name:/Race with friends/}).click()));
  await a.getByLabel('YOUR NAME').fill('Ari');await a.getByRole('button',{name:/Create a room/}).click();await a.getByText('Gather your flyers.').waitFor();
  const code=(await a.locator('.room-code span').innerText()).split(' ')[1];await b.getByLabel('YOUR NAME').fill('Bo');await b.getByLabel('Room code').fill(code);await b.getByRole('button',{name:/Join friends/}).click();await b.getByText('Gather your flyers.').waitFor();await a.getByRole('button',{name:/Start the race/}).click();
  for(let round=1;round<=8;round++){
    await Promise.all([a,b].map(p=>p.getByLabel('YOUR ANSWER').waitFor({timeout:10000})));
    await Promise.all([a,b].map(async p=>{await p.getByLabel('YOUR ANSWER').fill('paperclip');await p.getByRole('button',{name:'Submit answer'}).click()}));
    await Promise.all([a,b].map(p=>p.getByText(`ROUND ${String(round).padStart(2,'0')} REVEAL`).waitFor()));
  }
  await Promise.all([a,b].map(p=>p.getByText('THE FLIGHT LOG').waitFor({timeout:7000})));
  const scores=await a.locator('.final-board b').allTextContents();assert.deepEqual(scores,['120 m','120 m']);
  console.log('Two screens completed eight rounds, tied at 120 m, and saw the same final leaderboard.');
}finally{await Promise.all([a.close(),b.close()]);await browser.close()}
