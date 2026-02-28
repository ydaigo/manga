'use client';

import ResourceList from '@/components/ResourceList';
import { useI18n } from '@/lib/i18n';

export default function CharactersPage() {
  const { t } = useI18n();
  return (
    <ResourceList
      apiPath="/api/characters"
      basePath="/characters"
      title={t.characters.title}
      newLabel={t.characters.new}
      generatePath="/characters/generate"
    />
  );
}
