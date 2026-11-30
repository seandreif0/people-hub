(function (root) {
  const regions = {
    US: {
      label: 'United States',
      dateFormat: 'MM/DD/YYYY',
      policyTitle: 'United States time-off policy',
      allowance: '20 vacation days a year, plus 3 personal days',
      holidays: 'US federal holidays (11 days)',
      points: [
        'Vacation accrues each pay period and can be taken in full or half days.',
        'Up to 5 unused vacation days carry over into the next calendar year.',
        'Send requests of 5 or more days at least 2 weeks ahead.'
      ]
    },
    UK: {
      label: 'United Kingdom',
      dateFormat: 'DD/MM/YYYY',
      policyTitle: 'United Kingdom annual leave policy',
      allowance: '25 days annual leave, plus bank holidays',
      holidays: 'England and Wales bank holidays (8 days)',
      points: [
        'The leave year runs January to December.',
        'Up to 5 unused days carry over and must be used by 31 March.',
        'Sickness absence of more than 7 calendar days needs a fit note.'
      ]
    },
    IN: {
      label: 'India',
      dateFormat: 'DD-MM-YYYY',
      policyTitle: 'India leave policy',
      allowance: '18 days earned leave, plus 12 days casual and sick leave',
      holidays: 'National and state public holidays (12 days)',
      points: [
        'Earned leave accrues monthly; casual and sick leave are credited each January.',
        'Up to 10 earned leave days carry over into the next year.',
        'Send requests of more than 3 days at least 1 week ahead.'
      ]
    }
  };

  const defaultRegion = 'US';

  function getRegion(code) {
    return regions[code] || regions[defaultRegion];
  }

  function formatDate(isoDate, code) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
    if (!match) return '';
    const [, year, month, day] = match;
    return getRegion(code).dateFormat.replace('YYYY', year).replace('MM', month).replace('DD', day);
  }

  function formatRange(startDate, endDate, code) {
    const start = formatDate(startDate, code);
    const end = formatDate(endDate, code);
    if (!start || !end) return '';
    return start === end ? start : `${start} – ${end}`;
  }

  const api = { regions, defaultRegion, getRegion, formatDate, formatRange };
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.TimeOffRegions = api;
  }
})(this);
