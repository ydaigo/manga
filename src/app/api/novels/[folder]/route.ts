import { NextRequest, NextResponse } from 'next/server';
import path from 'node:path';
import { NOVELS_DIR } from '@/lib/constants';
import { listFiles } from '@/lib/file-storage';

interface RouteParams { params: Promise<{ folder: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { folder } = await params;
  const folderPath = path.join(NOVELS_DIR, folder);
  const files = await listFiles(folderPath);
  return NextResponse.json(files);
}
