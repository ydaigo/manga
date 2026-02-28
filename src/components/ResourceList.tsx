'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FileListItem } from '@/types';
import { useI18n } from '@/lib/i18n';

interface ResourceListProps {
  apiPath: string;
  basePath: string;
  title: string;
  newLabel?: string;
  generateLabel?: string;
  generatePath?: string;
}

export default function ResourceList({
  apiPath,
  basePath,
  title,
  newLabel,
  generateLabel,
  generatePath,
}: ResourceListProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [items, setItems] = useState<FileListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(apiPath)
      .then((res) => res.json())
      .then(setItems)
      .finally(() => setLoading(false));
  }, [apiPath]);

  async function handleDelete(slug: string) {
    if (!confirm(t.common.deleteConfirm)) return;
    await fetch(`${apiPath}/${slug}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.slug !== slug));
    router.refresh();
  }

  if (loading) {
    return <p className="text-gray-500">{t.common.loading}</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <div className="flex gap-2">
          {generatePath && (
            <Link
              href={generatePath}
              className="bg-green-600 text-white px-3 py-1.5 rounded text-sm hover:bg-green-700"
            >
              {generateLabel ?? t.common.generateAI}
            </Link>
          )}
          <Link
            href={`${basePath}/new`}
            className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700"
          >
            + {newLabel ?? t.common.create}
          </Link>
        </div>
      </div>
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">{t.common.noItems}</p>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <div
              key={item.slug}
              className="bg-white border border-gray-200 rounded p-4 flex items-center justify-between"
            >
              <div>
                <Link
                  href={`${basePath}/${item.slug}`}
                  className="font-medium text-blue-600 hover:underline"
                >
                  {item.slug.replace(/_/g, ' ')}
                </Link>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(item.updatedAt).toLocaleString('ja-JP')}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`${basePath}/${item.slug}/edit`}
                  className="text-xs border border-gray-300 px-2 py-1 rounded hover:bg-gray-100"
                >
                  {t.common.edit}
                </Link>
                <button
                  onClick={() => handleDelete(item.slug)}
                  className="text-xs border border-red-300 text-red-600 px-2 py-1 rounded hover:bg-red-50"
                >
                  {t.common.delete}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
