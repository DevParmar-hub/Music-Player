'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useSettings } from '@/lib/stores/settings';

/** /library reopens the section you were in last time. */
export default function LibraryIndex() {
  const router = useRouter();
  const hydrated = useSettings((state) => state.hydrated);
  const section = useSettings((state) => state.librarySection);

  useEffect(() => {
    if (hydrated) router.replace(`/library/${section}`);
  }, [hydrated, section, router]);

  return null;
}
