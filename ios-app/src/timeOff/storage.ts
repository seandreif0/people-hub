import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TimeOffRequest } from './validation';

const STORAGE_KEY = 'people-hub-time-off-requests';

export async function loadRequests(): Promise<TimeOffRequest[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as TimeOffRequest[]) : [];
}

export async function saveRequests(requests: TimeOffRequest[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}
