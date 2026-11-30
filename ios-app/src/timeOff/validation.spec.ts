import assert from 'node:assert/strict';
import test from 'node:test';
import { TIME_OFF_ERROR, buildTimeOffRequest, validateTimeOffRequest } from './validation.ts';

const leaveTypes = [{ name: 'Vacation' }, { name: 'Sick leave' }, { name: 'Personal day' }];

test('accepts a known leave type with YYYY-MM-DD dates in order', () => {
  assert.equal(validateTimeOffRequest({ leaveType: 'Vacation', startDate: '2026-08-10', endDate: '2026-08-12' }, leaveTypes), null);
  assert.equal(validateTimeOffRequest({ leaveType: 'Sick leave', startDate: '2026-08-10', endDate: '2026-08-10' }, leaveTypes), null);
});

test('rejects unknown leave types, malformed dates and end before start', () => {
  const cases = [
    { leaveType: 'Sabbatical', startDate: '2026-08-10', endDate: '2026-08-12' },
    { leaveType: '', startDate: '2026-08-10', endDate: '2026-08-12' },
    { leaveType: 'Vacation', startDate: '08/10/2026', endDate: '2026-08-12' },
    { leaveType: 'Vacation', startDate: '2026-08-10', endDate: '' },
    { leaveType: 'Vacation', startDate: '2026-08-12', endDate: '2026-08-10' },
  ];
  for (const input of cases) {
    assert.equal(validateTimeOffRequest(input, leaveTypes), TIME_OFF_ERROR, JSON.stringify(input));
  }
});

test('builds requests like the server: REQ-1000+n id, 500-char note, Submitted', () => {
  const request = buildTimeOffRequest(
    { leaveType: 'Vacation', startDate: '2026-08-10', endDate: '2026-08-12', note: 'x'.repeat(600) },
    2,
  );
  assert.equal(request.id, 'REQ-1002');
  assert.equal(request.note.length, 500);
  assert.equal(request.status, 'Submitted');
});
