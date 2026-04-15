import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProjectState {
  currentProjectId: string | null;
  currentProject: {
    id: string;
    name: string;
    slug: string;
    type: 'RESIDENTIAL' | 'COMMERCIAL';
    status: 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'NEW_LAUNCH';
    orgId: string;
  } | null;
  setCurrentProject: (project: ProjectState['currentProject']) => void;
  clearProject: () => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      currentProjectId: null,
      currentProject: null,
      setCurrentProject: (project) => set({ currentProject: project, currentProjectId: project?.id ?? null }),
      clearProject: () => set({ currentProject: null, currentProjectId: null }),
    }),
    { name: 'neev-project' }
  )
);
