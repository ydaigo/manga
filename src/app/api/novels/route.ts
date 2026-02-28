import { NextRequest, NextResponse } from 'next/server';
import { NOVELS_DIR } from '@/lib/constants';
import { listFolders, nameToSlug, deleteFolder, renameFolder } from '@/lib/file-storage';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function GET() {
  const folders = await listFolders(NOVELS_DIR);
  return NextResponse.json(folders);
}

// Create a new folder
export async function POST(request: NextRequest) {
  const { name } = await request.json();
  if (!name) return NextResponse.json({ error: 'name is required' }, { status: 400 });
  const safeName = nameToSlug(name);
  await fs.mkdir(path.join(NOVELS_DIR, safeName), { recursive: true });
  return NextResponse.json({ name: safeName }, { status: 201 });
}

// Rename or delete folder via PATCH/DELETE
export async function PATCH(request: NextRequest) {
  const { oldName, newName } = await request.json();
  if (!oldName || !newName) {
    return NextResponse.json({ error: 'oldName and newName are required' }, { status: 400 });
  }
  try {
    await renameFolder(NOVELS_DIR, oldName, newName);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Rename failed' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { name } = await request.json();
  if (!name) return NextResponse.json({ error: 'name is required' }, { status: 400 });
  try {
    await deleteFolder(NOVELS_DIR, name);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
