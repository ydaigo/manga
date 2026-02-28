'use client';

import { useEffect, useState } from 'react';
import ResourceForm from './ResourceForm';
import type { FileDetail } from '@/types';

interface EditPageWrapperProps {
  apiPath: string;
  returnPath: string;
  slug: string;
  contentLabel?: string;
  contentPlaceholder?: string;
}

export default function EditPageWrapper({
  apiPath,
  returnPath,
  slug,
  contentLabel,
  contentPlaceholder,
}: EditPageWrapperProps) {
  const [item, setItem] = useState<FileDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${apiPath}/${slug}`)
      .then((res) => res.json())
      .then(setItem)
      .finally(() => setLoading(false));
  }, [apiPath, slug]);

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (!item) return <p className="text-red-500">Not found.</p>;

  return (
    <ResourceForm
      apiPath={apiPath}
      returnPath={returnPath}
      slug={slug}
      initialName={item.slug.replace(/_/g, ' ')}
      initialContent={item.content}
      contentLabel={contentLabel}
      contentPlaceholder={contentPlaceholder}
    />
  );
}
