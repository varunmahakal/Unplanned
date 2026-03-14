import {useState} from 'react';
import {useNavigate, useLoaderData} from 'react-router';
import type {Route} from './+types/checkout';

export const meta: Route.MetaFunction = () => [
  {title: 'Checkout — UNPLANNED'},
];

// ── Loader: fetch real Hydrogen cart + expose Razorpay public key ──────────
export async function loader({context}: Route.LoaderArgs) {
  const [cart] = await Promise.all([context.cart.get()]);
  return {
    cart,
    razorpayKeyId: context.env.PUBLIC_RAZORPAY_KEY_ID ?? '',
  };
}

// ── Types ─────────────────────────────────────────────────────────────────
interface CartLineItem {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    price: {amount: string; currencyCode: string};
    product: {title: string; handle: string; featuredImage?: {url: string} | null};
  };
  cost: {totalAmount: {amount: string; currencyCode: string}};
}

// ── Component ─────────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const {cart, razorpayKeyId} = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  const lines: CartLineItem[] = (cart?.lines?.nodes ?? []) as CartLineItem[];
  const subtotalAmount = parseFloat(cart?.cost?.subtotalAmount?.amount ?? '0');
  const isEmpty = lines.length === 0;

  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [customer, setCustomer] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', area: '', city: '', state: '', pincode: '', country: 'India',
  });

  const discountPercent = 10;
  const discountAmount = couponApplied ? Math.round(subtotalAmount * discountPercent / 100) : 0;
  const afterDiscount = subtotalAmount - discountAmount;
  const shippingAmount = afterDiscount >= 2000 ? 0 : 99;
  const totalAmount = afterDiscount + shippingAmount;

  function applyCoupon() {
    if (coupon.toUpperCase() === 'UNPLANNED10') {
      setCouponApplied(true);
    } else {
      alert('Invalid coupon code');
    }
  }

  async function handlePlaceOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isEmpty) {
      alert('Your bag is empty. Add some items before checking out.');
      return;
    }
    setProcessing(true);

    const amountInPaise = Math.round(totalAmount * 100);

    try {
      // Step 1: Create Razorpay order (server-side)
      const createRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({amount: amountInPaise, receipt: `unp_${Date.now()}`}),
      });
      if (!createRes.ok) throw new Error('Failed to create payment order');
      const {orderId, amount} = await createRes.json() as {orderId: string; amount: number};

      // Step 2: Load Razorpay script & open modal
      await loadRazorpayScript();

      const rzp = new (window as any).Razorpay({
        key: razorpayKeyId,
        amount,
        currency: 'INR',
        name: 'UNPLANNED',
        description: 'UNPLANNED Streetwear',
        order_id: orderId,
        prefill: {
          name: `${customer.firstName} ${customer.lastName}`,
          email: customer.email,
          contact: customer.phone,
        },
        theme: {color: '#e8ff00'},
        modal: {ondismiss: () => setProcessing(false)},
        handler: async (response: any) => {
          // Step 3: Verify + create Shopify order (server-side)
          const verifyRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              cart: {
                items: lines.map(l => ({
                  variantId: l.merchandise.id,
                  quantity: l.quantity,
                  price: parseFloat(l.merchandise.price.amount),
                  title: `${l.merchandise.product.title} – ${l.merchandise.title}`,
                })),
                lineIds: lines.map(l => l.id),
              },
              customer,
              discount: discountAmount,
            }),
          });

          if (verifyRes.ok) {
            const {orderId: shopifyOrderId} = await verifyRes.json() as {orderId: string};
            // Clear cart server-side before navigating
            await fetch('/api/cart-clear', {method: 'POST'}).catch(() => {});
            navigate(`/order-success?orderId=${encodeURIComponent(shopifyOrderId)}`);
          } else {
            alert(
              'Payment verified but order creation failed. Contact hello@unplanned.co.in with your payment ID: ' +
              response.razorpay_payment_id,
            );
            setProcessing(false);
          }
        },
      });

      rzp.open();
    } catch (err) {
      console.error('[Checkout] Error:', err);
      alert('Something went wrong. Please try again or contact support.');
      setProcessing(false);
    }
  }

  // Push GA4 begin_checkout event
  if (typeof window !== 'undefined' && (window as any).dataLayer) {
    (window as any).dataLayer.push({
      event: 'begin_checkout',
      ecommerce: {
        value: totalAmount,
        currency: 'INR',
        items: lines.map((l, i) => ({
          item_id: l.merchandise.id,
          item_name: l.merchandise.product.title,
          item_variant: l.merchandise.title,
          price: parseFloat(l.merchandise.price.amount),
          quantity: l.quantity,
          index: i,
        })),
      },
    });
  }

  return (
    <div style={{padding: '60px 40px 120px', maxWidth: '1100px', margin: '0 auto'}}>
      {/* Progress bar */}
      <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '48px'}}>
        {['Bag', 'Details & Payment'].map((label, i) => (
          <div key={label} style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: 'var(--accent)', border: '1px solid var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'DM Mono', fontSize: '0.7rem', color: '#000',
            }}>
              {i + 1}
            </div>
            <span style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg)'}}>
              {label}
            </span>
            {i === 0 && <span style={{color: 'var(--border)', margin: '0 8px'}}>———</span>}
          </div>
        ))}
      </div>

      {isEmpty ? (
        <div style={{textAlign: 'center', padding: '80px 0'}}>
          <p style={{fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--fg)', marginBottom: '16px'}}>Your Bag is Empty</p>
          <a href="/collections/all" className="btn-accent" style={{textDecoration: 'none', padding: '14px 32px'}}>
            Shop Now →
          </a>
        </div>
      ) : (
        <div style={{display: 'grid', gridTemplateColumns: '1fr 380px', gap: '60px', alignItems: 'start'}}>
          {/* Left: Customer form */}
          <form onSubmit={handlePlaceOrder}>
            <h2 style={{fontFamily: 'Bebas Neue', fontSize: '1.8rem', color: 'var(--fg)', marginBottom: '32px', letterSpacing: '0.05em'}}>
              Delivery Details
            </h2>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
              <Field label="First Name" name="firstName" required value={customer.firstName} onChange={v => setCustomer(c => ({...c, firstName: v}))} />
              <Field label="Last Name" name="lastName" required value={customer.lastName} onChange={v => setCustomer(c => ({...c, lastName: v}))} />
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
              <Field label="Email" name="email" type="email" required value={customer.email} onChange={v => setCustomer(c => ({...c, email: v}))} />
              <Field label="Phone" name="phone" type="tel" required value={customer.phone} onChange={v => setCustomer(c => ({...c, phone: v}))} />
            </div>
            <div style={{marginBottom: '16px'}}>
              <Field label="Address (Flat / Building / Street)" name="address" required value={customer.address} onChange={v => setCustomer(c => ({...c, address: v}))} />
            </div>
            <div style={{marginBottom: '16px'}}>
              <Field label="Area / Locality" name="area" value={customer.area} onChange={v => setCustomer(c => ({...c, area: v}))} />
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '32px'}}>
              <Field label="City" name="city" required value={customer.city} onChange={v => setCustomer(c => ({...c, city: v}))} />
              <Field label="Pincode" name="pincode" required maxLength={6} pattern="[0-9]{6}" value={customer.pincode} onChange={v => setCustomer(c => ({...c, pincode: v}))} />
              <Field label="State" name="state" required value={customer.state} onChange={v => setCustomer(c => ({...c, state: v}))} />
            </div>

            {/* Payment info box */}
            <div style={{background: 'var(--card)', border: '1px solid var(--border)', padding: '16px 20px', marginBottom: '24px'}}>
              <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '6px'}}>
                Secure Payment via Razorpay
              </p>
              <p style={{fontFamily: 'DM Mono', fontSize: '0.72rem', color: 'var(--fg-muted)', lineHeight: 1.7}}>
                UPI · Cards · Net Banking · Wallets. A secure Razorpay modal will open after clicking Place Order.
              </p>
            </div>

            <button
              type="submit"
              className="btn-accent"
              disabled={processing}
              style={{
                width: '100%', padding: '16px', fontSize: '0.85rem', letterSpacing: '0.2em',
                opacity: processing ? 0.6 : 1, cursor: processing ? 'wait' : 'pointer',
              }}
            >
              {processing ? 'Processing...' : `Place Order & Pay ₹${totalAmount.toLocaleString('en-IN')}`}
            </button>
          </form>

          {/* Right: Order Summary */}
          <div style={{position: 'sticky', top: '100px'}}>
            <h2 style={{fontFamily: 'Bebas Neue', fontSize: '1.4rem', color: 'var(--fg)', marginBottom: '20px', letterSpacing: '0.05em', borderBottom: '1px solid var(--border)', paddingBottom: '16px'}}>
              Your Bag ({lines.reduce((s, l) => s + l.quantity, 0)} items)
            </h2>

            {/* Real cart items */}
            <div style={{marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '0'}}>
              {lines.map(line => (
                <div key={line.id} style={{display: 'flex', gap: '12px', padding: '14px 0', borderBottom: '1px solid var(--border)'}}>
                  {line.merchandise.product.featuredImage?.url && (
                    <img
                      src={line.merchandise.product.featuredImage.url}
                      alt={line.merchandise.product.title}
                      style={{width: '56px', height: '70px', objectFit: 'cover', filter: 'saturate(0.3) contrast(1.1)', flexShrink: 0}}
                    />
                  )}
                  <div style={{flex: 1}}>
                    <div style={{fontFamily: 'Bebas Neue', fontSize: '1rem', letterSpacing: '0.05em', color: 'var(--fg)', marginBottom: '2px'}}>
                      {line.merchandise.product.title}
                    </div>
                    <div style={{fontFamily: 'DM Mono', fontSize: '0.65rem', color: 'var(--fg-muted)', marginBottom: '4px'}}>
                      {line.merchandise.title} · Qty {line.quantity}
                    </div>
                    <div style={{fontFamily: 'DM Mono', fontSize: '0.7rem', color: 'var(--fg)'}}>
                      ₹{parseFloat(line.cost.totalAmount.amount).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div style={{marginBottom: '16px'}}>
              <label style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg-muted)', display: 'block', marginBottom: '8px'}}>
                Coupon Code
              </label>
              <div style={{display: 'flex'}}>
                <input
                  value={coupon}
                  onChange={e => setCoupon(e.target.value.toUpperCase())}
                  placeholder="UNPLANNED10"
                  disabled={couponApplied}
                  style={{flex: 1, background: 'var(--card)', border: '1px solid var(--border)', borderRight: 'none', color: 'var(--fg)', padding: '10px 14px', fontFamily: 'DM Mono', fontSize: '0.8rem', outline: 'none'}}
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={couponApplied || !coupon}
                  className="btn-outline"
                  style={{padding: '10px 16px', borderLeft: 'none', flexShrink: 0}}
                >
                  {couponApplied ? '✓' : 'Apply'}
                </button>
              </div>
              {couponApplied && (
                <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', color: 'var(--accent)', marginTop: '6px'}}>
                  ✓ UNPLANNED10 — 10% discount applied
                </p>
              )}
            </div>

            {/* Totals */}
            <div style={{borderTop: '1px solid var(--border)', paddingTop: '16px'}}>
              <TotalRow label="Subtotal" value={`₹${subtotalAmount.toLocaleString('en-IN')}`} />
              {couponApplied && (
                <TotalRow label="Discount (10%)" value={`–₹${discountAmount.toLocaleString('en-IN')}`} accent />
              )}
              <TotalRow
                label="Shipping"
                value={shippingAmount === 0 ? 'Free' : `₹${shippingAmount}`}
                accent={shippingAmount === 0}
              />
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Bebas Neue', fontSize: '1.4rem', letterSpacing: '0.05em', color: 'var(--fg)', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)'}}>
                <span>Total</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────
function Field({label, name, type = 'text', required = false, value, onChange, maxLength, pattern}: {
  label: string; name: string; type?: string; required?: boolean;
  value: string; onChange: (v: string) => void; maxLength?: number; pattern?: string;
}) {
  return (
    <div>
      <label style={{display: 'block', fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '8px'}}>
        {label}{required && <span style={{color: 'var(--accent)'}}> *</span>}
      </label>
      <input
        name={name} type={type} required={required}
        value={value} maxLength={maxLength} pattern={pattern}
        onChange={e => onChange(e.target.value)}
        style={{width: '100%', boxSizing: 'border-box', background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--fg)', padding: '12px 14px', fontFamily: 'DM Mono, monospace', fontSize: '0.8rem', outline: 'none'}}
      />
    </div>
  );
}

function TotalRow({label, value, accent = false}: {label: string; value: string; accent?: boolean}) {
  return (
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'DM Mono', fontSize: '0.75rem', color: accent ? 'var(--accent)' : 'var(--fg-muted)', marginBottom: '8px'}}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).Razorpay) { resolve(); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
    document.body.appendChild(script);
  });
}
