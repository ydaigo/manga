'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { FileListItem, GenerateResponse } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function GenerateDetailedPlotPage() {
  const { t } = useI18n();
  const [plots, setPlots] = useState<FileListItem[]>([]);
  const [characters, setCharacters] = useState<FileListItem[]>([]);
  const [selectedPlots, setSelectedPlots] = useState<string[]>([]);
  const [selectedCharacters, setSelectedCharacters] = useState<string[]>([]);
  const [titleMode, setTitleMode] = useState<'manual' | 'auto'>('manual');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/plots').then((r) => r.json()),
      fetch('/api/characters').then((r) => r.json()),
    ]).then(([p, c]) => {
      setPlots(p);
      setCharacters(c);
      setSelectedPlots(p.map((i: FileListItem) => i.slug));
      setSelectedCharacters(c.map((i: FileListItem) => i.slug));
    });
  }, []);

  function togglePlot(slug: string) {
    setSelectedPlots((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleCharacter(slug: string) {
    setSelectedCharacters((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleGenerate() {
    if (titleMode === 'manual' && !title) {
      setError(t.detailedPlots.titleLabel);
      return;
    }
    setGenerating(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'detailed-plot',
          plotSlugs: selectedPlots.length > 0 ? selectedPlots : undefined,
          characterSlugs: selectedCharacters.length > 0 ? selectedCharacters : undefined,
          title: titleMode === 'manual' ? title : undefined,
          autoTitle: titleMode === 'auto',
          instructions: instructions || undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error);
      }
      setResult(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold mb-2">{t.detailedPlots.generateTitle}</h2>
      <p className="text-sm text-gray-500 mb-4">{t.detailedPlots.generateDesc}</p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t.detailedPlots.titleModeLabel}</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="titleMode"
                checked={titleMode === 'manual'}
                onChange={() => setTitleMode('manual')}
              />
              {t.detailedPlots.titleModeManual}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="titleMode"
                checked={titleMode === 'auto'}
                onChange={() => setTitleMode('auto')}
              />
              {t.detailedPlots.titleModeAuto}
            </label>
          </div>
        </div>

        {titleMode === 'manual' && (
          <div>
            <label className="block text-sm font-medium mb-1">{t.detailedPlots.titleLabel} *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">{t.detailedPlots.selectPlots}</label>
          {plots.length === 0 ? (
            <p className="text-sm text-gray-500">{t.common.noItems}</p>
          ) : (
            <div className="space-y-1">
              {plots.map((p) => (
                <label key={p.slug} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedPlots.includes(p.slug)}
                    onChange={() => togglePlot(p.slug)}
                  />
                  {p.slug.replace(/_/g, ' ')}
                </label>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{t.detailedPlots.selectCharacters}</label>
          {characters.length === 0 ? (
            <p className="text-sm text-gray-500">{t.common.noItems}</p>
          ) : (
            <div className="space-y-1 max-h-40 overflow-auto">
              {characters.map((c) => (
                <label key={c.slug} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedCharacters.includes(c.slug)}
                    onChange={() => toggleCharacter(c.slug)}
                  />
                  {c.slug.replace(/_/g, ' ')}
                </label>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{t.detailedPlots.instructions}</label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={3}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            placeholder={t.detailedPlots.instructionsPlaceholder}
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating || (titleMode === 'manual' && !title)}
          className="bg-green-600 text-white px-6 py-2 rounded text-sm font-medium hover:bg-green-700 disabled:opacity-50"
        >
          {generating ? t.generate.generating : t.common.generateAI}
        </button>

        {generating && <p className="text-sm text-gray-500">{t.generate.generatingMessage}</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}

        {result && (
          <div className="border border-green-200 bg-green-50 rounded p-4">
            <h3 className="font-medium text-green-800 mb-2">{t.generate.success}</h3>
            <p className="text-sm text-green-700 mb-1">
              {t.generate.charCount}: {result.characterCount.toLocaleString()} {t.common.chars}
            </p>
            <p className="text-sm text-green-700 mb-2">
              {t.generate.tokenUsage}: {result.tokenUsage.totalTokens.toLocaleString()} {t.common.tokens}
            </p>
            <Link
              href={`/detailed-plots/${result.result.slug}`}
              className="text-sm text-blue-600 hover:underline"
            >
              {t.generate.readFull} &rarr;
            </Link>
            <div className="mt-3 bg-white border border-gray-200 rounded p-3 text-sm whitespace-pre-wrap max-h-48 overflow-auto">
              {result.result.content.slice(0, 500)}
              {result.result.content.length > 500 && '...'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
