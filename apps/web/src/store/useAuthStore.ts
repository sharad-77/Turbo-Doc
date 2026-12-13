import { authClient } from '@/lib/auth-client';
import { logger } from '@/lib/logger';
import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  name?: string;
  phoneNumber?: string | null;
  phoneNumberVerified?: boolean | null;
  emailVerified?: boolean;
  image?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const MOCK_USER: User = {
  id: 'dev-user-mock-1',
  email: 'alex.rivera@turbodoc.io',
  name: 'Alex Rivera',
  phoneNumber: '+1 (555) 019-2834',
  phoneNumberVerified: true,
  emailVerified: true,
  createdAt: '2025-01-15T08:00:00.000Z',
};

export const useAuthStore = create<AuthState>(set => ({
  user: MOCK_USER,
  isAuthenticated: true,
  isLoading: false,

  checkAuth: async () => {
    // If backend is reachable, try getting real session; otherwise fallback to mock user
    try {
      const { data } = await authClient.getSession();

      if (data?.user) {
        set({
          user: data.user,
          isAuthenticated: true,
          isLoading: false,
        });
        return;
      }
    } catch {
      logger.info('Backend unreachable, running in frontend preview mode with mock user.');
    }

    set({
      user: MOCK_USER,
      isAuthenticated: true,
      isLoading: false,
    });
  },
  logout: async () => {
    try {
      await authClient.signOut();
    } catch {
      // ignore
    }
    set({ user: null, isAuthenticated: false });
  },
}));
