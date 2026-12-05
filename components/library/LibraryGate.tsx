'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { AppWindow, CircleAlert, FolderPlus, LoaderCircle } from 'lucide-react';

import { Button, buttonClass } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLibrary } from '@/lib/stores/library';

/** Shows loading, error and "no music yet" states; children when ready. */
export function LibraryGate({ children }: { children: ReactNode }) {
  const status = useLibrary((state) => state.status);
  const error = useLibrary((state) => state.error);
  const empty = useLibrary((state) => state.tracks.length === 0);
  const load = useLibrary((state) => state.load);

  if (status === 'idle' || status === 'loading') {
    return (
      <div role="status" className="flex items-center gap-3 py-24 text-sm text-fg-muted">
        <LoaderCircle className="size-4 animate-spin text-accent-text" /> Loading your library…
      </div>
    );
  }

  if (status === 'error') {
    // The browser preview of the dev server has no backend to read files.
    if (!isTauri()) {
      return (
        <EmptyState icon={<AppWindow className="size-6" />} title="Open this in the app window">
          This is the browser preview, which can&apos;t read your music. Run{' '}
          <code className="rounded bg-surface-3 px-1.5 py-0.5 text-[13px] text-fg">npx tauri dev</code> and
          use the window that opens.
        </EmptyState>
      );
    }

    return (
      <EmptyState
        icon={<CircleAlert className="size-6" />}
        title="Your library didn't load"
        action={<Button onClick={load}>Try again</Button>}
      >
        The music database couldn&apos;t be read. Try again; if it keeps happening, restart the app.
        {error && (
          <details className="mt-3 text-left text-xs">
            <summary className="cursor-pointer">Technical details</summary>
            <p className="mt-1 break-all text-fg-subtle">{error}</p>
          </details>
        )}
      </EmptyState>
    );
  }

  if (empty) {
    return (
      <EmptyState
        icon={<FolderPlus className="size-6" />}
        title="No music yet"
        action={
          <Link href="/" className={buttonClass('primary')}>
            Add your music
          </Link>
        }
      >
        Choose the folder your music lives in and it will appear here.
      </EmptyState>
    );
  }

  return children;
}
