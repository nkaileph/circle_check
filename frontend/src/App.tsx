import { useCallback, useEffect, useMemo, useState } from 'react';

import { api, type AuthResponse } from './api/client';
import { DEMO_CREDENTIALS, VIEWS, type ViewKey } from './constants';
import {
  createDemoHistory,
  createDemoUserProfile,
  createInitialHistory,
  createInitialUserProfile,
} from './data/initialData';
import { getFirstName } from './utils/name';
import type { AuthState, AuthenticatedUser, UserProfile } from './types';
import { DashboardView } from './views/DashboardView';
import { HomeView } from './views/HomeView';
import { ContactsView } from './views/ContactsView';
import { HistoryView } from './views/HistoryView';
import { LoginView } from './views/LoginView';
import { RegisterView } from './views/RegisterView';

const STORAGE_KEYS = {
  TOKEN: 'authToken',
  USER: 'userData',
};

const createInitialAuthState = (): AuthState => ({
  isAuthenticated: false,
  currentUser: null,
  isLoading: false,
  error: '',
  token: null,
});

const serializeUser = (user: AuthenticatedUser) => JSON.stringify(user);

const parseStoredUser = (storedUser: string | null): AuthenticatedUser | null => {
  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser) as AuthenticatedUser;
  } catch (error) {
    console.error('Unable to parse stored user', error);
    return null;
  }
};

const getDefaultsForUser = (user: AuthenticatedUser) => {
  if (user.email.toLowerCase() === DEMO_CREDENTIALS.user.email.toLowerCase()) {
    return {
      profile: createDemoUserProfile(),
      history: createDemoHistory(),
    };
  }

  if (user.role === 'admin') {
    return {
      profile: createDemoUserProfile(),
      history: createDemoHistory(),
    };
  }

  return {
    profile: createInitialUserProfile(),
    history: createInitialHistory(),
  };
};

function App() {
  const [currentView, setCurrentView] = useState<ViewKey>(VIEWS.HOME);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => createInitialUserProfile());
  const [checkInHistory, setCheckInHistory] = useState<Date[]>(() => createInitialHistory());
  const [authState, setAuthState] = useState<AuthState>(() => createInitialAuthState());
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const { isAuthenticated, currentUser, isLoading, error, token } = authState;
  const isAdmin = currentUser?.role === 'admin';

  const applySession = useCallback(
    (token: string, apiUser: AuthResponse['user']) => {
      const normalizedUser: AuthenticatedUser = {
        id: apiUser.id,
        name: apiUser.name,
        email: apiUser.email,
        role: apiUser.role,
        location: apiUser.location,
      };

      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, serializeUser(normalizedUser));

      const defaults = getDefaultsForUser(normalizedUser);

      setAuthState({
        isAuthenticated: true,
        currentUser: normalizedUser,
        isLoading: false,
        error: '',
        token,
      });

      setUserProfile({
        ...defaults.profile,
        name: getFirstName(normalizedUser.name) || defaults.profile.name,
        location: normalizedUser.location ?? defaults.profile.location,
      });

      setCheckInHistory(defaults.history);
      setCurrentView(normalizedUser.role === 'admin' ? VIEWS.DASHBOARD : VIEWS.HOME);
      setAuthMode('login');
    },
    [],
  );

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const storedUser = parseStoredUser(localStorage.getItem(STORAGE_KEYS.USER));
    if (!token) {
      return;
    }

    let isCancelled = false;

    const restoreSession = async () => {
      setAuthState((prev) => ({ ...prev, isLoading: true }));
      try {
        const { user } = await api.currentUser(token);
        if (isCancelled) return;
        applySession(token, user);
      } catch (err) {
        if (isCancelled) return;
        console.error('Session restore failed', err);
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        setAuthState(createInitialAuthState());
      }
    };

    if (storedUser) {
      // Optimistically set minimal state while we validate the session
      const defaults = getDefaultsForUser(storedUser);
      setAuthState((prev) => ({
        ...prev,
        currentUser: storedUser,
        isAuthenticated: true,
        token,
      }));
      setUserProfile({
        ...defaults.profile,
        name: getFirstName(storedUser.name) || defaults.profile.name,
        location: storedUser.location ?? defaults.profile.location,
      });
      setCheckInHistory(defaults.history);
      setCurrentView(storedUser.role === 'admin' ? VIEWS.DASHBOARD : VIEWS.HOME);
    }

    restoreSession();

    return () => {
      isCancelled = true;
    };
  }, [applySession]);

  const navigateTo = useCallback(
    (view: ViewKey) => {
      if (view === VIEWS.DASHBOARD && !isAdmin) {
        return;
      }
      setCurrentView(view);
    },
    [isAdmin],
  );

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      setAuthState((prev) => ({ ...prev, isLoading: true, error: '' }));

      try {
        const { token, user } = await api.login(email, password);
        applySession(token, user);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setAuthState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
      }
    },
    [applySession],
  );

  const handleRegister = useCallback(
    async (payload: { name: string; email: string; password: string; location?: string }) => {
      setAuthState((prev) => ({ ...prev, isLoading: true, error: '' }));

      try {
        const { token, user } = await api.register(payload);
        applySession(token, user);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setAuthState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
      }
    },
    [applySession],
  );

  const handleLogout = useCallback(() => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      api.logout(token).catch((err) => {
        console.warn('Logout request failed', err);
      });
    }

    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setAuthState(createInitialAuthState());
    setCurrentView(VIEWS.HOME);
    setAuthMode('login');
    setUserProfile(createInitialUserProfile());
    setCheckInHistory(createInitialHistory());
  }, []);

  const hasCheckedInToday = useMemo(() => {
    if (!userProfile.lastCheckIn) {
      return false;
    }
    const today = new Date().toDateString();
    const lastCheckIn = new Date(userProfile.lastCheckIn).toDateString();
    return today === lastCheckIn;
  }, [userProfile.lastCheckIn]);

  const hoursSinceLastCheckIn = useMemo(() => {
    if (!userProfile.lastCheckIn) {
      return null;
    }
    const now = new Date();
    const last = new Date(userProfile.lastCheckIn);
    return Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60));
  }, [userProfile.lastCheckIn]);

  const handleCheckIn = useCallback(() => {
    const now = new Date();
    setUserProfile((prev) => {
      const checkedToday = prev.lastCheckIn
        ? new Date(prev.lastCheckIn).toDateString() === now.toDateString()
        : false;

      return {
        ...prev,
        lastCheckIn: now,
        totalCheckIns: prev.totalCheckIns + 1,
        streak: checkedToday ? prev.streak : prev.streak + 1,
      };
    });
    setCheckInHistory((prev) => [now, ...prev]);
  }, []);

  const handleAddContact = useCallback((contact: UserProfile['contacts'][number]) => {
    setUserProfile((prev) => ({
      ...prev,
      contacts: [...prev.contacts, contact],
    }));
  }, []);

  const handleRemoveContact = useCallback((indexToRemove: number) => {
    setUserProfile((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((_, index) => index !== indexToRemove),
    }));
  }, []);

  const handleEmergency = useCallback(
    async (payload: { message?: string; location?: { lat: number; lng: number; address?: string } }) => {
      const authToken = token ?? localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (!authToken) {
        throw new Error('You must be signed in to request help.');
      }

      return api.requestHelp(authToken, {
        message: payload.message,
        location: payload.location,
        targets: [],
      });
    },
    [token],
  );

  if (!isAuthenticated) {
    if (authMode === 'register') {
      return (
        <RegisterView
          isLoading={isLoading}
          errorMessage={error}
          onSubmit={handleRegister}
          onSwitchToLogin={() => {
            setAuthMode('login');
            setAuthState((prev) => ({ ...prev, error: '' }));
          }}
        />
      );
    }

    return (
      <LoginView
        isLoading={isLoading}
        errorMessage={error}
        onSubmit={handleLogin}
        defaultEmail={DEMO_CREDENTIALS.user.email}
        defaultPassword={DEMO_CREDENTIALS.user.password}
        onSwitchToRegister={() => {
          setAuthMode('register');
          setAuthState((prev) => ({ ...prev, error: '' }));
        }}
      />
    );
  }

  if (currentView === VIEWS.DASHBOARD) {
    return (
      <DashboardView
        user={userProfile}
        checkInHistory={checkInHistory}
        currentUserName={currentUser?.name ?? userProfile.name}
        onLogout={handleLogout}
        onBackToHome={() => navigateTo(VIEWS.HOME)}
      />
    );
  }

  if (currentView === VIEWS.CONTACTS) {
    return (
      <ContactsView
        contacts={userProfile.contacts}
        onRemoveContact={handleRemoveContact}
        onAddContact={handleAddContact}
        onBack={() => navigateTo(VIEWS.HOME)}
      />
    );
  }

  if (currentView === VIEWS.HISTORY) {
    return (
      <HistoryView
        checkInHistory={checkInHistory}
        user={userProfile}
        onBack={() => navigateTo(VIEWS.HOME)}
      />
    );
  }

  return (
    <HomeView
      user={userProfile}
      hasCheckedInToday={hasCheckedInToday}
      hoursSinceLastCheckIn={hoursSinceLastCheckIn}
      onCheckIn={handleCheckIn}
      onLogout={handleLogout}
      onNavigate={navigateTo}
      onEmergency={handleEmergency}
      isAdmin={isAdmin}
    />
  );
}

export default App;
