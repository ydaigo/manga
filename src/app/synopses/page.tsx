'use client';

import Link from 'next/link';
import ResourceList from '@/components/ResourceList';
import { useI18n } from '@/lib/i18n';

export default function SynopsesPage() {
  const { t } = useI18n();
  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">{t.synopses.description}</p>
      <div className="mb-4">
        <Link
          href="/synopses/generate"
          className="text-sm bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700"
        >
          {t.common.generateAI}
        </Link>
      </div>
      <ResourceList
        apiPath="/api/synopses"
        basePath="/synopses"
        title={t.synopses.title}
        newLabel={t.synopses.new}
      />
    </div>
  );
}
