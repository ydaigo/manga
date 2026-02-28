'use client';

import { useParams } from 'next/navigation';
import EditPageWrapper from '@/components/EditPageWrapper';
import { useI18n } from '@/lib/i18n';

export default function EditDetailedPlotPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.detailedPlots.editTitle}</h2>
      <EditPageWrapper apiPath="/api/detailed-plots" returnPath="/detailed-plots" slug={slug} contentLabel={t.detailedPlots.contentLabel} />
    </div>
  );
}
