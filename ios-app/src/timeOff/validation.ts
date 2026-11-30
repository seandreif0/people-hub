// Mirrors POST /api/time-off-requests validation in ../../../server.js.
export interface TimeOffInput {
  leaveType?: string;
  startDate?: string;
  endDate?: string;
  note?: string;
}

export interface TimeOffRequest {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  note: string;
  status: 'Submitted';
}

export const TIME_OFF_ERROR = 'Choose a leave type and valid start and end dates.';

const validDate = /^\d{4}-\d{2}-\d{2}$/;

export function validateTimeOffRequest(
  input: TimeOffInput,
  leaveTypes: { name: string }[],
): string | null {
  const { leaveType, startDate = '', endDate = '' } = input;
  const knownType = leaveTypes.some((type) => type.name === leaveType);
  if (!knownType || !validDate.test(startDate) || !validDate.test(endDate) || endDate < startDate) {
    return TIME_OFF_ERROR;
  }
  return null;
}

export function buildTimeOffRequest(input: TimeOffInput, existingCount: number): TimeOffRequest {
  return {
    id: `REQ-${1000 + existingCount}`,
    leaveType: input.leaveType as string,
    startDate: input.startDate as string,
    endDate: input.endDate as string,
    note: String(input.note ?? '').slice(0, 500),
    status: 'Submitted',
  };
}
