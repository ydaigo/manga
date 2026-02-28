'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { FolderInfo, HistoryEntry } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function DashboardPage() {
  const { t } = useI18n();
  const [counts, setCounts] = useState({
    characters: 0,
    settings: 0,
    plots: 0,
    synopses: 0,
    detailedPlots: 0,
    novels: 0,
  });
  const [latestHistory, setLatestHistory] = useState<HistoryEntry | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/characters').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
      fetch('/api/plots').then((r) => r.json()),
      fetch('/api/synopses').then((r) => r.json()),
      fetch('/api/detailed-plots').then((r) => r.json()),
      fetch('/api/novels').then((r) => r.json()),
      fetch('/api/history').then((r) => r.json()),
    ]).then(([chars, sets, plots, syn, dp, novels, history]) => {
      setCounts({
        characters: chars.length,
        settings: sets.length,
        plots: plots.length,
        synopses: syn.length,
        detailedPlots: dp.length,
        novels: (novels as FolderInfo[]).length,
      });
      if (history.length > 0) setLatestHistory(history[0]);
    });
  }, []);

  const cards = [
    { label: t.dashboard.characters, count: counts.characters, href: '/characters' },
    { label: t.dashboard.settings, count: counts.settings, href: '/settings' },
    { label: t.dashboard.plots, count: counts.plots, href: '/plots' },
    { label: t.dashboard.synopses, count: counts.synopses, href: '/synopses' },
    { label: t.dashboard.detailedPlots, count: counts.detailedPlots, href: '/detailed-plots' },
    { label: t.dashboard.novels, count: counts.novels, href: '/novels' },
  ];

  const typeLabel = (type: string) => {
    if (type === 'novel') return t.history.typeNovel;
    if (type === 'synopsis') return t.history.typeSynopsis;
    return t.history.typeDetailedPlot;
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">{t.dashboard.title}</h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="bg-white border border-gray-200 rounded p-4 text-center hover:shadow-md transition-shadow"
          >
            <p className="text-3xl font-bold text-blue-600">{card.count}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="flex gap-4 mb-8">
        <Link
          href="/generate"
          className="bg-green-600 text-white px-6 py-3 rounded font-medium hover:bg-green-700"
        >
          {t.dashboard.generateNew}
        </Link>
      </div>

      {latestHistory && (
        <div className="bg-white border border-gray-200 rounded p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            {t.dashboard.latestHistory}
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
              {typeLabel(latestHistory.type)}
            </span>
            <span className="font-medium">{latestHistory.title.replace(/_/g, ' ')}</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {new Date(latestHistory.timestamp).toLocaleString('ja-JP')}
            {' · '}
            {latestHistory.tokenUsage.totalTokens.toLocaleString()} {t.common.tokens}
            {' · '}
            {latestHistory.characterCount.toLocaleString()} {t.common.chars}
          </p>
        </div>
      )}
    </div>
  );
}
