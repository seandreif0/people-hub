const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { regions, defaultRegion, getRegion, formatDate, formatRange } = require('../public/time-off-regions');

async function startServer(t) {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test('regions include United States, United Kingdom and India with a policy summary', () => {
  assert.deepEqual(Object.values(regions).map((region) => region.label), ['United States', 'United Kingdom', 'India']);
  assert.equal(defaultRegion, 'US');
  for (const region of Object.values(regions)) {
    assert.ok(region.policyTitle);
    assert.ok(region.allowance);
    assert.ok(region.holidays);
    assert.ok(region.points.length > 0);
  }
});

test('dates are formatted for each region', () => {
  assert.equal(formatDate('2026-08-10', 'US'), '08/10/2026');
  assert.equal(formatDate('2026-08-10', 'UK'), '10/08/2026');
  assert.equal(formatDate('2026-08-10', 'IN'), '10-08-2026');
  assert.equal(formatDate('not-a-date', 'UK'), '');
  assert.equal(getRegion('XX').label, 'United States');
});

test('date ranges use the regional format and collapse single days', () => {
  assert.equal(formatRange('2026-08-10', '2026-08-12', 'UK'), '10/08/2026 – 12/08/2026');
  assert.equal(formatRange('2026-08-10', '2026-08-10', 'IN'), '10-08-2026');
  assert.equal(formatRange('2026-08-10', '', 'US'), '');
});

test('Time Off page has a region selector, demo labeling and the request form', async (t) => {
  const baseUrl = await startServer(t);
  const html = await (await fetch(`${baseUrl}/time-off`)).text();

  assert.match(html, /<label for="region-select">Your region<\/label>/);
  assert.match(html, /<select id="region-select"/);
  assert.match(html, /Demo data/);
  assert.match(html, /Sample policy for demonstration only/);
  assert.match(html, /<form id="request-form">/);
  assert.match(html, /src="\/time-off-regions\.js"/);
  assert.match(html, /href="\/time-off\.css"/);
});

test('Time Off scripts and styles are served', async (t) => {
  const baseUrl = await startServer(t);
  for (const asset of ['/time-off-regions.js', '/time-off.js', '/time-off.css']) {
    const response = await fetch(`${baseUrl}${asset}`);
    assert.equal(response.status, 200, `${asset} should return 200`);
  }
});

test('the request flow still accepts ISO dates and rejects a last day before the first day', async (t) => {
  const baseUrl = await startServer(t);
  const post = (body) => fetch(`${baseUrl}/api/time-off-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const accepted = await post({ leaveType: 'Sick leave', startDate: '2026-12-01', endDate: '2026-12-02' });
  assert.equal(accepted.status, 201);
  assert.equal((await accepted.json()).status, 'Submitted');

  const rejected = await post({ leaveType: 'Vacation', startDate: '2026-12-10', endDate: '2026-12-08' });
  assert.equal(rejected.status, 400);
});
