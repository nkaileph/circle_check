import type { ActionButton, NotificationResult } from '../services/notifications.js';
import type { PublicUser } from '../types.js';

export interface HelpLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface HelpRequestRecord {
  id: number;
  user: PublicUser | null;
  message?: string;
  location?: HelpLocation;
  actions: ActionButton[];
  notifications: NotificationResult[];
  createdAt: Date;
}

const helpRequests: HelpRequestRecord[] = [];
let nextId = 1;
const MAX_REQUESTS = 100;

export const helpRequestsStore = {
  add(entry: Omit<HelpRequestRecord, 'id' | 'createdAt'>): HelpRequestRecord {
    const record: HelpRequestRecord = {
      id: nextId++,
      createdAt: new Date(),
      ...entry,
    };

    helpRequests.unshift(record);
    if (helpRequests.length > MAX_REQUESTS) {
      helpRequests.pop();
    }

    return record;
  },

  recent(limit = 20): HelpRequestRecord[] {
    return helpRequests.slice(0, limit);
  },
};
