export const VIEWS = Object.freeze({
  HOME: 'home',
  DASHBOARD: 'dashboard',
  CONTACTS: 'contacts',
  HISTORY: 'history',
} as const);

export type ViewKey = (typeof VIEWS)[keyof typeof VIEWS];

export const DEMO_CREDENTIALS = Object.freeze({
  user: { email: 'margaret@example.com', password: 'password123' },
  admin: { email: 'admin@wellcheck.com', password: 'admin123' },
} as const);
