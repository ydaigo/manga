'use client';

import { useParams } from 'next/navigation';
import ResourceDetail from '@/components/ResourceDetail';

export default function SettingDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <ResourceDetail
      apiPath="/api/settings"
      basePath="/settings"
      slug={slug}
    />
  );
}
