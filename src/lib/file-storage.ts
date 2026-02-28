import fs from 'node:fs/promises';
import path from 'node:path';
import { FILE_EXTENSION, HISTORY_DIR } from './constants';
import type { HistoryEntry, FolderInfo } from '@/types';

export interface FileEntry {
  slug: string;
  filename: string;
  content: string;
  updatedAt: string;
}

export interface FileListEntry {
  slug: string;
  filename: string;
  updatedAt: string;
}

async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

export function nameToSlug(name: string): string {
  return name
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
    .replace(/\s+/g, '_');
}

export function slugToFilename(slug: string): string {
  return `${slug}${FILE_EXTENSION}`;
}

export function filenameToSlug(filename: string): string {
  return path.basename(filename, FILE_EXTENSION);
}

export async function listFiles(dirPath: string): Promise<FileListEntry[]> {
  await ensureDir(dirPath);
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const results: FileListEntry[] = [];

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith(FILE_EXTENSION)) {
      const filePath = path.join(dirPath, entry.name);
      const stat = await fs.stat(filePath);
      results.push({
        slug: filenameToSlug(entry.name),
        filename: entry.name,
        updatedAt: stat.mtime.toISOString(),
      });
    }
  }

  return results.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function readFile(dirPath: string, slug: string): Promise<FileEntry> {
  const filename = slugToFilename(slug);
  const filePath = path.join(dirPath, filename);
  const [content, stat] = await Promise.all([
    fs.readFile(filePath, 'utf-8'),
    fs.stat(filePath),
  ]);
  return { slug, filename, content, updatedAt: stat.mtime.toISOString() };
}

export async function writeFile(
  dirPath: string,
  slug: string,
  content: string
): Promise<FileEntry> {
  await ensureDir(dirPath);
  const filename = slugToFilename(slug);
  const filePath = path.join(dirPath, filename);
  await fs.writeFile(filePath, content, 'utf-8');
  const stat = await fs.stat(filePath);
  return { slug, filename, content, updatedAt: stat.mtime.toISOString() };
}

export async function deleteFile(dirPath: string, slug: string): Promise<void> {
  const filename = slugToFilename(slug);
  const filePath = path.join(dirPath, filename);
  await fs.unlink(filePath);
}

export async function readAllFiles(dirPath: string): Promise<FileEntry[]> {
  const list = await listFiles(dirPath);
  return Promise.all(list.map((entry) => readFile(dirPath, entry.slug)));
}

// --- Folder management for novels ---

export async function listFolders(parentDir: string): Promise<FolderInfo[]> {
  await ensureDir(parentDir);
  const entries = await fs.readdir(parentDir, { withFileTypes: true });
  const results: FolderInfo[] = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      const folderPath = path.join(parentDir, entry.name);
      const files = await listFiles(folderPath);
      const stat = await fs.stat(folderPath);
      results.push({
        name: entry.name,
        fileCount: files.length,
        updatedAt: files.length > 0 ? files[0].updatedAt : stat.mtime.toISOString(),
      });
    }
  }

  return results.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function renameFolder(
  parentDir: string,
  oldName: string,
  newName: string
): Promise<void> {
  const safeName = nameToSlug(newName);
  await fs.rename(
    path.join(parentDir, oldName),
    path.join(parentDir, safeName)
  );
}

export async function deleteFolder(parentDir: string, folderName: string): Promise<void> {
  await fs.rm(path.join(parentDir, folderName), { recursive: true, force: true });
}

// --- History management ---

export async function saveHistory(entry: HistoryEntry): Promise<void> {
  await ensureDir(HISTORY_DIR);
  const filename = `${entry.id}.json`;
  const filePath = path.join(HISTORY_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(entry, null, 2), 'utf-8');
}

export async function listHistory(): Promise<HistoryEntry[]> {
  await ensureDir(HISTORY_DIR);
  const entries = await fs.readdir(HISTORY_DIR, { withFileTypes: true });
  const results: HistoryEntry[] = [];

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.json')) {
      const filePath = path.join(HISTORY_DIR, entry.name);
      const content = await fs.readFile(filePath, 'utf-8');
      results.push(JSON.parse(content));
    }
  }

  return results.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export async function deleteHistory(id: string): Promise<void> {
  const filePath = path.join(HISTORY_DIR, `${id}.json`);
  await fs.unlink(filePath);
}
