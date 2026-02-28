'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FileDetail } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function NovelEpisodePage() {
  const { folder, slug } = useParams<{ folder: string; slug: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const [item, setItem] = useState<FileDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/novels/${folder}/${slug}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setItem).catch(() => setItem(null)).finally(() => setLoading(false));
  }, [folder, slug]);

  async function handleDelete() {
    if (!confirm(t.novels.deleteEpisodeConfirm)) return;
    await fetch(`/api/novels/${folder}/${slug}`, { method: 'DELETE' });
    router.push(`/novels/${folder}`);
  }

  if (loading) return <p className="text-gray-500">{t.common.loading}</p>;
  if (!item) return <p className="text-red-500">{t.common.notFound}</p>;

  const charCount = item.content.replace(/\s/g, '').length;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{item.slug.replace(/_/g, ' ')}</h2>
        <button onClick={handleDelete}
          className="text-sm border border-red-300 text-red-600 px-3 py-1.5 rounded hover:bg-red-50">{t.common.delete}</button>
      </div>
      <div className="flex gap-4 text-xs text-gray-400 mb-4">
        <span>{new Date(item.updatedAt).toLocaleString('ja-JP')}</span>
        <span>{charCount.toLocaleString()} {t.common.chars}</span>
      </div>
      <div className="bg-white border border-gray-200 rounded p-6 whitespace-pre-wrap text-sm leading-loose">
        {item.content}
      </div>
      <div className="mt-4">
        <Link href={`/novels/${folder}`} className="text-sm text-blue-600 hover:underline">
          &larr; {t.novels.backToEpisodes}
        </Link>
      </div>
    </div>
  );
}
