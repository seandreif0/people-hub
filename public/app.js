async function getJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error('Could not load this information.');
  }
  return response.json();
}

function makeElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

async function loadTimeOff() {
  const data = await getJson('/api/time-off');
  document.querySelector('#balance-days').textContent = data.balanceDays;
  const select = document.querySelector('#leave-type');
  for (const type of data.leaveTypes) {
    select.add(new Option(type.name, type.name));
  }

  document.querySelector('#request-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = document.querySelector('#request-message');
    const formData = new FormData(event.currentTarget);
    const response = await fetch('/api/time-off-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(formData))
    });
    const result = await response.json();
    message.textContent = response.ok
      ? `Request ${result.id} submitted for review.`
      : result.error;
    message.className = `form-message${response.ok ? ' success' : ' error'}`;
    if (response.ok) event.currentTarget.reset();
  });
}

async function loadBenefits() {
  const benefits = await getJson('/api/benefits');
  const grid = document.querySelector('#benefit-grid');
  grid.replaceChildren();
  benefits.forEach((benefit, index) => {
    const card = makeElement('article', 'benefit-card');
    const icon = makeElement('span', `card-icon ${['icon-mint', 'icon-lavender', 'icon-peach'][index % 3]}`, ['✳', '↗', '◎'][index % 3]);
    icon.setAttribute('aria-hidden', 'true');
    card.append(icon, makeElement('h2', '', benefit.title), makeElement('p', 'muted', benefit.description));
    const action = makeElement('a', 'text-link', `${benefit.action} →`);
    action.href = 'mailto:people@example.com';
    card.append(action);
    grid.append(card);
  });
}

async function loadDirectory() {
  try {
    const people = await getJson('/api/directory');
    window.PeopleDirectory.initDirectoryPage(document, people);
  } catch (error) {
    document.querySelector('#directory-count').textContent = 'We could not load people.';
    throw error;
  }
}

const page = document.body.dataset.page;
const pageLoaders = {
  'time-off': loadTimeOff,
  benefits: loadBenefits,
  directory: loadDirectory
};

if (pageLoaders[page]) {
  pageLoaders[page]().catch(() => {
    const target = document.querySelector('#request-message, #benefit-grid, #directory-list');
    if (target) {
      target.textContent = 'We could not load this section. Please try again.';
      target.classList.add('error');
    }
  });
}
