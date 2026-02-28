'use client';

import ResourceForm from '@/components/ResourceForm';
import { useI18n } from '@/lib/i18n';

export default function NewDetailedPlotPage() {
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.detailedPlots.newTitle}</h2>
      <ResourceForm
        apiPath="/api/detailed-plots"
        returnPath="/detailed-plots"
        nameLabel={t.detailedPlots.nameLabel}
        contentLabel={t.detailedPlots.contentLabel}
        contentPlaceholder={t.detailedPlots.placeholder}
      />
    </div>
  );
}
