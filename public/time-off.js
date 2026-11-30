(function (root) {
  const formatUsDate = ({ year, month, day }) => `${month}/${day}/${year}`;
  const formatUkDate = ({ year, month, day }) => `${day}/${month}/${year}`;
  const formatIndiaDate = ({ year, month, day }) => `${day}-${month}-${year}`;

  const DATE_FORMATTERS = {
    US: formatUsDate,
    UK: formatUkDate,
    IN: formatIndiaDate
  };

  function parseIsoDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    return match ? { year: match[1], month: match[2], day: match[3] } : null;
  }

  function formatDate(isoDate, regionCode) {
    const parts = parseIsoDate(isoDate);
    const formatter = DATE_FORMATTERS[regionCode] || formatUsDate;
    return parts ? formatter(parts) : '';
  }

  function countDays(startDate, endDate) {
    const start = Date.parse(`${startDate}T00:00:00Z`);
    const end = Date.parse(`${endDate}T00:00:00Z`);
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
    return Math.round((end - start) / 86400000) + 1;
  }

  function describeRange(startDate, endDate, regionCode) {
    if (!parseIsoDate(startDate) || !parseIsoDate(endDate)) {
      return 'Choose a first and last day to see your dates here.';
    }
    const days = countDays(startDate, endDate);
    if (!days) return 'Your last day needs to be on or after your first day.';
    const range = `${formatDate(startDate, regionCode)} to ${formatDate(endDate, regionCode)}`;
    return `${range} · ${days} calendar ${days === 1 ? 'day' : 'days'}`;
  }

  function initRegions(regions) {
    const doc = root.document;
    const select = doc.querySelector('#region');
    const form = doc.querySelector('#request-form');
    const startInput = doc.querySelector('#start-date');
    const endInput = doc.querySelector('#end-date');
    const summary = doc.querySelector('#date-summary');

    for (const region of regions) select.add(new root.Option(region.name, region.code));

    const currentRegion = () => regions.find((region) => region.code === select.value) || regions[0];

    function renderPolicy() {
      const region = currentRegion();
      doc.querySelector('#policy-region').textContent = region.name;
      doc.querySelector('#policy-date-format').textContent = region.dateFormat;
      const list = doc.querySelector('#policy-list');
      list.replaceChildren();
      for (const item of region.policy) {
        const row = doc.createElement('div');
        const term = doc.createElement('dt');
        const detail = doc.createElement('dd');
        term.textContent = item.label;
        detail.textContent = item.value;
        row.append(term, detail);
        list.append(row);
      }
    }

    function renderSummary() {
      summary.textContent = describeRange(startInput.value, endInput.value, currentRegion().code);
    }

    select.addEventListener('change', () => {
      renderPolicy();
      renderSummary();
    });
    startInput.addEventListener('change', renderSummary);
    endInput.addEventListener('change', renderSummary);
    form.addEventListener('reset', () => root.setTimeout(renderSummary));

    renderPolicy();
    renderSummary();

    return { currentRegion };
  }

  const api = { DATE_FORMATTERS, formatDate, countDays, describeRange, initRegions };
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.TimeOffRegions = api;
  }
})(typeof window === 'undefined' ? globalThis : window);
