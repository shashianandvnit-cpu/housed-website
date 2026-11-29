// Home page: heights of the blocks above the first photo at 360. Usage: node design/restyle-a/blocks_home.mjs <dist>...
import puppeteer from 'puppeteer-core';
import { findChrome } from '../../scripts/speed-check.mjs';
import { serve } from './gates_serve.mjs';

const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, timeout: 150000 });
for (const dir of process.argv.slice(2)) {
  const site = await serve(dir);
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800, isMobile: true, hasTouch: true });
  await page.goto(site.url + '/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  console.log(dir.split('/').pop(), await page.evaluate(() => [...document.querySelector('h1').parentElement.children].map((e) => {
    const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    return e.parentElement.tagName + '.' + e.parentElement.className + ' > ' + e.tagName + '.' + e.className + ' top ' + Math.round(r.top) + ' h ' + Math.round(r.height) + ' lines ' + Math.round(r.height / parseFloat(c.lineHeight)) + ' size ' + c.fontSize;
  })));
  await page.close();
  site.close();
}
await browser.close();
