export type UserRole = 'user' | 'admin';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokenPayload {
  sub: number;
  role: UserRole;
}
