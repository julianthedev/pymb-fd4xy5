// Makes one synthetic code change and prints its kind (used as the commit message).
// Kinds are weighted to look like real traffic. "regression:*" kinds introduce a REAL bug
// that specific specs must catch: ground truth for scoring test selection.
import { readFileSync, writeFileSync } from 'node:fs';

const KINDS = [
  ['app:shop', 10], ['app:checkout', 10], ['app:admin', 10], ['app:account', 10],
  ['lib:ui', 15], ['lib:utils', 8],
  ['lib:data-access/products', 7], ['lib:data-access/cart', 7], ['lib:data-access/users', 6], ['lib:data-access/orders', 5],
  ['docs', 7],
  ['regression:tax-rate', 2], ['regression:search-case', 2], ['regression:initials', 1],
  ['regression:email-search', 1], ['regression:role-count', 1], ['regression:discount', 1], ['regression:order-total', 1],
];

const FILES = {
  'app:shop': 'apps/shop/src/app/app.tsx',
  'app:checkout': 'apps/checkout/src/app/app.tsx',
  'app:admin': 'apps/admin/src/app/app.tsx',
  'app:account': 'apps/account/src/app/app.tsx',
  'lib:ui': 'libs/ui/src/lib/Button.tsx',
  'lib:utils': 'libs/utils/src/lib/math.ts',
  'lib:data-access/products': 'libs/data-access/src/lib/products.ts',
  'lib:data-access/cart': 'libs/data-access/src/lib/cart.ts',
  'lib:data-access/users': 'libs/data-access/src/lib/users.ts',
  'lib:data-access/orders': 'libs/data-access/src/lib/orders.ts',
  docs: 'README.md',
};

const REGRESSIONS = {
  'regression:tax-rate': ['libs/data-access/src/lib/cart.ts', 'export const TAX_RATE_PCT = 8;', 'export const TAX_RATE_PCT = 9;'],
  'regression:search-case': ['libs/data-access/src/lib/products.ts', 'p.name.toLowerCase().includes(q)', 'p.name.includes(q)'],
  'regression:initials': ['libs/utils/src/lib/format.ts', '.slice(0, 2)', '.slice(0, 1)'],
  'regression:email-search': ['libs/data-access/src/lib/users.ts', ' || u.email.toLowerCase().includes(q)', ''],
  'regression:role-count': ['libs/data-access/src/lib/users.ts', 'counts[u.role]++', 'counts[u.role] += u.active ? 1 : 0'],
  'regression:discount': ['libs/data-access/src/lib/cart.ts', 'return percentOf(subtotal(lines), pct);', 'return percentOf(subtotal(lines), pct / 2);'],
  'regression:order-total': ['libs/data-access/src/lib/orders.ts', 'totalCents: 19006,', 'totalCents: 19060,'],
};

function pick() {
  const total = KINDS.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * total;
  for (const [kind, w] of KINDS) if ((r -= w) < 0) return kind;
  return KINDS[0][0];
}

const kind = process.argv[2] || pick();
const stamp = new Date().toISOString();

if (kind in REGRESSIONS) {
  const [file, from, to] = REGRESSIONS[kind];
  const src = readFileSync(file, 'utf8');
  if (!src.includes(from)) throw new Error(`cannot apply ${kind}: pattern not found in ${file}`);
  writeFileSync(file, src.replace(from, to));
} else {
  const file = FILES[kind];
  const marker = file.endsWith('.md') ? '<!-- touch:' : '// touch:';
  const line = file.endsWith('.md') ? `<!-- touch: ${stamp} -->` : `// touch: ${stamp}`;
  const src = readFileSync(file, 'utf8').trimEnd().split('\n').filter((l) => !l.startsWith(marker));
  writeFileSync(file, [...src, line, ''].join('\n'));
}
console.log(kind);
