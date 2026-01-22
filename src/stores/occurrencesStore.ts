import { Occurrence, OccurrenceCategory, OccurrenceLocation, OccurrenceStatus } from '@/types';
import { mockOccurrences } from '@/data/mockData';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const STORAGE_KEY = 'urbanly-occurrences';
const VILA_DO_CONDE_BBOX = {
  minLat: 41.33,
  maxLat: 41.38,
  minLng: -8.77,
  maxLng: -8.70,
};

function isInsideVilaDoConde(lat: number, lng: number) {
  return (
    lat >= VILA_DO_CONDE_BBOX.minLat &&
    lat <= VILA_DO_CONDE_BBOX.maxLat &&
    lng >= VILA_DO_CONDE_BBOX.minLng &&
    lng <= VILA_DO_CONDE_BBOX.maxLng
  );
}

function shouldHardResetPersist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const version = typeof parsed?.version === 'number' ? parsed.version : 0;
    if (version < 2) return true;

    const occurrences = parsed?.state?.occurrences;
    if (!Array.isArray(occurrences)) return true;
    for (const o of occurrences) {
      const lat = o?.coordinates?.lat;
      const lng = o?.coordinates?.lng;
      if (typeof lat === 'number' && typeof lng === 'number' && !isInsideVilaDoConde(lat, lng)) {
        return true;
      }
    }

    return false;
  } catch {
    return true;
  }
}
if (typeof window !== 'undefined') {
  if (shouldHardResetPersist()) {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
    }
  }
}

interface OccurrencesStore {
  occurrences: Occurrence[];
  addOccurrence: (occurrence: Omit<Occurrence, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateOccurrence: (id: string, updates: Partial<Occurrence>) => void;
  deleteOccurrence: (id: string) => void;
  clearAllOccurrences: () => void;
  setOccurrences: (occurrences: Occurrence[]) => void;
  getOccurrenceById: (id: string) => Occurrence | undefined;
  getOccurrencesByUser: (userId: string) => Occurrence[];
  getOccurrencesByStatus: (status: OccurrenceStatus) => Occurrence[];
  getOccurrencesByCategory: (category: OccurrenceCategory) => Occurrence[];
}

export const useOccurrencesStore = create<OccurrencesStore>()(
  persist(
    (set, get) => ({
      occurrences: mockOccurrences,

      addOccurrence: (occurrenceData) => {
        const newOccurrence: Occurrence = {
          ...occurrenceData,
          id: Date.now().toString(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          occurrences: [newOccurrence, ...state.occurrences],
        }));
      },

      updateOccurrence: (id, updates) => {
        set((state) => ({
          occurrences: state.occurrences.map((o) =>
            o.id === id ? { ...o, ...updates, updatedAt: new Date() } : o
          ),
        }));
      },

      deleteOccurrence: (id) => {
        set((state) => ({
          occurrences: state.occurrences.filter((o) => o.id !== id),
        }));
      },

      clearAllOccurrences: () => {
        set({ occurrences: [] });
      },

      setOccurrences: (occurrences) => {
        set({ occurrences });
      },

      getOccurrenceById: (id) => {
        return get().occurrences.find((o) => o.id === id);
      },

      getOccurrencesByUser: (userId) => {
        return get().occurrences.filter((o) => o.userId === userId);
      },

      getOccurrencesByStatus: (status) => {
        return get().occurrences.filter((o) => o.status === status);
      },

      getOccurrencesByCategory: (category) => {
        return get().occurrences.filter((o) => o.category === category);
      },
    }),
    {
      name: STORAGE_KEY,
      version: 2,
      migrate: (persistedState, version) => {
        if (version < 2) {
          return { occurrences: mockOccurrences } as unknown as OccurrencesStore;
        }
        return persistedState as OccurrencesStore;
      },
    }
  )
);
