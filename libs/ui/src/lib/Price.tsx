import { formatPrice } from '@org/utils';

export function Price({ cents, testId }: { cents: number; testId?: string }) {
  return (
    <span data-testid={testId} className="price">
      {formatPrice(cents)}
    </span>
  );
}
