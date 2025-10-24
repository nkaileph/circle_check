import { PublicUser, UserRecord } from '../types.js';

export const toPublicUser = (user: UserRecord): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  location: user.location,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});
