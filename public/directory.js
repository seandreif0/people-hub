(function (root) {
  const FILTERS = [
    ['office', (person) => [person.location]],
    ['function', (person) => [person.function]],
    ['skill', (person) => person.skills || []]
  ];

  const sorted = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));

  function filterOptions(people) {
    return Object.fromEntries(FILTERS.map(([name, valuesOf]) => [name, sorted(people.flatMap(valuesOf))]));
  }

  function filterPeople(people, criteria = {}) {
    const query = (criteria.query || '').trim().toLowerCase();
    return people.filter((person) => {
      const text = [person.name, person.role, person.department, person.location, person.function, ...(person.skills || [])].join(' ').toLowerCase();
      if (query && !text.includes(query)) return false;
      return FILTERS.every(([name, valuesOf]) => !criteria[name] || valuesOf(person).includes(criteria[name]));
    });
  }

  function summarizeSkills(people) {
    const counts = new Map();
    for (const person of people) {
      for (const skill of new Set(person.skills || [])) counts.set(skill, (counts.get(skill) || 0) + 1);
    }
    return [...counts]
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
  }

  function bindDirectory({ people, search, filters, clearButton, render }) {
    function update() {
      const criteria = { query: search.value };
      for (const [name] of FILTERS) criteria[name] = filters[name].value;
      const matches = filterPeople(people, criteria);
      render(matches, summarizeSkills(matches));
    }

    search.addEventListener('input', update);
    for (const [name] of FILTERS) filters[name].addEventListener('change', update);
    clearButton.addEventListener('click', () => {
      for (const [name] of FILTERS) filters[name].value = '';
      update();
    });
    update();
  }

  function element(tagName, className, text) {
    const node = document.createElement(tagName);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function renderPeople(list, matches) {
    list.replaceChildren();
    if (!matches.length) {
      list.append(element('p', 'muted empty-state', 'No people match these filters.'));
      return;
    }
    for (const person of matches) {
      const row = element('article', 'person-row');
      const initials = person.name.split(' ').map((part) => part[0]).join('');
      const avatar = element('span', 'avatar person-avatar', initials);
      const details = element('div', 'person-details');
      details.append(element('h3', '', person.name), element('p', 'muted', `${person.role} · ${person.function}`));
      const skills = element('ul', 'person-skills');
      skills.setAttribute('aria-label', `${person.name}'s skills`);
      for (const skill of person.skills || []) skills.append(element('li', 'skill-tag', skill));
      details.append(skills);
      const team = element('span', 'person-team', person.department);
      const location = element('span', 'person-location', person.location);
      const email = element('a', 'person-email', person.email);
      email.href = `mailto:${person.email}`;
      row.append(avatar, details, team, location, email);
      list.append(row);
    }
  }

  function renderSummary(summaryList, summary) {
    summaryList.replaceChildren();
    if (!summary.length) {
      summaryList.append(element('li', 'muted', 'No skills to show.'));
      return;
    }
    for (const { skill, count } of summary) {
      const item = element('li', 'skill-summary-item');
      item.append(element('span', '', skill), element('span', 'skill-count', `${count} ${count === 1 ? 'person' : 'people'}`));
      summaryList.append(item);
    }
  }

  function initDirectoryPage(doc, people) {
    const filters = {
      office: doc.querySelector('#filter-office'),
      function: doc.querySelector('#filter-function'),
      skill: doc.querySelector('#filter-skill')
    };
    const options = filterOptions(people);
    for (const [name] of FILTERS) {
      for (const value of options[name]) filters[name].add(new Option(value, value));
    }
    const list = doc.querySelector('#directory-list');
    const count = doc.querySelector('#directory-count');
    const summaryList = doc.querySelector('#skills-summary-list');

    bindDirectory({
      people,
      search: doc.querySelector('#directory-search'),
      filters,
      clearButton: doc.querySelector('#clear-filters'),
      render(matches, summary) {
        count.textContent = `Showing ${matches.length} of ${people.length} people`;
        renderPeople(list, matches);
        renderSummary(summaryList, summary);
      }
    });
  }

  const api = { filterOptions, filterPeople, summarizeSkills, bindDirectory, initDirectoryPage };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PeopleDirectory = api;
})(typeof window !== 'undefined' ? window : globalThis);
