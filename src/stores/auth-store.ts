import { create } from 'zustand';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  hasCashAccess: boolean;
  loaded: boolean;
  setUser: (user: AuthUser | null) => void;
  setCashAccess: (v: boolean) => void;
  setLoaded: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  hasCashAccess: false,
  loaded: false,
  setUser: (user) => set({ user }),
  setCashAccess: (v) => set({ hasCashAccess: v }),
  setLoaded: () => set({ loaded: true }),
}));

let fetchingAuth = false;

export function fetchAuthOnce() {
  if (fetchingAuth) return;
  const { loaded } = useAuthStore.getState();
  if (loaded) return;
  fetchingAuth = true;

  Promise.all([
    fetch('/api/auth/me').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('/api/cash/access/check').then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]).then(([meData, cashData]) => {
    const store = useAuthStore.getState();
    if (meData?.user) store.setUser(meData.user);
    if (cashData?.hasAccess) store.setCashAccess(true);
    store.setLoaded();
    fetchingAuth = false;
  });
}
