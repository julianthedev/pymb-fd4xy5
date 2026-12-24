export type Category = 'audio' | 'home' | 'outdoor' | 'books';

export interface Product {
  id: string;
  name: string;
  priceCents: number;
  category: Category;
  stock: number;
}

export const CATEGORIES: Category[] = ['audio', 'home', 'outdoor', 'books'];

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Wireless Headphones', priceCents: 12999, category: 'audio', stock: 12 },
  { id: 'p2', name: 'Bluetooth Speaker', priceCents: 4999, category: 'audio', stock: 0 },
  { id: 'p3', name: 'Turntable', priceCents: 24900, category: 'audio', stock: 3 },
  { id: 'p4', name: 'Desk Lamp', priceCents: 3450, category: 'home', stock: 25 },
  { id: 'p5', name: 'Ceramic Mug', priceCents: 1200, category: 'home', stock: 40 },
  { id: 'p6', name: 'Throw Blanket', priceCents: 5900, category: 'home', stock: 0 },
  { id: 'p7', name: 'Camping Tent', priceCents: 18900, category: 'outdoor', stock: 5 },
  { id: 'p8', name: 'Trail Backpack', priceCents: 8900, category: 'outdoor', stock: 9 },
  { id: 'p9', name: 'Water Bottle', priceCents: 2500, category: 'outdoor', stock: 60 },
  { id: 'p10', name: 'Field Guide to Birds', priceCents: 2199, category: 'books', stock: 14 },
  { id: 'p11', name: 'Cooking at Home', priceCents: 3499, category: 'books', stock: 7 },
  { id: 'p12', name: 'Night Sky Atlas', priceCents: 2899, category: 'books', stock: 2 },
];

export function searchProducts(query: string, category: Category | 'all' = 'all'): Product[] {
  const q = query.trim().toLowerCase();
  return PRODUCTS.filter(
    (p) => (category === 'all' || p.category === category) && (!q || p.name.toLowerCase().includes(q)),
  );
}

export function sortByPrice(list: Product[], dir: 'asc' | 'desc'): Product[] {
  return [...list].sort((a, b) => (dir === 'asc' ? a.priceCents - b.priceCents : b.priceCents - a.priceCents));
}

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
// touch: 2026-12-24T11:39:35.039Z
