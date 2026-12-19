import { useMemo, useState } from 'react';
import { Badge, Button, Card, Price, Tabs, TextInput } from '@org/ui';
import { CATEGORIES, getProduct, searchProducts, sortByPrice, type Category } from '@org/data-access';

type Sort = 'none' | 'asc' | 'desc';

export function App() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [sort, setSort] = useState<Sort>('none');
  const [selected, setSelected] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);

  const list = useMemo(() => {
    const results = searchProducts(query, category);
    return sort === 'none' ? results : sortByPrice(results, sort);
  }, [query, category, sort]);
  const product = selected ? getProduct(selected) : undefined;

  return (
    <main>
      <header>
        <h1 data-testid="shop-title">Shop</h1>
        <span>
          Cart: <strong data-testid="cart-count">{cartCount}</strong>
        </span>
      </header>
      {product ? (
        <section data-testid="product-detail">
          <h2 data-testid="detail-name">{product.name}</h2>
          <Price cents={product.priceCents} testId="detail-price" />
          <p>
            {product.stock > 0 ? (
              <Badge tone="ok" testId="stock-badge">In stock: {product.stock}</Badge>
            ) : (
              <Badge tone="warn" testId="stock-badge">Out of stock</Badge>
            )}
          </p>
          <Button testId="add-to-cart" disabled={product.stock === 0} onClick={() => setCartCount((c) => c + 1)}>
            Add to cart
          </Button>{' '}
          <Button testId="back" variant="secondary" onClick={() => setSelected(null)}>
            Back
          </Button>
        </section>
      ) : (
        <section>
          <TextInput label="Search" testId="search" value={query} onChange={setQuery} />
          <Tabs testId="category" tabs={['all', ...CATEGORIES]} active={category} onChange={(t) => setCategory(t as Category | 'all')} />
          <select data-testid="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="none">Featured</option>
            <option value="asc">Price: low to high</option>
            <option value="desc">Price: high to low</option>
          </select>
          <p data-testid="result-count">{list.length} products</p>
          {list.length === 0 && <p data-testid="empty">No products found</p>}
          <div className="grid" data-testid="product-grid">
            {list.map((p) => (
              <Card key={p.id} testId={`product-${p.id}`} title={p.name} onClick={() => setSelected(p.id)}>
                <Price cents={p.priceCents} />
              </Card>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
// touch: 2026-12-19T19:52:43.466Z
