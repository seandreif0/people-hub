// Shared demo data, imported from the existing web demos so all three apps stay in sync.
import peopleHubData from '../../../data.json';

export * from '../../../mysp-demo-app/src/data/claims';
export * from '../../../mysp-demo-app/src/data/coverage';
export * from '../../../mysp-demo-app/src/data/members';
export * from '../../../mysp-demo-app/src/data/prescriptions';
export * from '../../../mysp-demo-app/src/data/providers';
export * from '../../../mysp-demo-app/src/utils/money';

export interface LeaveType {
  name: string;
  description: string;
}

export interface Benefit {
  title: string;
  description: string;
  action: string;
}

export interface Person {
  name: string;
  role: string;
  department: string;
  location: string;
  email: string;
}

export interface PeopleHubData {
  employee: { name: string; role: string; department: string; location: string };
  timeOff: { balanceDays: number; leaveTypes: LeaveType[] };
  benefits: Benefit[];
  directory: Person[];
}

export const data: PeopleHubData = peopleHubData;
