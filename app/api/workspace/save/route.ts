import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { path: filePath, content } = await req.json();

    if (!filePath) {
      return NextResponse.json({ error: "Missing file path" }, { status: 400 });
    }

    const fullPath = path.join(process.cwd(), filePath);

    // Kiểm tra an toàn: Không cho phép ghi đè ra ngoài thư mục project (Tránh Path Traversal)
    if (!fullPath.startsWith(process.cwd())) {
      return NextResponse.json({ error: "Unauthorized path" }, { status: 403 });
    }

    // Ghi file (sử dụng utf-8)
    fs.writeFileSync(fullPath, content, 'utf-8');

    return NextResponse.json({ success: true, message: `Saved ${filePath}` });
  } catch (error) {
    console.error('[Save API Error]:', error);
    return NextResponse.json({ error: "Failed to save file" }, { status: 500 });
  }
}