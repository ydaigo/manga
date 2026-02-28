'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';

interface PlotFormProps {
  apiPath: string;
  returnPath: string;
  slug?: string;
  isEdit?: boolean;
}

const SECTION_SEPARATOR = '\n\n---EPISODE_STRUCTURE---\n\n';
const CHAPTER_SEPARATOR = '\n\n---CHAPTER_SETTINGS---\n\n';

function parseContent(content: string): { main: string; episodeStructure: string; chapterSettings: string } {
  const episodeIndex = content.indexOf(SECTION_SEPARATOR);
  const chapterIndex = content.indexOf(CHAPTER_SEPARATOR);

  if (episodeIndex === -1 && chapterIndex === -1) {
    return { main: content, episodeStructure: '', chapterSettings: '' };
  }

  let main = content;
  let episodeStructure = '';
  let chapterSettings = '';

  if (episodeIndex !== -1) {
    main = content.substring(0, episodeIndex);
    const afterEpisode = content.substring(episodeIndex + SECTION_SEPARATOR.length);
    if (chapterIndex !== -1 && chapterIndex > episodeIndex) {
      episodeStructure = afterEpisode.substring(0, afterEpisode.indexOf(CHAPTER_SEPARATOR));
      chapterSettings = afterEpisode.substring(afterEpisode.indexOf(CHAPTER_SEPARATOR) + CHAPTER_SEPARATOR.length);
    } else {
      episodeStructure = afterEpisode;
    }
  } else if (chapterIndex !== -1) {
    main = content.substring(0, chapterIndex);
    chapterSettings = content.substring(chapterIndex + CHAPTER_SEPARATOR.length);
  }

  return { main, episodeStructure, chapterSettings };
}

function combineContent(main: string, episodeStructure: string, chapterSettings: string): string {
  let result = main;
  if (episodeStructure.trim()) {
    result += SECTION_SEPARATOR + episodeStructure;
  }
  if (chapterSettings.trim()) {
    result += CHAPTER_SEPARATOR + chapterSettings;
  }
  return result;
}

export default function PlotForm({ apiPath, returnPath, slug, isEdit }: PlotFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [mainContent, setMainContent] = useState('');
  const [episodeStructure, setEpisodeStructure] = useState('');
  const [chapterSettings, setChapterSettings] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!isEdit);

  useEffect(() => {
    if (isEdit && slug) {
      fetch(`${apiPath}/${slug}`)
        .then((res) => res.json())
        .then((data) => {
          setName(data.slug?.replace(/_/g, ' ') || '');
          const parsed = parseContent(data.content || '');
          setMainContent(parsed.main);
          setEpisodeStructure(parsed.episodeStructure);
          setChapterSettings(parsed.chapterSettings);
        })
        .finally(() => setLoading(false));
    }
  }, [apiPath, slug, isEdit]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const combinedContent = combineContent(mainContent, episodeStructure, chapterSettings);

    if (isEdit && slug) {
      await fetch(`${apiPath}/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: combinedContent }),
      });
      router.push(`${returnPath}/${slug}`);
    } else {
      const res = await fetch(apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, content: combinedContent }),
      });
      const data = await res.json();
      router.push(`${returnPath}/${data.slug}`);
    }
    router.refresh();
  }

  if (loading) {
    return <p className="text-gray-500">{t.common.loading}</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      {!isEdit && (
        <div>
          <label className="block text-sm font-medium mb-1">{t.plots.nameLabel} *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            required
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">{t.plots.contentLabel}</label>
        <textarea
          value={mainContent}
          onChange={(e) => setMainContent(e.target.value)}
          rows={8}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono"
          placeholder={t.plots.placeholder}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">{t.plots.episodeStructureLabel}</label>
        <textarea
          value={episodeStructure}
          onChange={(e) => setEpisodeStructure(e.target.value)}
          rows={8}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono"
          placeholder={t.plots.episodeStructurePlaceholder}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">{t.plots.chapterSettingsLabel}</label>
        <textarea
          value={chapterSettings}
          onChange={(e) => setChapterSettings(e.target.value)}
          rows={8}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono"
          placeholder={t.plots.chapterSettingsPlaceholder}
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving || (!isEdit && !name)}
          className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? t.common.saving : isEdit ? t.common.update : t.common.create}
        </button>
        <button
          type="button"
          onClick={() => router.push(returnPath)}
          className="border border-gray-300 px-6 py-2 rounded text-sm hover:bg-gray-100"
        >
          {t.common.cancel}
        </button>
      </div>
    </form>
  );
}
