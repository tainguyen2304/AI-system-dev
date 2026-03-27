import { TreeNode } from '@/types';
import { create } from 'zustand';

interface WorkspaceState {
  currentFilePath: string | null;
  openTabs: string[];
  files: Record<string, string>;
  projectStructure: TreeNode[];

  setProjectStructure: (tree: TreeNode[]) => void;
  openFile: (path: string, content: string) => void;
  closeTab: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  selectTab: (path: string) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  currentFilePath: null,
  openTabs: [],
  files: {},
  projectStructure: [],

  setProjectStructure: (tree) => set({ projectStructure: tree }),

  openFile: (path, content) => set((state) => ({
    currentFilePath: path,
    openTabs: state.openTabs.includes(path) ? state.openTabs : [...state.openTabs, path],
    files: { ...state.files, [path]: content }
  })),

  selectTab: (path) => set({ currentFilePath: path }),

  closeTab: (path) => set((state) => {
    const newTabs = state.openTabs.filter(t => t !== path);
    return {
      openTabs: newTabs,
      currentFilePath: state.currentFilePath === path ? (newTabs[0] || null) : state.currentFilePath
    };
  }),

  updateFileContent: (path, content) => set((state) => ({
    files: { ...state.files, [path]: content }
  })),
}));