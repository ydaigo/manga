'use client';

import { useParams } from 'next/navigation';
import ResourceDetail from '@/components/ResourceDetail';

export default function CharacterDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <ResourceDetail
      apiPath="/api/characters"
      basePath="/characters"
      slug={slug}
    />
  );
}
