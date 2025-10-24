import 'dotenv/config';

const parseNumber = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const config = {
  port: parseNumber(process.env.PORT, 4000),
  corsOrigins: (process.env.CORS_ORIGINS ?? '').split(',').filter(Boolean),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  tokenExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieName: process.env.AUTH_COOKIE || 'circle_check_token',
  notificationsProvider: (process.env.NOTIFICATIONS_PROVIDER || '').toLowerCase(),
  fcmServerKey: process.env.FCM_SERVER_KEY || '',
  fcmSenderId: process.env.FCM_SENDER_ID || '',
  oneSignalAppId: process.env.ONESIGNAL_APP_ID || '',
  oneSignalApiKey: process.env.ONESIGNAL_API_KEY || '',
};
