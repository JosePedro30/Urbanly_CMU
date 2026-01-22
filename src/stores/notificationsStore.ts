import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationType = 'achievement';

export type NotificationItem = {
  id: string;
  type: NotificationType;
  title: string;
  description?: string;
  icon?: string;
  createdAt: Date;
  read: boolean;
};

type StoredNotificationItem = Omit<NotificationItem, 'createdAt'> & { createdAt: string };

interface NotificationsStore {
  items: NotificationItem[];
  unreadCount: () => number;
  add: (n: Omit<NotificationItem, 'id' | 'createdAt' | 'read'> & { id?: string; createdAt?: Date }) => void;
  markAllRead: () => void;
  clear: () => void;
}

const STORAGE_KEY = 'urbanly-notifications';

function toItem(stored: StoredNotificationItem): NotificationItem {
  return {
    ...stored,
    createdAt: new Date(stored.createdAt),
  };
}

function toStored(item: NotificationItem): StoredNotificationItem {
  return {
    ...item,
    createdAt: item.createdAt.toISOString(),
  };
}

export const useNotificationsStore = create<NotificationsStore>()(
  persist(
    (set, get) => ({
      items: [],

      unreadCount: () => get().items.filter(i => !i.read).length,

      add: (n) => {
        const id = n.id ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        const createdAt = n.createdAt ?? new Date();

        set(state => ({
          items: [
            {
              id,
              type: n.type,
              title: n.title,
              description: n.description,
              icon: n.icon,
              createdAt,
              read: false,
            },
            ...state.items,
          ].slice(0, 50),
        }));
      },

      markAllRead: () => {
        set(state => ({
          items: state.items.map(i => ({ ...i, read: true })),
        }));
      },

      clear: () => set({ items: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      migrate: (persistedState, _version) => {
        return (persistedState ?? { items: [] }) as { items: StoredNotificationItem[] };
      },
      partialize: (state) => ({ items: state.items.map(toStored) }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const rawItems = (state as unknown as { items?: unknown }).items;
        if (Array.isArray(rawItems)) {
          (state as unknown as { items: NotificationItem[] }).items = (rawItems as unknown[]).map((i) => {
            if (i && typeof (i as { createdAt?: unknown }).createdAt === 'string') return toItem(i as StoredNotificationItem);
            return i as NotificationItem;
          });
        }
      },
    }
  )
);
