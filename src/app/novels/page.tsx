'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FolderInfo } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function NovelsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [folders, setFolders] = useState<FolderInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetch('/api/novels').then((r) => r.json()).then(setFolders).finally(() => setLoading(false));
  }, []);

  async function handleDelete(name: string) {
    if (!confirm(t.novels.deleteFolderConfirm)) return;
    await fetch('/api/novels', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setFolders((prev) => prev.filter((f) => f.name !== name));
  }

  async function handleRename(oldName: string) {
    if (!newName.trim()) return;
    await fetch('/api/novels', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oldName, newName: newName.trim() }),
    });
    setRenaming(null);
    setNewName('');
    const res = await fetch('/api/novels');
    setFolders(await res.json());
  }

  if (loading) return <p className="text-gray-500">{t.common.loading}</p>;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.novels.title}</h2>
      {folders.length === 0 ? (
        <p className="text-gray-500 text-sm">{t.novels.noFolders}</p>
      ) : (
        <div className="grid gap-3">
          {folders.map((f) => (
            <div key={f.name} className="bg-white border border-gray-200 rounded p-4">
              <div className="flex items-center justify-between">
                <div>
                  {renaming === f.name ? (
                    <div className="flex gap-2 items-center">
                      <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm" />
                      <button onClick={() => handleRename(f.name)}
                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded">{t.common.save}</button>
                      <button onClick={() => { setRenaming(null); setNewName(''); }}
                        className="text-xs text-gray-500">{t.common.cancel}</button>
                    </div>
                  ) : (
                    <Link href={`/novels/${f.name}`} className="font-medium text-blue-600 hover:underline">
                      {f.name.replace(/_/g, ' ')}
                    </Link>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {f.fileCount} {t.novels.fileCount} | {new Date(f.updatedAt).toLocaleString('ja-JP')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setRenaming(f.name); setNewName(f.name); }}
                    className="text-xs border border-gray-300 px-2 py-1 rounded hover:bg-gray-100">{t.novels.renameFolder}</button>
                  <button onClick={() => handleDelete(f.name)}
                    className="text-xs border border-red-300 text-red-600 px-2 py-1 rounded hover:bg-red-50">{t.novels.deleteFolder}</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
