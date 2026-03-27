import { create } from 'zustand';

interface WorkspaceState {
  currentFilePath: string | null;
  fileContent: string;
  projectStructure: string; // Lưu cấu trúc thư mục
  setContext: (path: string, content: string) => void;
  setProjectStructure: (structure: string) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  currentFilePath: null,
  fileContent: '',
  projectStructure: '',
  setContext: (path, content) => set({ currentFilePath: path, fileContent: content }),
  setProjectStructure: (structure) => set({ projectStructure: structure }),
}));