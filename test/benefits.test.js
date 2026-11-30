const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { createApp } = require('../server');

const publicDirectory = path.join(__dirname, '..', 'public');
const axeSource = fs.readFileSync(require.resolve('axe-core'), 'utf8');
const css = ['styles.css', 'benefits.css']
  .map((file) => fs.readFileSync(path.join(publicDirectory, file), 'utf8'))
  .join('\n');

async function startServer(t) {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

async function loadBenefitsPage(t, { failBenefits = false } = {}) {
  const baseUrl = await startServer(t);
  const dom = await JSDOM.fromURL(`${baseUrl}/benefits`, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: new VirtualConsole(),
    beforeParse(window) {
      window.fetch = (input, init) => {
        const url = new URL(input, baseUrl);
        if (failBenefits && url.pathname === '/api/benefits') {
          return Promise.resolve(new Response('{}', { status: 500 }));
        }
        return fetch(url, init);
      };
    }
  });
  t.after(() => dom.window.close());
  const grid = () => dom.window.document.querySelector('#benefit-grid');
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline && grid().getAttribute('aria-busy') !== 'false') {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  return dom.window;
}

function accessibleName(element) {
  const text = (node) => {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1 || node.getAttribute('aria-hidden') === 'true') return '';
    return [...node.childNodes].map(text).join('');
  };
  return (element.getAttribute('aria-label') || text(element)).replace(/\s+/g, ' ').trim();
}

function cssVar(name) {
  const matches = [...css.matchAll(new RegExp(`${name}\\s*:\\s*([^;}]+)`, 'g'))];
  assert.ok(matches.length, `${name} should be defined`);
  const value = matches.at(-1)[1].trim();
  return value.startsWith('var(') ? cssVar(value.slice(4, -1).trim()) : value;
}

function contrast(first, second) {
  const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

test('Benefits page has no axe-core WCAG 2.1 A/AA violations', async (t) => {
  const window = await loadBenefitsPage(t);
  window.eval(axeSource);
  const results = await window.axe.run(window.document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    rules: { 'color-contrast': { enabled: false } }
  });
  const violations = [...results.violations].map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  assert.deepEqual(violations, []);
});

test('first Tab stop is a skip link to the main content', async (t) => {
  const { document } = await loadBenefitsPage(t);
  const first = document.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
  assert.equal(accessibleName(first), 'Skip to main content');
  const target = document.querySelector(first.getAttribute('href'));
  assert.equal(target?.tagName, 'MAIN');
  assert.equal(target.getAttribute('tabindex'), '-1');
});

test('main navigation marks Benefits as the current page', async (t) => {
  const { document } = await loadBenefitsPage(t);
  const current = document.querySelectorAll('nav [aria-current="page"]');
  assert.equal(current.length, 1);
  assert.equal(current[0].textContent.trim(), 'Benefits');
});

test('benefits render as a list of cards with h3 titles and clean link names', async (t) => {
  const { document } = await loadBenefitsPage(t);
  const levels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
  assert.equal(levels.filter((level) => level === 1).length, 1);
  levels.reduce((previous, level) => {
    assert.ok(level <= previous + 1, `heading level jumps from h${previous} to h${level}`);
    return level;
  }, 0);

  const cards = document.querySelectorAll('#benefit-grid ul > li.benefit-card');
  assert.equal(cards.length, 3);
  for (const card of cards) assert.ok(card.querySelector('h3'));
  const names = [...document.querySelectorAll('.benefit-card a')].map(accessibleName);
  assert.deepEqual(names, ['Explore coverage', 'View plan details', 'See resources']);
});

test('loading and error states are announced in a status region', async (t) => {
  const loaded = await loadBenefitsPage(t);
  assert.equal(loaded.document.querySelector('#benefit-status').textContent, '3 benefits loaded.');

  const failed = await loadBenefitsPage(t, { failBenefits: true });
  assert.equal(failed.document.querySelector('#benefit-grid').getAttribute('aria-busy'), 'false');
  assert.match(failed.document.querySelector('#benefit-status').textContent, /could not load/i);
});

test('keyboard focus outline has at least 3:1 contrast on the header and nav', () => {
  const rule = css.match(/a:focus-visible[^{]*\{([^}]*)\}/);
  assert.ok(rule, 'links should have a :focus-visible outline');
  const [, width] = rule[1].match(/outline:\s*(\d+)px solid var\(--focus-ring\)/) || [];
  assert.ok(Number(width) >= 2, 'focus outline should be at least 2px');
  const ring = cssVar('--focus-ring');
  for (const [area, background] of [['header', '#ffffff'], ['nav bar', cssVar('--grey')]]) {
    const ratio = contrast(ring, background);
    assert.ok(ratio >= 3, `focus ring ${ring} on ${area} ${background} is ${ratio.toFixed(2)}:1`);
  }
});
