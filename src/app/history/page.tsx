'use client';

import { useEffect, useState } from 'react';
import type { HistoryEntry } from '@/types';
import { useI18n } from '@/lib/i18n';

export default function HistoryPage() {
  const { t } = useI18n();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/history').then((r) => r.json()).then(setEntries).finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm(t.common.deleteConfirm)) return;
    await fetch('/api/history', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  function typeLabel(type: string) {
    if (type === 'novel') return t.history.typeNovel;
    if (type === 'synopsis') return t.history.typeSynopsis;
    if (type === 'detailed-plot') return t.history.typeDetailedPlot;
    return type;
  }

  if (loading) return <p className="text-gray-500">{t.common.loading}</p>;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.history.title}</h2>
      {entries.length === 0 ? (
        <p className="text-gray-500 text-sm">{t.history.noHistory}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
                <th className="py-2 px-2">{t.common.updated}</th>
                <th className="py-2 px-2">{t.history.type}</th>
                <th className="py-2 px-2">Title</th>
                <th className="py-2 px-2">{t.history.folder}</th>
                <th className="py-2 px-2">{t.common.chars}</th>
                <th className="py-2 px-2">{t.history.prompt}</th>
                <th className="py-2 px-2">{t.history.completion}</th>
                <th className="py-2 px-2">{t.history.total}</th>
                <th className="py-2 px-2"></th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-2 px-2 text-xs text-gray-400 whitespace-nowrap">
                    {new Date(e.timestamp).toLocaleString('ja-JP')}
                  </td>
                  <td className="py-2 px-2">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      e.type === 'novel' ? 'bg-blue-100 text-blue-700' :
                      e.type === 'synopsis' ? 'bg-green-100 text-green-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {typeLabel(e.type)}
                    </span>
                  </td>
                  <td className="py-2 px-2">{e.title}</td>
                  <td className="py-2 px-2 text-xs text-gray-500">{e.folder || '-'}</td>
                  <td className="py-2 px-2 text-right">{e.characterCount.toLocaleString()}</td>
                  <td className="py-2 px-2 text-right text-xs">{e.tokenUsage.promptTokens.toLocaleString()}</td>
                  <td className="py-2 px-2 text-right text-xs">{e.tokenUsage.completionTokens.toLocaleString()}</td>
                  <td className="py-2 px-2 text-right font-medium">{e.tokenUsage.totalTokens.toLocaleString()}</td>
                  <td className="py-2 px-2">
                    <button onClick={() => handleDelete(e.id)}
                      className="text-xs text-red-500 hover:underline">{t.common.delete}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
