'use client';

import Link from 'next/link';
import ResourceList from '@/components/ResourceList';
import { useI18n } from '@/lib/i18n';

export default function DetailedPlotsPage() {
  const { t } = useI18n();
  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">{t.detailedPlots.description}</p>
      <div className="mb-4">
        <Link
          href="/detailed-plots/generate"
          className="text-sm bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700"
        >
          {t.common.generateAI}
        </Link>
      </div>
      <ResourceList
        apiPath="/api/detailed-plots"
        basePath="/detailed-plots"
        title={t.detailedPlots.title}
        newLabel={t.detailedPlots.new}
      />
    </div>
  );
}
