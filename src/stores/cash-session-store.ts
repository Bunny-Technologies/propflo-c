import { create } from 'zustand';

interface CashSessionState {
  isVerified: boolean;
  permission: string | null;
  expiresAt: number | null;
  verify: (permission: string) => void;
  extend: () => void;
  lock: () => void;
  getRemainingMs: () => number;
  isExpired: () => boolean;
}

const SESSION_DURATION = 15 * 60 * 1000;

export const useCashSessionStore = create<CashSessionState>((set, get) => ({
  isVerified: false,
  permission: null,
  expiresAt: null,
  verify: (permission: string) =>
    set({
      isVerified: true,
      permission,
      expiresAt: Date.now() + SESSION_DURATION,
    }),
  extend: () =>
    set((state) =>
      state.isVerified
        ? { expiresAt: Date.now() + SESSION_DURATION }
        : state
    ),
  lock: () => set({ isVerified: false, permission: null, expiresAt: null }),
  getRemainingMs: () => {
    const { expiresAt } = get();
    if (!expiresAt) return 0;
    return Math.max(0, expiresAt - Date.now());
  },
  isExpired: () => {
    const { expiresAt, isVerified } = get();
    if (!isVerified || !expiresAt) return true;
    return Date.now() >= expiresAt;
  },
}));
