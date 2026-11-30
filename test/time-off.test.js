const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { formatDate, countDays, describeRange } = require('../public/time-off');

async function startServer(t) {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test('time-off data lists United States, United Kingdom and India policies', async (t) => {
  const baseUrl = await startServer(t);
  const { regions } = await (await fetch(`${baseUrl}/api/time-off`)).json();

  assert.deepEqual(regions.map((region) => region.code), ['US', 'UK', 'IN']);
  assert.deepEqual(regions.map((region) => region.name), ['United States', 'United Kingdom', 'India']);
  assert.deepEqual(regions.map((region) => region.dateFormat), ['MM/DD/YYYY', 'DD/MM/YYYY', 'DD-MM-YYYY']);
  for (const region of regions) assert.ok(region.policy.length >= 3, `${region.code} has a policy summary`);
});

test('dates are formatted for each region', () => {
  assert.equal(formatDate('2026-12-08', 'US'), '12/08/2026');
  assert.equal(formatDate('2026-12-08', 'UK'), '08/12/2026');
  assert.equal(formatDate('2026-12-08', 'IN'), '08-12-2026');
  assert.equal(formatDate('', 'IN'), '');
});

test('the date summary shows the range and day count in the region format', () => {
  assert.equal(countDays('2026-12-08', '2026-12-10'), 3);
  assert.equal(describeRange('2026-12-08', '2026-12-10', 'UK'), '08/12/2026 to 10/12/2026 · 3 calendar days');
  assert.equal(describeRange('2026-12-08', '2026-12-08', 'US'), '12/08/2026 to 12/08/2026 · 1 calendar day');
  assert.equal(describeRange('2026-12-10', '2026-12-08', 'US'), 'Your last day needs to be on or after your first day.');
  assert.equal(describeRange('', '', 'US'), 'Choose a first and last day to see your dates here.');
});

test('the Time Off page has a region selector and is labeled as demo data', async (t) => {
  const baseUrl = await startServer(t);
  const html = await (await fetch(`${baseUrl}/time-off`)).text();

  assert.match(html, /<label for="region">Work region<\/label>/);
  assert.match(html, /<select id="region"/);
  assert.match(html, /Demo data/);
  assert.match(html, /<script src="\/time-off\.js" defer><\/script>/);
  assert.match(html, /id="request-form"/);
});
