'use client';

import { useParams } from 'next/navigation';
import EditPageWrapper from '@/components/EditPageWrapper';
import { useI18n } from '@/lib/i18n';

export default function EditSynopsisPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.synopses.editTitle}</h2>
      <EditPageWrapper apiPath="/api/synopses" returnPath="/synopses" slug={slug} contentLabel={t.synopses.contentLabel} />
    </div>
  );
}
