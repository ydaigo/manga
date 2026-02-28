'use client';

import ResourceForm from '@/components/ResourceForm';
import { useI18n } from '@/lib/i18n';

export default function NewCharacterPage() {
  const { t } = useI18n();
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{t.characters.newTitle}</h2>
      <ResourceForm
        apiPath="/api/characters"
        returnPath="/characters"
        nameLabel={t.characters.nameLabel}
        contentLabel={t.characters.contentLabel}
        contentPlaceholder={t.characters.placeholder}
      />
    </div>
  );
}
