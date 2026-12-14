import type { ReactNode } from 'react';

export interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  testId?: string;
  variant?: 'primary' | 'secondary';
}

export function Button({ children, onClick, disabled, testId, variant = 'primary' }: ButtonProps) {
  return (
    <button
      type="button"
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      className={`btn btn-${variant}`}
    >
      {children}
    </button>
  );
}
// touch: 2026-12-14T21:05:18.927Z
