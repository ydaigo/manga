'use client';

import { useParams } from 'next/navigation';
import ResourceDetail from '@/components/ResourceDetail';

export default function DetailedPlotDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  return <ResourceDetail apiPath="/api/detailed-plots" basePath="/detailed-plots" slug={slug} />;
}
