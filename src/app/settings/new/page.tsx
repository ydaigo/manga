'use client';

import ResourceForm from '@/components/ResourceForm';
import { useI18n } from '@/lib/i18n';

export default function NewSettingPage() {
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.settings.newTitle}</h2>
      <ResourceForm
        apiPath="/api/settings"
        returnPath="/settings"
        nameLabel={t.settings.nameLabel}
        contentLabel={t.settings.contentLabel}
        contentPlaceholder={t.settings.placeholder}
      />
    </div>
  );
}
