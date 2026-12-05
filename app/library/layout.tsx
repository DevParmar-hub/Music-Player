'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

import { LIBRARY_SECTIONS, LibraryDial } from '@/components/library/LibraryDial';
import { useSettings, type LibrarySection } from '@/lib/stores/settings';

/** Which section a Library path belongs to; detail pages count too. */
function sectionFor(pathname: string): LibrarySection | null {
  const segment = pathname.split('/')[2] ?? '';
  const aliases: Record<string, LibrarySection> = { album: 'albums', artist: 'artists', playlist: 'playlists' };
  const section = aliases[segment] ?? segment;
  return LIBRARY_SECTIONS.some((candidate) => candidate.id === section) ? (section as LibrarySection) : null;
}

/** Library pages share the dial and remember the section you are in. */
export default function LibraryLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const section = sectionFor(pathname);
  const hydrated = useSettings((state) => state.hydrated);
  const remembered = useSettings((state) => state.librarySection);
  const update = useSettings((state) => state.update);

  // Wait for saved settings first, or the default would overwrite them.
  useEffect(() => {
    if (hydrated && section && section !== remembered) update('librarySection', section);
  }, [hydrated, section, remembered, update]);

  return (
    // At least as tall as the area above the player bar, so the dial
    // rests on the bottom edge even when a page is short.
    <div className="flex min-h-[calc(100dvh-100px)] flex-col">
      <div className="flex-1">{children}</div>
      <LibraryDial active={section} />
    </div>
  );
}
