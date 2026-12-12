import type { ReactNode } from 'react';

export function Badge({ children, tone = 'muted', testId }: { children: ReactNode; tone?: 'ok' | 'warn' | 'muted'; testId?: string }) {
  return (
    <span data-testid={testId} className={`badge badge-${tone}`}>
      {children}
    </span>
  );
}
