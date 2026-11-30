const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { directory } = require('../data.json');
const { filterOptions, filterPeople, summarizeSkills } = require('../public/directory-filters');

async function startServer(t) {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

const names = (people) => people.map((person) => person.name);

test('every directory employee has a function, skills and an example.com email', () => {
  for (const person of directory) {
    assert.ok(person.function, `${person.name} needs a function`);
    assert.ok(Array.isArray(person.skills) && person.skills.length > 0, `${person.name} needs skills`);
    assert.match(person.email, /@example\.com$/);
  }
});

test('filter options list each office, function and skill once, sorted', () => {
  const options = filterOptions(directory);
  assert.deepEqual(options.offices, ['Austin, TX', 'Boston, MA', 'Chicago, IL', 'New York, NY']);
  assert.deepEqual(options.functions, ['Design', 'Engineering', 'People Operations']);
  assert.ok(options.skills.includes('Accessibility'));
  assert.deepEqual(options.skills, [...new Set(options.skills)].sort((a, b) => a.localeCompare(b)));
});

test('each filter narrows the list on its own', () => {
  assert.deepEqual(names(filterPeople(directory, { office: 'Boston, MA' })), ['Taylor Reed']);
  assert.deepEqual(names(filterPeople(directory, { func: 'People Operations' })), ['Seth Fox', 'Taylor Reed']);
  assert.deepEqual(names(filterPeople(directory, { skill: 'Accessibility' })), ['Jordan Lee', 'Casey Patel']);
});

test('filters and search combine, and empty filters return everyone', () => {
  assert.deepEqual(names(filterPeople(directory, { office: 'New York, NY', func: 'People Operations', skill: 'Data analysis' })), ['Seth Fox']);
  assert.deepEqual(names(filterPeople(directory, { query: 'taylor', func: 'People Operations' })), ['Taylor Reed']);
  assert.deepEqual(names(filterPeople(directory, { query: '  Prototyping ' })), ['Jordan Lee']);
  assert.deepEqual(names(filterPeople(directory, { query: '', office: '', func: '', skill: '' })), names(directory));
  assert.deepEqual(names(filterPeople(directory)), names(directory));
});

test('conflicting filters return no people and an empty skills summary', () => {
  const matches = filterPeople(directory, { office: 'Austin, TX', func: 'People Operations' });
  assert.deepEqual(matches, []);
  assert.deepEqual(summarizeSkills(matches), []);
});

test('the skills summary counts people in the current set, most common first', () => {
  assert.deepEqual(summarizeSkills(directory).slice(0, 3), [
    { skill: 'Accessibility', count: 2 },
    { skill: 'Data analysis', count: 2 },
    { skill: 'Employee relations', count: 2 }
  ]);
  assert.deepEqual(summarizeSkills(filterPeople(directory, { func: 'People Operations' })), [
    { skill: 'Data analysis', count: 2 },
    { skill: 'Employee relations', count: 2 },
    { skill: 'Benefits administration', count: 1 },
    { skill: 'Workforce planning', count: 1 }
  ]);
  assert.deepEqual(summarizeSkills([{ skills: ['Prototyping', 'Prototyping'] }]), [{ skill: 'Prototyping', count: 1 }]);
});

test('Directory page ships the filters, skills summary and its own assets', async (t) => {
  const baseUrl = await startServer(t);
  const html = await (await fetch(`${baseUrl}/directory`)).text();
  for (const id of ['directory-search', 'filter-office', 'filter-function', 'filter-skill', 'clear-filters', 'directory-count', 'skills-summary-list', 'directory-list']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
  for (const id of ['filter-office', 'filter-function', 'filter-skill']) {
    assert.match(html, new RegExp(`<label>[A-Za-z]+<select id="${id}"`), `#${id} needs a label`);
  }
  assert.ok(html.indexOf('/directory-filters.js') < html.indexOf('/app.js'), 'filters script loads before app.js');

  for (const asset of ['/directory.css', '/directory-filters.js']) {
    assert.equal((await fetch(`${baseUrl}${asset}`)).status, 200, `${asset} should be served`);
  }
});

test('Directory assets load only on the Directory page', async (t) => {
  const baseUrl = await startServer(t);
  for (const route of ['/', '/time-off', '/benefits']) {
    const html = await (await fetch(`${baseUrl}${route}`)).text();
    assert.doesNotMatch(html, /directory\.css|directory-filters\.js/, `${route} should not load Directory assets`);
  }
});
