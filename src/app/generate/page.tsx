'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { FileListItem, FolderInfo, GenerateResponse } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function GeneratePage() {
  const { t } = useI18n();
  const [plots, setPlots] = useState<FileListItem[]>([]);
  const [detailedPlots, setDetailedPlots] = useState<FileListItem[]>([]);
  const [characters, setCharacters] = useState<FileListItem[]>([]);
  const [settings, setSettings] = useState<FileListItem[]>([]);
  const [folders, setFolders] = useState<FolderInfo[]>([]);

  const [selectedPlots, setSelectedPlots] = useState<string[]>([]);
  const [selectedDetailedPlot, setSelectedDetailedPlot] = useState('');
  const [selectedChars, setSelectedChars] = useState<string[]>([]);
  const [selectedSettings, setSelectedSettings] = useState<string[]>([]);
  const [episodeTitle, setEpisodeTitle] = useState('');
  const [targetChars, setTargetChars] = useState(2500);
  const [folder, setFolder] = useState('');
  const [newFolder, setNewFolder] = useState('');

  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/plots').then((r) => r.json()),
      fetch('/api/detailed-plots').then((r) => r.json()),
      fetch('/api/characters').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
      fetch('/api/novels').then((r) => r.json()),
    ]).then(([p, dp, c, s, f]) => {
      setPlots(p);
      setDetailedPlots(dp);
      setCharacters(c);
      setSettings(s);
      setFolders(f);
      setSelectedPlots(p.map((i: FileListItem) => i.slug));
      setSelectedChars(c.map((i: FileListItem) => i.slug));
      setSelectedSettings(s.map((i: FileListItem) => i.slug));
    });
  }, []);

  function toggleSlug(slug: string, list: string[], setter: (v: string[]) => void) {
    setter(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
  }

  async function handleGenerate() {
    const targetFolder = newFolder.trim() || folder;
    if (!targetFolder) { setError(t.generate.selectFolder); return; }
    if (!selectedDetailedPlot) { setError(t.generate.selectDetailedPlot); return; }
    setGenerating(true); setError(''); setResult(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plotSlugs: selectedPlots.length > 0 ? selectedPlots : undefined,
          detailedPlotSlug: selectedDetailedPlot,
          characterSlugs: selectedChars.length > 0 ? selectedChars : undefined,
          settingSlugs: selectedSettings.length > 0 ? selectedSettings : undefined,
          episodeTitle: episodeTitle || undefined,
          targetChars,
          folder: targetFolder,
        }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Generation failed'); }
      const data: GenerateResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally { setGenerating(false); }
  }

  const effectiveFolder = newFolder.trim() || folder;

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold mb-4">{t.generate.title}</h2>
      <div className="space-y-5">

        {/* Folder */}
        <div>
          <label className="block text-sm font-medium mb-1">{t.generate.selectFolder}</label>
          <select value={folder} onChange={(e) => setFolder(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm mb-2">
            <option value="">{t.generate.selectFolderDefault}</option>
            {folders.map((f) => (
              <option key={f.name} value={f.name}>{f.name.replace(/_/g, ' ')}</option>
            ))}
          </select>
          <input type="text" value={newFolder} onChange={(e) => setNewFolder(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            placeholder={t.generate.newFolderPlaceholder} />
        </div>

        {/* Detailed Plot (required) */}
        <div>
          <label className="block text-sm font-medium mb-1">{t.generate.selectDetailedPlot}</label>
          {detailedPlots.length === 0 ? (
            <p className="text-sm text-gray-500">
              {t.generate.noDetailedPlots}{' '}
              <Link href="/detailed-plots/new" className="text-blue-600 hover:underline">{t.common.createLink}</Link>
            </p>
          ) : (
            <select value={selectedDetailedPlot} onChange={(e) => setSelectedDetailedPlot(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm">
              <option value="">{t.generate.selectDetailedPlotDefault}</option>
              {detailedPlots.map((dp) => (
                <option key={dp.slug} value={dp.slug}>{dp.slug.replace(/_/g, ' ')}</option>
              ))}
            </select>
          )}
        </div>

        {/* Global Plots */}
        <div>
          <label className="block text-sm font-medium mb-1">{t.generate.selectPlots}</label>
          {plots.length === 0 ? (
            <p className="text-sm text-gray-500">{t.common.noItems}</p>
          ) : (
            <div className="space-y-1">
              {plots.map((p) => (
                <label key={p.slug} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selectedPlots.includes(p.slug)}
                    onChange={() => toggleSlug(p.slug, selectedPlots, setSelectedPlots)} />
                  {p.slug.replace(/_/g, ' ')}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Characters */}
        <div>
          <label className="block text-sm font-medium mb-1">{t.generate.charactersLabel}</label>
          {characters.length === 0 ? (
            <p className="text-sm text-gray-500">
              {t.generate.noCharacters}{' '}
              <Link href="/characters/new" className="text-blue-600 hover:underline">{t.common.createLink}</Link>
            </p>
          ) : (
            <div className="space-y-1">
              {characters.map((c) => (
                <label key={c.slug} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selectedChars.includes(c.slug)}
                    onChange={() => toggleSlug(c.slug, selectedChars, setSelectedChars)} />
                  {c.slug.replace(/_/g, ' ')}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Settings */}
        <div>
          <label className="block text-sm font-medium mb-1">{t.generate.settingsLabel}</label>
          {settings.length === 0 ? (
            <p className="text-sm text-gray-500">
              {t.generate.noSettings}{' '}
              <Link href="/settings/new" className="text-blue-600 hover:underline">{t.common.createLink}</Link>
            </p>
          ) : (
            <div className="space-y-1">
              {settings.map((s) => (
                <label key={s.slug} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selectedSettings.includes(s.slug)}
                    onChange={() => toggleSlug(s.slug, selectedSettings, setSelectedSettings)} />
                  {s.slug.replace(/_/g, ' ')}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Target char count */}
        <div>
          <label className="block text-sm font-medium mb-1">{t.generate.targetCharsLabel}</label>
          <input type="number" value={targetChars} onChange={(e) => setTargetChars(Number(e.target.value))}
            min={500} max={10000} step={500}
            className="w-32 border border-gray-300 rounded px-3 py-2 text-sm" />
          <span className="text-xs text-gray-400 ml-2">{t.common.chars}</span>
        </div>

        {/* Episode title */}
        <div>
          <label className="block text-sm font-medium mb-1">{t.generate.episodeTitleLabel}</label>
          <input type="text" value={episodeTitle} onChange={(e) => setEpisodeTitle(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            placeholder={t.generate.episodeTitlePlaceholder} />
        </div>

        {/* Generate */}
        <button onClick={handleGenerate}
          disabled={generating || !effectiveFolder || !selectedDetailedPlot}
          className="bg-green-600 text-white px-6 py-2.5 rounded text-sm font-medium hover:bg-green-700 disabled:opacity-50">
          {generating ? t.generate.generating : t.generate.generateButton}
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
            <Link href={`/novels/${effectiveFolder}`}
              className="text-sm text-blue-600 hover:underline">{t.generate.readFull} &rarr;</Link>
            <div className="mt-3 bg-white border border-gray-200 rounded p-3 text-sm whitespace-pre-wrap max-h-64 overflow-auto">
              {result.result.content.slice(0, 500)}{result.result.content.length > 500 && '...'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
