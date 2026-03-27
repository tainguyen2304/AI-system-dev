import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { TreeNode } from '@/types';

export async function GET() {
  const projectRoot = process.cwd();

  const buildTree = (dir: string, baseDir: string): TreeNode[] => {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    
    return items
      .filter(item => !['node_modules', '.git', '.next'].includes(item.name))
      .map(item => {
        const fullPath = path.join(dir, item.name);
        const relativePath = path.relative(baseDir, fullPath);

        if (item.isDirectory()) {
          return {
            name: item.name,
            path: relativePath,
            type: 'folder', // Đồng bộ với type 'folder' chúng ta đã chọn
            children: buildTree(fullPath, baseDir),
          };
        } else {
          return {
            name: item.name,
            path: relativePath,
            type: 'file',
            extension: path.extname(item.name).slice(1),
          };
        }
      });
  };

  try {
    const structure = buildTree(projectRoot, projectRoot);
    return NextResponse.json({ structure }); // Trả về Mảng thay vì Chuỗi
  } catch (error) {
    return NextResponse.json({ error: "Scan failed" }, { status: 500 });
  }
}