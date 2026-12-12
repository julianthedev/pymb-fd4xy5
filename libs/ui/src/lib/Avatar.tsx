import { initials } from '@org/utils';

export function Avatar({ name, testId }: { name: string; testId?: string }) {
  return (
    <span data-testid={testId} className="avatar" aria-label={name}>
      {initials(name)}
    </span>
  );
}
