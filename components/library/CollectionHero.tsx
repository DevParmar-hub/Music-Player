import type { ReactNode } from 'react';

import { Artwork } from '@/components/player/Artwork';
import { cn } from '@/lib/cn';

interface CollectionHeroProps {
  title: string;
  artworkHash: string | null;
  round?: boolean;
  subtitle?: ReactNode;
  /** A short sentence of facts, e.g. "1997, 12 songs, 48 min". */
  meta?: ReactNode;
  actions?: ReactNode;
}

/** Header for an album or artist: the cover, then the name in big type. */
export function CollectionHero({ title, artworkHash, round, subtitle, meta, actions }: CollectionHeroProps) {
  return (
    <header className="flex flex-wrap items-end gap-8">
      <Artwork
        hash={artworkHash}
        size="full"
        className={cn('size-56 shrink-0 shadow-float', round ? 'rounded-full' : 'rounded-xl')}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2 pb-1">
        <h1 className="text-[56px] leading-[0.95] font-extrabold tracking-[-0.025em] text-fg [font-stretch:78%]">
          {title}
        </h1>
        {subtitle && <div className="text-lg font-semibold text-fg">{subtitle}</div>}
        {meta && <p className="text-sm text-fg-muted">{meta}</p>}
        {actions && <div className="mt-4 flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
