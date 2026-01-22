import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DistanceUnit = 'km' | 'm';

export interface SettingsState {
  enableAchievementToasts: boolean;
  enableNotificationsBadge: boolean;
  defaultMapToMyLocation: boolean;
  distanceUnit: DistanceUnit;
}

interface SettingsStore extends SettingsState {
  setEnableAchievementToasts: (value: boolean) => void;
  setEnableNotificationsBadge: (value: boolean) => void;
  setDefaultMapToMyLocation: (value: boolean) => void;
  setDistanceUnit: (value: DistanceUnit) => void;
  reset: () => void;
}

const STORAGE_KEY = 'urbanly-settings';

const defaultSettings: SettingsState = {
  enableAchievementToasts: true,
  enableNotificationsBadge: true,
  defaultMapToMyLocation: true,
  distanceUnit: 'km',
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setEnableAchievementToasts: (value) => set({ enableAchievementToasts: value }),
      setEnableNotificationsBadge: (value) => set({ enableNotificationsBadge: value }),
      setDefaultMapToMyLocation: (value) => set({ defaultMapToMyLocation: value }),
      setDistanceUnit: (value) => set({ distanceUnit: value }),
      reset: () => set({ ...defaultSettings }),
    }),
    { name: STORAGE_KEY, version: 1 }
  )
);
