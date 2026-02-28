'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { FileListItem, GenerateResponse } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function GenerateCharacterPage() {
  const { t } = useI18n();
  const [plots, setPlots] = useState<FileListItem[]>([]);
  const [detailedPlots, setDetailedPlots] = useState<FileListItem[]>([]);
  const [selectedPlots, setSelectedPlots] = useState<string[]>([]);
  const [selectedDetailedPlots, setSelectedDetailedPlots] = useState<string[]>([]);
  const [briefDescription, setBriefDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/plots').then((r) => r.json()),
      fetch('/api/detailed-plots').then((r) => r.json()),
    ]).then(([p, dp]) => {
      setPlots(p);
      setDetailedPlots(dp);
    });
  }, []);

  function togglePlot(slug: string) {
    setSelectedPlots((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleDetailedPlot(slug: string) {
    setSelectedDetailedPlots((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleGenerate() {
    if (!briefDescription.trim()) {
      setError(t.characters.briefDescription);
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
          type: 'character',
          plotSlugs: selectedPlots.length > 0 ? selectedPlots : undefined,
          detailedPlotSlugs: selectedDetailedPlots.length > 0 ? selectedDetailedPlots : undefined,
          briefDescription,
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
      <h2 className="text-xl font-bold mb-2">{t.characters.generateTitle}</h2>
      <p className="text-sm text-gray-500 mb-4">{t.characters.generateDesc}</p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t.characters.briefDescription} *</label>
          <textarea
            value={briefDescription}
            onChange={(e) => setBriefDescription(e.target.value)}
            rows={4}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            placeholder={t.characters.briefDescriptionPlaceholder}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{t.characters.selectPlots}</label>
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
          <label className="block text-sm font-medium mb-1">{t.characters.selectDetailedPlots}</label>
          {detailedPlots.length === 0 ? (
            <p className="text-sm text-gray-500">{t.common.noItems}</p>
          ) : (
            <div className="space-y-1 max-h-40 overflow-auto">
              {detailedPlots.map((dp) => (
                <label key={dp.slug} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedDetailedPlots.includes(dp.slug)}
                    onChange={() => toggleDetailedPlot(dp.slug)}
                  />
                  {dp.slug.replace(/_/g, ' ')}
                </label>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating || !briefDescription.trim()}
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
              href={`/characters/${result.result.slug}`}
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
