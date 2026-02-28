'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FileListItem } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function NovelFolderPage() {
  const { folder } = useParams<{ folder: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const [items, setItems] = useState<FileListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/novels/${folder}`).then((r) => r.json()).then(setItems).finally(() => setLoading(false));
  }, [folder]);

  async function handleDelete(slug: string) {
    if (!confirm(t.novels.deleteEpisodeConfirm)) return;
    await fetch(`/api/novels/${folder}/${slug}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  }

  if (loading) return <p className="text-gray-500">{t.common.loading}</p>;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{folder.replace(/_/g, ' ')}</h2>
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">{t.common.noItems}</p>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <div key={item.slug} className="bg-white border border-gray-200 rounded p-4 flex items-center justify-between">
              <div>
                <Link href={`/novels/${folder}/${item.slug}`} className="font-medium text-blue-600 hover:underline">
                  {item.slug.replace(/_/g, ' ')}
                </Link>
                <p className="text-xs text-gray-400 mt-1">{new Date(item.updatedAt).toLocaleString('ja-JP')}</p>
              </div>
              <button onClick={() => handleDelete(item.slug)}
                className="text-xs border border-red-300 text-red-600 px-2 py-1 rounded hover:bg-red-50">{t.common.delete}</button>
            </div>
          ))}
        </div>
      )}
      <div className="mt-4">
        <Link href="/novels" className="text-sm text-blue-600 hover:underline">&larr; {t.novels.backToFolders}</Link>
      </div>
    </div>
  );
}
