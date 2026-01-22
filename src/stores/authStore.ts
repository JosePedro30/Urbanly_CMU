import { User, AuthState } from '@/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useNotificationsStore } from '@/stores/notificationsStore';

type StoredUser = Omit<User, 'createdAt'> & { createdAt: string };

type StoredAuthUser = {
  user: StoredUser;
  passwordHash: string;
};

const USERS_STORAGE_KEY = 'urbanly-users';

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
function hashPassword(password: string) {
  let hash = 0;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return `v1:${hash.toString(16)}`;
}

function readUsersFromStorage(): StoredAuthUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as StoredAuthUser[];
  } catch {
    return [];
  }
}

function writeUsersToStorage(users: StoredAuthUser[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function toUser(stored: StoredUser): User {
  return {
    ...stored,
    createdAt: new Date(stored.createdAt),
  };
}

interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  updateProfile: (updates: { name?: string; avatar?: string }) => boolean;
  changePassword: (currentPassword: string, nextPassword: string) => Promise<boolean>;
  unlockBadge: (badge: { id: string; name: string; description: string; icon: string }, unlockedAt?: Date) => boolean;
  logout: () => void;
  completeOnboarding: () => void;
  hasCompletedOnboarding: boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      hasCompletedOnboarding: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 1000));

        const normalizedEmail = normalizeEmail(email);
        const users = readUsersFromStorage();
        const record = users.find(u => normalizeEmail(u.user.email) === normalizedEmail);
        if (!record) {
          set({ isLoading: false });
          return false;
        }
        if (hashPassword(password) !== record.passwordHash) {
          set({ isLoading: false });
          return false;
        }

        set({ user: toUser(record.user), isAuthenticated: true, isLoading: false });
        return true;
      },

      register: async (name: string, email: string, password: string) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 1000));

        const normalizedEmail = normalizeEmail(email);
        const users = readUsersFromStorage();

        const alreadyExists = users.some(u => normalizeEmail(u.user.email) === normalizedEmail);
        if (alreadyExists) {
          set({ isLoading: false });
          return false;
        }

        if (password.length < 6) {
          set({ isLoading: false });
          return false;
        }

        const now = new Date();
        const newUser: StoredUser = {
          id: Date.now().toString(),
          name: name.trim(),
          email: normalizedEmail,
          points: 0,
          level: 1,
          reportsCount: 0,
          badges: [],
          createdAt: now.toISOString(),
        };

        const nextUsers = [...users, { user: newUser, passwordHash: hashPassword(password) }];
        writeUsersToStorage(nextUsers);

        set({ user: toUser(newUser), isAuthenticated: true, isLoading: false });
        return true;
      },

      updateProfile: (updates) => {
        const current = get().user;
        if (!current) return false;

        const nextName = updates.name !== undefined ? updates.name.trim() : current.name;
        if (!nextName) return false;

        const nextAvatar = updates.avatar !== undefined ? (updates.avatar || undefined) : current.avatar;

        const users = readUsersFromStorage();
        const idx = users.findIndex(u => u.user.id === current.id);
        if (idx === -1) return false;

        const updatedStored: StoredUser = {
          ...users[idx].user,
          name: nextName,
          avatar: nextAvatar,
        };

        const nextUsers = [...users];
        nextUsers[idx] = { ...nextUsers[idx], user: updatedStored };
        writeUsersToStorage(nextUsers);

        set({ user: toUser(updatedStored) });
        return true;
      },

      changePassword: async (currentPassword: string, nextPassword: string) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 1000));

        const current = get().user;
        if (!current) {
          set({ isLoading: false });
          return false;
        }

        if (nextPassword.length < 6) {
          set({ isLoading: false });
          return false;
        }

        const users = readUsersFromStorage();
        const idx = users.findIndex(u => u.user.id === current.id);
        if (idx === -1) {
          set({ isLoading: false });
          return false;
        }

        const record = users[idx];
        if (hashPassword(currentPassword) !== record.passwordHash) {
          set({ isLoading: false });
          return false;
        }

        const nextUsers = [...users];
        nextUsers[idx] = { ...record, passwordHash: hashPassword(nextPassword) };
        writeUsersToStorage(nextUsers);

        set({ isLoading: false });
        return true;
      },

      unlockBadge: (badge, unlockedAt = new Date()) => {
        const current = get().user;
        if (!current) return false;
        const already = (current.badges ?? []).some(b => b.id === badge.id);
        if (already) return false;

        const users = readUsersFromStorage();
        const idx = users.findIndex(u => u.user.id === current.id);
        if (idx === -1) return false;

        const nextBadges = [
          ...(users[idx].user.badges ?? []),
          {
            id: badge.id,
            name: badge.name,
            description: badge.description,
            icon: badge.icon,
            unlockedAt,
          },
        ];

        const updatedStored: StoredUser = {
          ...users[idx].user,
          badges: nextBadges,
        };

        const nextUsers = [...users];
        nextUsers[idx] = { ...nextUsers[idx], user: updatedStored };
        writeUsersToStorage(nextUsers);

        set({ user: toUser(updatedStored) });
        try {
          useNotificationsStore.getState().add({
            type: 'achievement',
            title: `Conquista desbloqueada: ${badge.name}`,
            description: badge.description,
            icon: badge.icon,
            createdAt: unlockedAt,
          });
        } catch {
        }

        return true;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      completeOnboarding: () => {
        set({ hasCompletedOnboarding: true });
      },
    }),
    {
      name: 'urbanly-auth',
    }
  )
);
