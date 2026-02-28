'use client';

import ResourceForm from '@/components/ResourceForm';
import { useI18n } from '@/lib/i18n';

export default function NewSynopsisPage() {
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.synopses.newTitle}</h2>
      <ResourceForm
        apiPath="/api/synopses"
        returnPath="/synopses"
        nameLabel={t.synopses.nameLabel}
        contentLabel={t.synopses.contentLabel}
        contentPlaceholder={t.synopses.placeholder}
      />
    </div>
  );
}
