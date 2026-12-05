import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  /** A figure set beside the title, such as "2,480 songs". */
  count?: ReactNode;
  /** One plain line under the title, when the page needs it. */
  description?: ReactNode;
  actions?: ReactNode;
}

/**
 * Page title: Bricolage at its narrowest and heaviest, so the word
 * itself is the header's shape. The count sits on the same baseline.
 */
export function PageHeader({ title, count, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="text-[60px] leading-[0.95] font-extrabold tracking-[-0.025em] text-fg [font-stretch:78%]">
            {title}
          </h1>
          {count && <span className="text-[21px] font-medium text-fg-muted tabular-nums">{count}</span>}
        </div>
        {description && <div className="max-w-[60ch] text-base text-fg-muted">{description}</div>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}

/** Page padding and width; content is left-aligned beside the changer. */
export function Page({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-6xl flex-col gap-10 pt-14 pr-10 pb-12">{children}</div>;
}
