'use client';

import { useParams } from 'next/navigation';
import PlotForm from '@/components/PlotForm';
import { useI18n } from '@/lib/i18n';

export default function EditPlotPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.plots.editTitle}</h2>
      <PlotForm
        apiPath="/api/plots"
        returnPath="/plots"
        slug={slug}
        isEdit
      />
    </div>
  );
}
