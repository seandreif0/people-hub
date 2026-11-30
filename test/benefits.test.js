const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { createApp } = require('../server');

const publicDirectory = path.join(__dirname, '..', 'public');
const axeSource = fs.readFileSync(require.resolve('axe-core'), 'utf8');
const css = ['styles.css', 'benefits.css']
  .map((file) => path.join(publicDirectory, file))
  .filter((file) => fs.existsSync(file))
  .map((file) => fs.readFileSync(file, 'utf8'))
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
  const { document } = dom.window;
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline && !document.querySelector('.benefit-card, #benefit-grid.error')) {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  await new Promise((resolve) => setTimeout(resolve, 20));
  return dom.window;
}

function accessibleText(node) {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1 || node.getAttribute('aria-hidden') === 'true') return '';
  return [...node.childNodes].map(accessibleText).join('');
}

function accessibleName(element) {
  const label = element.getAttribute('aria-label');
  return (label || accessibleText(element)).replace(/\s+/g, ' ').trim();
}

function cssValue(name) {
  const matches = [...css.matchAll(new RegExp(`${name}\\s*:\\s*([^;}]+)`, 'g'))];
  assert.ok(matches.length, `${name} should be defined`);
  const value = matches.at(-1)[1].trim();
  return value.startsWith('var(') ? cssValue(value.slice(4, -1).trim()) : value;
}

function luminance(hex) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? [...value].map((c) => c + c).join('') : value;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground, background) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function ruleColor(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blocks = [...css.matchAll(new RegExp(`(?:^|})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g'))];
  const colors = blocks.map((block) => block[1].match(/(?:^|;)\s*color:\s*([^;]+)/)).filter(Boolean);
  assert.ok(colors.length, `${selector} should set a text color`);
  return colors.at(-1)[1].trim();
}

function resolveColor(value) {
  if (value.startsWith('var(')) return cssValue(value.slice(4, -1).trim());
  return value.startsWith('--') ? cssValue(value) : value;
}

test('Benefits page has no axe-core WCAG 2.1 A/AA or best-practice violations', async (t) => {
  const window = await loadBenefitsPage(t);
  window.eval(axeSource);
  const results = await window.axe.run(window.document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
    rules: {
      'color-contrast': { enabled: false },
      'label-content-name-mismatch': { enabled: true }
    }
  });
  const violations = [...results.violations].map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  assert.deepEqual(violations, []);
});

test('first Tab stop is a skip link that moves focus to the main content', async (t) => {
  const window = await loadBenefitsPage(t);
  const { document } = window;
  const firstFocusable = document.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
  assert.equal(accessibleName(firstFocusable), 'Skip to main content');
  const target = document.querySelector(firstFocusable.getAttribute('href'));
  assert.equal(target?.tagName, 'MAIN', 'skip link should point at <main>');
  assert.equal(target.getAttribute('tabindex'), '-1', '<main> should accept programmatic focus');
});

test('main navigation marks Benefits as the current page', async (t) => {
  const window = await loadBenefitsPage(t);
  const current = window.document.querySelectorAll('nav [aria-current="page"]');
  assert.equal(current.length, 1);
  assert.equal(current[0].textContent.trim(), 'Benefits');
});

test('benefits render as a labelled list of cards with h3 titles under one h1', async (t) => {
  const window = await loadBenefitsPage(t);
  const { document } = window;
  const headings = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
  assert.equal(headings.filter((level) => level === 1).length, 1);
  headings.reduce((previous, level) => {
    assert.ok(level <= previous + 1, `heading level jumps from h${previous} to h${level}`);
    return level;
  }, 0);

  const section = document.querySelector('#benefit-grid').closest('section');
  const label = document.getElementById(section.getAttribute('aria-labelledby'));
  assert.equal(label?.textContent.trim(), 'Your benefits');

  const items = document.querySelectorAll('#benefit-grid ul > li.benefit-card');
  assert.equal(items.length, 3);
  for (const item of items) assert.ok(item.querySelector('h3'), 'each card should have an h3 title');
});

test('card action links have unique names without the decorative arrow', async (t) => {
  const window = await loadBenefitsPage(t);
  const names = [...window.document.querySelectorAll('.benefit-card a')].map(accessibleName);
  assert.deepEqual(names, ['Explore coverage', 'View plan details', 'See resources']);
  assert.equal(accessibleName(window.document.querySelector('.help-banner a')), 'Ask People & Culture');
});

test('loading and error states are announced politely', async (t) => {
  const loaded = await loadBenefitsPage(t);
  const grid = loaded.document.querySelector('#benefit-grid');
  const status = loaded.document.querySelector('#benefit-status');
  assert.equal(status?.getAttribute('role'), 'status');
  assert.equal(grid.getAttribute('aria-busy'), 'false');
  assert.equal(status.textContent, '3 benefits loaded.');

  const failed = await loadBenefitsPage(t, { failBenefits: true });
  assert.equal(failed.document.querySelector('#benefit-grid').getAttribute('aria-busy'), 'false');
  assert.match(failed.document.querySelector('#benefit-status').textContent, /could not load/i);
});

test('Benefits text colors meet WCAG AA contrast (4.5:1)', () => {
  const pairs = [
    ['body text', '--ink', '#ffffff'],
    ['muted text', '--muted', '#ffffff'],
    ['eyebrows and card links', '--red', '#ffffff'],
    ['nav links', '--ink', '--grey'],
    ['active nav link', '--red', '--grey'],
    ['primary button', '#ffffff', '--red'],
    ['primary button hover', '#ffffff', '--red-dark'],
    ['footer text', ruleColor('.site-footer'), '--ink'],
    ['skip link', '#ffffff', '--ink']
  ];
  for (const [name, foreground, background] of pairs) {
    const ratio = contrast(resolveColor(foreground), resolveColor(background));
    assert.ok(ratio >= 4.5, `${name} contrast is ${ratio.toFixed(2)}:1`);
  }
});

test('keyboard focus uses a visible 3:1 outline on every background', () => {
  const rule = css.match(/:focus-visible[^{]*\{([^}]*)\}/);
  assert.ok(rule, 'a :focus-visible outline rule should exist');
  const [, width] = rule[1].match(/outline:\s*(\d+)px solid var\(--focus-ring\)/) || [];
  assert.ok(Number(width) >= 2, 'focus outline should be at least 2px');
  for (const background of ['#ffffff', '--grey']) {
    const ratio = contrast(cssValue('--focus-ring'), resolveColor(background));
    assert.ok(ratio >= 3, `focus ring contrast on ${background} is ${ratio.toFixed(2)}:1`);
  }
});
