import type { ReactNode } from 'react';

export function Card({ title, children, testId, onClick }: { title: string; children?: ReactNode; testId?: string; onClick?: () => void }) {
  return (
    <article data-testid={testId} className="card" onClick={onClick}>
      <h3 className="card-title">{title}</h3>
      {children}
    </article>
  );
}
