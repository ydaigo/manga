import { NextRequest, NextResponse } from 'next/server';
import { SETTINGS_DIR } from '@/lib/constants';
import { listFiles, writeFile, nameToSlug } from '@/lib/file-storage';

export async function GET() {
  const files = await listFiles(SETTINGS_DIR);
  return NextResponse.json(files);
}

export async function POST(request: NextRequest) {
  const { name, content } = await request.json();
  if (!name || !content) {
    return NextResponse.json({ error: 'name and content are required' }, { status: 400 });
  }
  const slug = nameToSlug(name);
  const file = await writeFile(SETTINGS_DIR, slug, content);
  return NextResponse.json(file, { status: 201 });
}
