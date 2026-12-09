import { create } from "zustand";
import { NotificationItem, UserProfile } from "../types/models.ts";

interface AppState {
  user: UserProfile | null;
  authLoading: boolean;
  notifications: NotificationItem[];
  setUser: (user: UserProfile | null) => void;
  setAuthLoading: (loading: boolean) => void;
  setNotifications: (notifications: NotificationItem[]) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  authLoading: true,
  notifications: [],
  setUser: (user) => set({ user }),
  setAuthLoading: (authLoading) => set({ authLoading }),
  setNotifications: (notifications) => set({ notifications }),
  reset: () => set({ user: null, notifications: [] }),
}));
