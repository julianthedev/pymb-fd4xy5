import { sum } from '@org/utils';

export type OrderStatus = 'delivered' | 'shipped' | 'processing';

export interface Order {
  id: string;
  userId: string;
  placedAt: string;
  totalCents: number;
  status: OrderStatus;
}

export const ORDERS: Order[] = [
  { id: 'o1', userId: 'u1', placedAt: '2026-10-02T15:04:00Z', totalCents: 19006, status: 'delivered' },
  { id: 'o2', userId: 'u2', placedAt: '2026-10-15T09:30:00Z', totalCents: 4999, status: 'delivered' },
  { id: 'o3', userId: 'u1', placedAt: '2026-11-03T18:12:00Z', totalCents: 12999, status: 'shipped' },
  { id: 'o4', userId: 'u4', placedAt: '2026-11-20T11:45:00Z', totalCents: 3450, status: 'processing' },
  { id: 'o5', userId: 'u6', placedAt: '2026-11-28T20:01:00Z', totalCents: 24900, status: 'shipped' },
  { id: 'o6', userId: 'u1', placedAt: '2026-12-01T08:20:00Z', totalCents: 2500, status: 'processing' },
];

export const ordersForUser = (userId: string): Order[] => ORDERS.filter((o) => o.userId === userId);

export const revenue = (orders: Order[]): number => sum(orders.map((o) => o.totalCents));
// touch: 2026-12-23T11:36:38.094Z
