import { UserProfile } from '../types';

export const createInitialUserProfile = (): UserProfile => ({
  name: '',
  lastCheckIn: null,
  contacts: [],
  streak: 0,
  totalCheckIns: 0,
});

export const createInitialHistory = (): Date[] => [];

export const createDemoUserProfile = (): UserProfile => ({
  name: 'Margaret',
  lastCheckIn: null,
  contacts: [
    { name: 'Sarah (Daughter)', phone: '+1-555-0123' },
    { name: 'Tom (Neighbor)', phone: '+1-555-0456' },
  ],
  streak: 5,
  totalCheckIns: 23,
  location: 'Springfield, IL',
});

export const createDemoHistory = (): Date[] => [
  new Date('2024-09-20T09:30:00'),
  new Date('2024-09-19T10:15:00'),
  new Date('2024-09-18T08:45:00'),
  new Date('2024-09-17T11:20:00'),
  new Date('2024-09-16T09:10:00'),
];
