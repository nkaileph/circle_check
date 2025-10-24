export type UserRole = 'user' | 'admin';

export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface UserProfile {
  name: string;
  lastCheckIn: Date | null;
  contacts: EmergencyContact[];
  streak: number;
  totalCheckIns: number;
  location?: string;
}

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  location?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: AuthenticatedUser | null;
  isLoading: boolean;
  error: string;
  token: string | null;
}
