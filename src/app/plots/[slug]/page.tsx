'use client';

import { useParams } from 'next/navigation';
import ResourceDetail from '@/components/ResourceDetail';

export default function PlotDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <ResourceDetail
      apiPath="/api/plots"
      basePath="/plots"
      slug={slug}
    />
  );
}
