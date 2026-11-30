(function () {
  const { regions, defaultRegion, getRegion, formatDate, formatRange } = window.TimeOffRegions;
  let currentRegion = defaultRegion;

  function setText(selector, text) {
    document.querySelector(selector).textContent = text;
  }

  function renderPolicy() {
    const region = getRegion(currentRegion);
    setText('#policy-title', region.policyTitle);
    setText('#policy-allowance', region.allowance);
    setText('#policy-holidays', region.holidays);
    setText('#policy-date-format', region.dateFormat);
    const list = document.querySelector('#policy-points');
    list.replaceChildren(...region.points.map((point) => {
      const item = document.createElement('li');
      item.textContent = point;
      return item;
    }));
    renderSummary();
  }

  function renderSummary() {
    const start = document.querySelector('#start-date').value;
    const endInput = document.querySelector('#end-date');
    endInput.min = start;
    const end = endInput.value;
    const range = start && end >= start ? formatRange(start, end, currentRegion) : '';
    setText('#request-summary', range ? `Requesting ${range}` : '');
  }

  function init() {
    const select = document.querySelector('#region-select');
    for (const [code, region] of Object.entries(regions)) {
      select.add(new Option(region.label, code));
    }
    select.value = currentRegion;
    select.addEventListener('change', () => {
      currentRegion = select.value;
      renderPolicy();
    });
    document.querySelector('#start-date').addEventListener('change', renderSummary);
    document.querySelector('#end-date').addEventListener('change', renderSummary);
    document.querySelector('#request-form').addEventListener('reset', () => {
      setTimeout(renderSummary);
    });
    renderPolicy();
  }

  window.TimeOffPage = {
    init,
    describeRequest(request) {
      return `${request.leaveType}, ${formatRange(request.startDate, request.endDate, currentRegion)}`;
    },
    formatDate: (isoDate) => formatDate(isoDate, currentRegion)
  };
})();
