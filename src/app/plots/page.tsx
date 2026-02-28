'use client';

import ResourceList from '@/components/ResourceList';
import { useI18n } from '@/lib/i18n';

export default function PlotsPage() {
  const { t } = useI18n();
  return (
    <ResourceList
      apiPath="/api/plots"
      basePath="/plots"
      title={t.plots.title}
      newLabel={t.plots.new}
    />
  );
}
