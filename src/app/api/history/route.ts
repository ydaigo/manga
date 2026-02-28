import { NextRequest, NextResponse } from 'next/server';
import { listHistory, deleteHistory } from '@/lib/file-storage';

export async function GET() {
  const history = await listHistory();
  return NextResponse.json(history);
}

export async function DELETE(request: NextRequest) {
  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
  try {
    await deleteHistory(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
