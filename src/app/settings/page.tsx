'use client';

import ResourceList from '@/components/ResourceList';
import { useI18n } from '@/lib/i18n';

export default function SettingsPage() {
  const { t } = useI18n();
  return (
    <ResourceList
      apiPath="/api/settings"
      basePath="/settings"
      title={t.settings.title}
      newLabel={t.settings.new}
    />
  );
}
