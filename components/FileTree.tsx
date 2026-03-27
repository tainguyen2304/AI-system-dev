"use client"

import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import { TreeNode } from '@/types';
import { ChevronDown, ChevronRight, File, Folder } from 'lucide-react';
import { useState } from 'react';

const sortNodes = (nodes: TreeNode[]): TreeNode[] => {
  return [...nodes].sort((a, b) => {
    // 1. Ưu tiên Folder lên trước File
    if (a.type === 'folder' && b.type !== 'folder') return -1;
    if (a.type !== 'folder' && b.type === 'folder') return 1;

    // 2. Sắp xếp theo bảng chữ cái (Alphabetical) nếu cùng loại
    return a.name.localeCompare(b.name, undefined, {
      numeric: true,
      sensitivity: 'base'
    });
  });
};

export const FileTree = ({ nodes }: { nodes: TreeNode[] }) => {
  // Guard clause để tránh lỗi crash nếu nodes không phải array
  if (!Array.isArray(nodes)) return null;

  // Sắp xếp trước khi render
  const sortedNodes = sortNodes(nodes);

  return (
    <div className="flex flex-col gap-0.5 py-2">
      {sortedNodes.map((node) => (
        <FileTreeNode key={node.path} node={node} />
      ))}
    </div>
  );
};


const FileTreeNode = ({ node }: { node: TreeNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const workspace = useWorkspaceStore();

  const handleFileClick = async () => {
    // CHÚ Ý: Đổi 'directory' -> 'folder' cho khớp với TreeNode
    if (node.type === 'folder') {
      setIsOpen(!isOpen);
      return;
    }

    if (workspace.files[node.path]) {
      workspace.selectTab(node.path);
      return;
    }

    try {
      const res = await fetch(`/api/workspace/read?path=${encodeURIComponent(node.path)}`);
      const data = await res.json();
      workspace.openFile(node.path, data.content);
    } catch (err) {
      console.error("Failed to read file:", err);
    }
  };

  return (
    <div>
      <div
        onClick={handleFileClick}
        className={`flex items-center gap-2 px-3 py-1 cursor-pointer hover:bg-slate-800/50 rounded-md transition-colors ${workspace.currentFilePath === node.path
            ? 'bg-blue-500/10 text-blue-400'
            : 'text-slate-400'
          }`}
      >
        {node.type === 'folder' ? (
          <>
            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <Folder size={16} className="text-blue-400/80" />
          </>
        ) : (
          <>
            <span className="w-3.5" />
            <File size={16} className="text-slate-500" />
          </>
        )}
        <span className="text-xs font-medium truncate">{node.name}</span>
      </div>

      {/* Logic đệ quy cho folder */}
      {node.type === 'folder' && isOpen && node.children && (
        <div className="ml-4 border-l border-slate-800/50">
          <FileTree nodes={node.children} />
        </div>
      )}
    </div>
  );
};