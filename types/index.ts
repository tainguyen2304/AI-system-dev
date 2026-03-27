export * from './ai'

export type BaseNode = {
  name: string;
  path: string;
};

export type FileNode = BaseNode & {
  type: 'file';
  extension: string;
  size?: number;
};

export type FolderNode = BaseNode & {
  type: 'folder';
  children: TreeNode[];
  isOpen?: boolean;
};

export type TreeNode = FileNode | FolderNode;
