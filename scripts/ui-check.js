// Runs axe-core (WCAG 2.1 AA) in Chromium, html-validate, console-error and favicon
// checks on each People Hub page changed relative to the base branch.
const { execSync, spawnSync } = require('node:child_process');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const { createApp } = require('../server');

const PAGES = ['time-off', 'benefits', 'directory'];
const VIEWPORTS = [{ width: 1280, height: 900 }, { width: 390, height: 844 }];

function changedPages() {
  if (process.env.PAGES) return process.env.PAGES.split(',').filter(Boolean);
  const base = process.env.BASE_REF || 'main';
  const diff = execSync(`git diff --name-only origin/${base}...HEAD`, { encoding: 'utf8' });
  return PAGES.filter((page) => diff.split('\n').some((file) => file.startsWith(`public/${page}`)));
}

async function main() {
  const pages = changedPages();
  if (!pages.length) {
    console.log('No page files changed; nothing to check.');
    return;
  }

  const failures = [];
  const html = spawnSync('npx', ['html-validate', ...pages.map((page) => `public/${page}.html`)], { encoding: 'utf8' });
  if (html.status !== 0) failures.push(`html-validate:\n${html.stdout}${html.stderr}`);

  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();

  for (const page of pages) {
    for (const viewport of VIEWPORTS) {
      const label = `/${page} @ ${viewport.width}px`;
      const context = await browser.newContext({ viewport });
      const tab = await context.newPage();
      const errors = [];
      tab.on('pageerror', (error) => errors.push(error.message));
      tab.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
      await tab.goto(`${baseUrl}/${page}`, { waitUntil: 'networkidle' });

      const icon = await tab.evaluate(() => document.querySelector('link[rel~="icon"]')?.href || '/favicon.ico');
      if (!icon.startsWith('data:')) {
        const response = await context.request.get(new URL(icon, `${baseUrl}/`).href);
        if (!response.ok()) failures.push(`${label} favicon: ${icon} returned ${response.status()}`);
      }

      const results = await new AxeBuilder({ page: tab }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      for (const violation of results.violations) {
        const targets = violation.nodes.map((node) => node.target.join(' ')).join(', ');
        failures.push(`${label} axe ${violation.id}: ${violation.help} -> ${targets}`);
      }
      for (const error of errors) failures.push(`${label} console error: ${error}`);
      if (!results.violations.length && !errors.length) console.log(`ok ${label}`);
      await context.close();
    }
  }

  await browser.close();
  server.close();

  if (failures.length) {
    console.error(`\n${failures.length} UI check failure(s):\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`\nAll UI checks passed for: ${pages.join(', ')}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
