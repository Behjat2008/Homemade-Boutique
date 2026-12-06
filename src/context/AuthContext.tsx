import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {apiRequest, setApiToken} from '../lib/api';
import type {AdminStatusInfo, UserProfile} from '../types';

export type LoginResult =
  | {needsAdminSetup: true; email: string}
  | {needsAdminSetup: false; user: UserProfile};

interface AuthContextValue {
  user: UserProfile | null;
  adminStatus: AdminStatusInfo | null;
  authModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<LoginResult>;
  registerCustomer: (input: {
    name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    password: string;
  }) => Promise<UserProfile>;
  claimAdmin: (input: {
    email: string;
    name: string;
    password: string;
  }) => Promise<UserProfile>;
  updateProfile: (input: {
    name: string;
    phone: string;
    city: string;
    address: string;
  }) => Promise<UserProfile>;
  refreshAdminStatus: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatusInfo | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  const refreshAdminStatus = useCallback(async () => {
    try {
      const status = await apiRequest<AdminStatusInfo>('/api/auth/admin/status');
      setAdminStatus(status);
    } catch {
      // Ignore transient errors
    }
  }, []);

  useEffect(() => {
    void refreshAdminStatus();
  }, [refreshAdminStatus]);

  const openAuthModal = useCallback((tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      const res = await apiRequest<
        | {needsAdminSetup: true; email: string}
        | {token: string; user: UserProfile}
      >('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({email, password}),
      });

      if ('needsAdminSetup' in res && res.needsAdminSetup) {
        return {needsAdminSetup: true, email: res.email};
      }

      if ('token' in res && res.token && res.user) {
        setApiToken(res.token);
        setUser(res.user);
        return {needsAdminSetup: false, user: res.user};
      }

      throw new Error('Unexpected login response.');
    },
    [],
  );

  const registerCustomer = useCallback(
    async (input: {
      name: string;
      email: string;
      phone: string;
      city: string;
      address: string;
      password: string;
    }) => {
      const res = await apiRequest<{token: string; user: UserProfile}>(
        '/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(input),
        },
      );
      setApiToken(res.token);
      setUser(res.user);
      return res.user;
    },
    [],
  );

  const claimAdmin = useCallback(
    async (input: {email: string; name: string; password: string}) => {
      const res = await apiRequest<{token: string; user: UserProfile}>(
        '/api/auth/admin/claim',
        {
          method: 'POST',
          body: JSON.stringify(input),
        },
      );
      setApiToken(res.token);
      setUser(res.user);
      await refreshAdminStatus();
      return res.user;
    },
    [refreshAdminStatus],
  );

  const updateProfile = useCallback(
    async (input: {name: string; phone: string; city: string; address: string}) => {
      const res = await apiRequest<{user: UserProfile}>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
      setUser(res.user);
      return res.user;
    },
    [],
  );

  const logout = useCallback(() => {
    setApiToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        adminStatus,
        authModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        login,
        registerCustomer,
        claimAdmin,
        updateProfile,
        refreshAdminStatus,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
