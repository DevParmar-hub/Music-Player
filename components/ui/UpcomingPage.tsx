'use client';

import type { ReactNode } from 'react';

import { EmptyState } from './EmptyState';
import { Page, PageHeader } from './PageHeader';

/** Placeholder for views whose stage has not been built yet. */
export function UpcomingPage({
  title,
  icon,
  heading,
  children,
}: {
  title: string;
  icon: ReactNode;
  heading: string;
  children: ReactNode;
}) {
  return (
    <Page>
      <PageHeader title={title} />
      <EmptyState icon={icon} title={heading}>
        {children}
      </EmptyState>
    </Page>
  );
}
