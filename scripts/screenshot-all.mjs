/**
 * Takes full-page screenshots of all UNPLANNED site pages
 * Run: node scripts/screenshot-all.mjs
 * Requires: local dev server running on localhost:3000
 */

import {chromium} from 'playwright';
import {mkdirSync} from 'fs';
import {join} from 'path';

const OUTPUT_DIR = 'C:/Users/Varun Mahakal/OneDrive/Documents/Claude outputs/unplanned/screenshots';
mkdirSync(OUTPUT_DIR, {recursive: true});

const BASE = 'http://localhost:3000';

const PAGES = [
  {name: '01-homepage',         path: '/'},
  {name: '02-collections-all',  path: '/collections/all'},
  {name: '03-product-detail',   path: '/products/oversized-tshirt'},
  {name: '04-checkout',         path: '/checkout'},
  {name: '05-contact',          path: '/contact'},
  {name: '06-our-story',        path: '/our-story'},
  {name: '07-returns',          path: '/returns'},
  {name: '08-privacy-policy',   path: '/privacy-policy'},
  {name: '09-terms-of-service', path: '/terms-of-service'},
  {name: '10-search',           path: '/search?q=tshirt'},
  {name: '11-order-success',    path: '/order-success?orderId=UNP-TEST123'},
  {name: '12-404-page',         path: '/nonexistent-page'},
];

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Set viewport to standard desktop width
  await page.setViewportSize({width: 1440, height: 900});

  for (const {name, path} of PAGES) {
    const url = `${BASE}${path}`;
    console.log(`📸  ${name}  →  ${url}`);

    try {
      await page.goto(url, {waitUntil: 'networkidle', timeout: 20000});

      // Brief pause for animations to settle
      await page.waitForTimeout(1200);

      // Dismiss cookie banner if present
      const declineBtn = page.locator('button:has-text("DECLINE")');
      if (await declineBtn.count() > 0) {
        await declineBtn.click().catch(() => {});
        await page.waitForTimeout(300);
      }

      const outPath = join(OUTPUT_DIR, `${name}.png`);
      await page.screenshot({path: outPath, fullPage: true});
      console.log(`   ✅  saved → ${outPath}`);
    } catch (err) {
      console.error(`   ❌  failed: ${err.message}`);
    }
  }

  await browser.close();
  console.log('\nDone! All screenshots saved to:');
  console.log(OUTPUT_DIR);
}

run().catch(console.error);
