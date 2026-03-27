import fs from 'fs';
import { NextResponse } from 'next/server';

export async function GET() {
  const projectRoot = process.cwd(); 
  
  const getFileTree = (dir: string, depth = 0): string => {
    if (depth > 2) return '';
    let result = '';
    const files = fs.readdirSync(dir);
    for (const file of files) {
      if (file === 'node_modules' || file === '.git') continue;
      result += `${'  '.repeat(depth)}- ${file}\n`;
    }
    return result;
  };

  const structure = getFileTree(projectRoot);
  return NextResponse.json({ structure });
}