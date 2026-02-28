import { NextRequest, NextResponse } from 'next/server';
import { DETAILED_PLOTS_DIR } from '@/lib/constants';
import { readFile, writeFile, deleteFile } from '@/lib/file-storage';

interface RouteParams { params: Promise<{ slug: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  try {
    const file = await readFile(DETAILED_PLOTS_DIR, slug);
    return NextResponse.json(file);
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  const { content } = await request.json();
  if (!content) return NextResponse.json({ error: 'content is required' }, { status: 400 });
  const file = await writeFile(DETAILED_PLOTS_DIR, slug, content);
  return NextResponse.json(file);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  try {
    await deleteFile(DETAILED_PLOTS_DIR, slug);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
