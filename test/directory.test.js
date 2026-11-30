const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { directory } = require('../data.json');
const { filterOptions, filterPeople, summarizeSkills, bindDirectory } = require('../public/directory');

const names = (people) => people.map((person) => person.name);

function control(value = '') {
  return Object.assign(new EventTarget(), { value });
}

function setUpDirectory() {
  const search = control();
  const filters = { office: control(), function: control(), skill: control() };
  const clearButton = new EventTarget();
  const renders = [];
  bindDirectory({ people: directory, search, filters, clearButton, render: (matches, summary) => renders.push({ matches, summary }) });
  const choose = (name, value) => {
    filters[name].value = value;
    filters[name].dispatchEvent(new Event('change'));
  };
  return { search, filters, clearButton, choose, latest: () => renders.at(-1) };
}

test('every directory employee has a function and at least one skill', () => {
  assert.equal(directory.length, 4);
  for (const person of directory) {
    assert.ok(person.function, `${person.name} needs a function`);
    assert.ok(Array.isArray(person.skills) && person.skills.length, `${person.name} needs skills`);
  }
});

test('filter options list each office, function and skill once, sorted', () => {
  const options = filterOptions(directory);
  assert.deepEqual(options.office, ['Austin, TX', 'Boston, MA', 'Chicago, IL', 'New York, NY']);
  assert.deepEqual(options.function, ['Design', 'Engineering', 'People Operations']);
  assert.deepEqual(options.skill, [
    'Accessibility', 'Benefits administration', 'Data analysis', 'Employee relations',
    'Prototyping', 'Team leadership', 'User research', 'Workforce planning'
  ]);
});

test('office, function, skill and search filters combine', () => {
  assert.deepEqual(names(filterPeople(directory, { office: 'Boston, MA' })), ['Taylor Reed']);
  assert.deepEqual(names(filterPeople(directory, { function: 'People Operations' })), ['Seth Fox', 'Taylor Reed']);
  assert.deepEqual(names(filterPeople(directory, { skill: 'Accessibility' })), ['Jordan Lee', 'Casey Patel']);
  assert.deepEqual(names(filterPeople(directory, { function: 'People Operations', skill: 'Data analysis' })), ['Seth Fox']);
  assert.deepEqual(names(filterPeople(directory, { query: ' prototyping ' })), ['Jordan Lee']);
  assert.deepEqual(filterPeople(directory, { office: 'Austin, TX', function: 'Design' }), []);
  assert.deepEqual(names(filterPeople(directory, { query: '', office: '', function: '', skill: '' })), names(directory));
});

test('the skills summary counts people per skill, most common first', () => {
  assert.deepEqual(summarizeSkills(filterPeople(directory, { function: 'People Operations' })), [
    { skill: 'Employee relations', count: 2 },
    { skill: 'Benefits administration', count: 1 },
    { skill: 'Data analysis', count: 1 },
    { skill: 'Workforce planning', count: 1 }
  ]);
  assert.deepEqual(summarizeSkills(directory).slice(0, 3), [
    { skill: 'Accessibility', count: 2 },
    { skill: 'Data analysis', count: 2 },
    { skill: 'Employee relations', count: 2 }
  ]);
  assert.deepEqual(summarizeSkills([]), []);
});

test('choosing filters re-renders the list and the skills summary', () => {
  const view = setUpDirectory();
  assert.equal(view.latest().matches.length, 4);
  view.choose('function', 'People Operations');
  assert.deepEqual(names(view.latest().matches), ['Seth Fox', 'Taylor Reed']);
  view.choose('skill', 'Benefits administration');
  assert.deepEqual(names(view.latest().matches), ['Taylor Reed']);
  assert.deepEqual(view.latest().summary.map((item) => item.skill), ['Benefits administration', 'Employee relations']);
});

test('clearing filters shows all 4 people again', () => {
  const view = setUpDirectory();
  view.choose('office', 'Chicago, IL');
  view.choose('skill', 'Accessibility');
  assert.deepEqual(names(view.latest().matches), ['Jordan Lee']);

  view.clearButton.dispatchEvent(new Event('click'));

  assert.deepEqual(Object.values(view.filters).map((filter) => filter.value), ['', '', '']);
  assert.deepEqual(names(view.latest().matches), names(directory));
  assert.deepEqual(view.latest().summary, summarizeSkills(directory));
});

test('Directory page ships labelled filters, the skills summary and its assets', async (t) => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const html = await (await fetch(`${baseUrl}/directory`)).text();
  for (const id of ['filter-office', 'filter-function', 'filter-skill']) {
    assert.match(html, new RegExp(`<label for="${id}">`), `#${id} needs a label`);
  }
  for (const id of ['clear-filters', 'directory-count', 'directory-list', 'skills-summary-list']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
  assert.ok(html.indexOf('/directory.js') < html.indexOf('/app.js'), 'directory.js loads before app.js');
  for (const asset of ['/directory.css', '/directory.js']) {
    assert.equal((await fetch(`${baseUrl}${asset}`)).status, 200, `${asset} should load`);
  }
});
