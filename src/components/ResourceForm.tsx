'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';

interface ResourceFormProps {
  apiPath: string;
  returnPath: string;
  initialName?: string;
  initialContent?: string;
  slug?: string;
  nameLabel?: string;
  contentLabel?: string;
  contentPlaceholder?: string;
}

export default function ResourceForm({
  apiPath,
  returnPath,
  initialName = '',
  initialContent = '',
  slug,
  nameLabel,
  contentLabel,
  contentPlaceholder = '',
}: ResourceFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [name, setName] = useState(initialName);
  const [content, setContent] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isEdit = !!slug;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const url = isEdit ? `${apiPath}/${slug}` : apiPath;
      const method = isEdit ? 'PUT' : 'POST';
      const body = isEdit ? { content } : { name, content };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save');
      }

      router.push(returnPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
      {!isEdit && (
        <div>
          <label className="block text-sm font-medium mb-1">{nameLabel}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            placeholder={nameLabel}
          />
        </div>
      )}
      <div>
        <label className="block text-sm font-medium mb-1">{contentLabel}</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows={16}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono"
          placeholder={contentPlaceholder}
        />
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? t.common.saving : isEdit ? t.common.update : t.common.create}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-gray-300 px-4 py-2 rounded text-sm hover:bg-gray-100"
        >
          {t.common.cancel}
        </button>
      </div>
    </form>
  );
}
