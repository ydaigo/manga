'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FileDetail } from '@/types';
import { useI18n } from '@/lib/i18n';

interface ResourceDetailProps {
  apiPath: string;
  basePath: string;
  slug: string;
}

export default function ResourceDetail({
  apiPath,
  basePath,
  slug,
}: ResourceDetailProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [item, setItem] = useState<FileDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${apiPath}/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(setItem)
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [apiPath, slug]);

  async function handleDelete() {
    if (!confirm(t.common.deleteConfirm)) return;
    await fetch(`${apiPath}/${slug}`, { method: 'DELETE' });
    router.push(basePath);
    router.refresh();
  }

  if (loading) return <p className="text-gray-500">{t.common.loading}</p>;
  if (!item) return <p className="text-red-500">{t.common.notFound}</p>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{item.slug.replace(/_/g, ' ')}</h2>
        <div className="flex gap-2">
          <Link
            href={`${basePath}/${slug}/edit`}
            className="text-sm border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-100"
          >
            {t.common.edit}
          </Link>
          <button
            onClick={handleDelete}
            className="text-sm border border-red-300 text-red-600 px-3 py-1.5 rounded hover:bg-red-50"
          >
            {t.common.delete}
          </button>
        </div>
      </div>
      <p className="text-xs text-gray-400 mb-3">
        {t.common.updated}: {new Date(item.updatedAt).toLocaleString('ja-JP')}
      </p>
      <div className="bg-white border border-gray-200 rounded p-4 whitespace-pre-wrap text-sm font-mono leading-relaxed">
        {item.content}
      </div>
      <div className="mt-4">
        <Link
          href={basePath}
          className="text-sm text-blue-600 hover:underline"
        >
          &larr; {t.common.backToList}
        </Link>
      </div>
    </div>
  );
}
