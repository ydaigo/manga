'use client';

import PlotForm from '@/components/PlotForm';
import { useI18n } from '@/lib/i18n';

export default function NewPlotPage() {
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.plots.newTitle}</h2>
      <PlotForm
        apiPath="/api/plots"
        returnPath="/plots"
      />
    </div>
  );
}
