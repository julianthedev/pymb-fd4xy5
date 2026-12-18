import { useState } from 'react';
import { Button, Price, TextInput } from '@org/ui';
import { discount, isValidCoupon, lineTotal, removeLine, SAMPLE_CART, setQty, subtotal, tax, total, type CartLine } from '@org/data-access';
import { isEmail } from '@org/utils';

type Step = 'cart' | 'shipping' | 'done';

export function App() {
  const [lines, setLines] = useState<CartLine[]>(SAMPLE_CART);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<string | undefined>();
  const [couponMsg, setCouponMsg] = useState('');
  const [step, setStep] = useState<Step>('cart');
  const [form, setForm] = useState({ name: '', email: '', address: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const applyCoupon = () => {
    if (isValidCoupon(couponInput)) {
      setCoupon(couponInput.toUpperCase());
      setCouponMsg('Coupon applied');
    } else {
      setCoupon(undefined);
      setCouponMsg('Invalid coupon');
    }
  };

  const placeOrder = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!isEmail(form.email)) next.email = 'Enter a valid email';
    if (!form.address.trim()) next.address = 'Address is required';
    setErrors(next);
    if (Object.keys(next).length === 0) setStep('done');
  };

  if (step === 'done') {
    return (
      <main data-testid="confirmation">
        <h1>Order confirmed</h1>
        <p>
          Total charged: <Price cents={total(lines, coupon)} testId="order-total" />
        </p>
      </main>
    );
  }

  if (step === 'shipping') {
    return (
      <main>
        <h1>Shipping</h1>
        <TextInput label="Name" testId="ship-name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={errors.name} />
        <TextInput label="Email" testId="ship-email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} />
        <TextInput label="Address" testId="ship-address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} error={errors.address} />
        <Button testId="place-order" onClick={placeOrder}>Place order</Button>
      </main>
    );
  }

  return (
    <main>
      <h1>Your cart</h1>
      {lines.length === 0 && <p data-testid="empty-cart">Your cart is empty</p>}
      <table>
        <tbody>
          {lines.map((l) => (
            <tr key={l.productId} data-testid={`line-${l.productId}`}>
              <td>{l.name}</td>
              <td>
                <Button testId={`dec-${l.productId}`} variant="secondary" onClick={() => setLines(setQty(lines, l.productId, l.qty - 1))}>-</Button>{' '}
                <span data-testid={`qty-${l.productId}`}>{l.qty}</span>{' '}
                <Button testId={`inc-${l.productId}`} variant="secondary" onClick={() => setLines(setQty(lines, l.productId, l.qty + 1))}>+</Button>
              </td>
              <td><Price cents={lineTotal(l)} testId={`line-total-${l.productId}`} /></td>
              <td><Button testId={`remove-${l.productId}`} variant="secondary" onClick={() => setLines(removeLine(lines, l.productId))}>Remove</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <section>
        <TextInput label="Coupon" testId="coupon" value={couponInput} onChange={setCouponInput} />
        <Button testId="apply-coupon" onClick={applyCoupon}>Apply</Button>
        {couponMsg && <p data-testid="coupon-msg">{couponMsg}</p>}
      </section>
      <dl>
        <dt>Subtotal</dt><dd><Price cents={subtotal(lines)} testId="subtotal" /></dd>
        <dt>Discount</dt><dd data-testid="discount">-<Price cents={discount(lines, coupon)} /></dd>
        <dt>Tax</dt><dd><Price cents={tax(lines, coupon)} testId="tax" /></dd>
        <dt>Total</dt><dd><Price cents={total(lines, coupon)} testId="total" /></dd>
      </dl>
      <Button testId="to-shipping" disabled={lines.length === 0} onClick={() => setStep('shipping')}>Continue to shipping</Button>
    </main>
  );
}

export default App;
// touch: 2026-12-18T05:34:05.996Z
