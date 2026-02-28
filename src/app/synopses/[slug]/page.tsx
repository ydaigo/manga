'use client';

import { useParams } from 'next/navigation';
import ResourceDetail from '@/components/ResourceDetail';

export default function SynopsisDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  return <ResourceDetail apiPath="/api/synopses" basePath="/synopses" slug={slug} />;
}
