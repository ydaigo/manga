import { NextRequest, NextResponse } from 'next/server';
import path from 'node:path';
import { NOVELS_DIR } from '@/lib/constants';
import { readFile, deleteFile } from '@/lib/file-storage';

interface RouteParams { params: Promise<{ folder: string; slug: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { folder, slug } = await params;
  try {
    const file = await readFile(path.join(NOVELS_DIR, folder), slug);
    return NextResponse.json(file);
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { folder, slug } = await params;
  try {
    await deleteFile(path.join(NOVELS_DIR, folder), slug);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
