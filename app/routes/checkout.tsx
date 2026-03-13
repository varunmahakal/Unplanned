import {useState, useEffect} from 'react';
import {useNavigate} from 'react-router';
import {useOptimisticCart} from '@shopify/hydrogen';
import type {Route} from './+types/checkout';

export const meta: Route.MetaFunction = () => [
  {title: 'Checkout — UNPLANNED'},
];

interface CartItem {
  id: string;
  merchandise: {id: string; title: string; product: {title: string; featuredImage?: {url: string} | null}};
  quantity: number;
  cost: {totalAmount: {amount: string; currencyCode: string}};
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [customer, setCustomer] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', area: '', city: '', state: '', pincode: '', country: 'India',
  });

  // Get cart from Hydrogen's context
  // Note: In a full implementation, cart data would come from the loader.
  // For now we read from window cart context.

  function applyCoupon() {
    if (coupon.toUpperCase() === 'UNPLANNED10') {
      setCouponApplied(true);
      // Discount is calculated client-side; actual discount set in verify route
      setDiscount(10); // 10% flag
    } else {
      alert('Invalid coupon code');
    }
  }

  async function handlePlaceOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProcessing(true);

    // We need the cart total — in prod this comes from Hydrogen cart context
    // For now use a placeholder; wire this to actual cart in production
    const cartTotal = 4298; // TODO: replace with actual cart total in paise * 100
    const discountAmount = couponApplied ? Math.round(cartTotal * 0.1) : 0;
    const finalAmount = cartTotal - discountAmount;
    const amountInPaise = finalAmount * 100;

    try {
      // Step 1: Create Razorpay order
      const createRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          amount: amountInPaise,
          receipt: `unp_${Date.now()}`,
        }),
      });

      if (!createRes.ok) throw new Error('Failed to create payment order');
      const {orderId, amount} = await createRes.json() as {orderId: string; amount: number};

      // Step 2: Load Razorpay script & open modal
      await loadRazorpayScript();

      const razorpayKey = typeof window !== 'undefined'
        ? (window as any).__ENV?.PUBLIC_RAZORPAY_KEY_ID || ''
        : '';

      const rzp = new (window as any).Razorpay({
        key: razorpayKey,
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
        modal: {
          ondismiss: () => setProcessing(false),
        },
        handler: async (response: any) => {
          // Step 3: Verify payment & create Shopify order
          const verifyRes = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              cart: {items: []}, // TODO: wire actual cart items
              customer,
              discount: discountAmount,
            }),
          });

          if (verifyRes.ok) {
            const {orderId: shopifyOrderId} = await verifyRes.json() as {orderId: string};
            navigate(`/order-success?orderId=${encodeURIComponent(shopifyOrderId)}`);
          } else {
            alert('Payment verified but order creation failed. Please contact hello@unplanned.co.in with your payment ID: ' + response.razorpay_payment_id);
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

  return (
    <div style={{padding: '40px', maxWidth: '1100px', margin: '0 auto'}}>
      {/* Progress bar */}
      <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '48px'}}>
        {['Bag', 'Details & Payment'].map((label, i) => (
          <div key={label} style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: i < step ? 'var(--accent)' : 'var(--card)',
              border: `1px solid ${i < step ? 'var(--accent)' : 'var(--border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'DM Mono', fontSize: '0.7rem',
              color: i < step ? '#000' : 'var(--fg-muted)',
            }}>
              {i + 1}
            </div>
            <span style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: i < step ? 'var(--fg)' : 'var(--fg-muted)'}}>
              {label}
            </span>
            {i === 0 && <span style={{color: 'var(--border)', margin: '0 8px'}}>———</span>}
          </div>
        ))}
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 380px', gap: '60px', alignItems: 'start'}}>
        {/* Left: Customer form */}
        <form onSubmit={handlePlaceOrder}>
          <h2 style={{fontFamily: 'Bebas Neue', fontSize: '1.8rem', color: 'var(--fg)', marginBottom: '32px', letterSpacing: '0.05em'}}>
            Delivery Details
          </h2>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
            <Field label="First Name" name="firstName" required value={customer.firstName} onChange={(v) => setCustomer(c => ({...c, firstName: v}))} />
            <Field label="Last Name" name="lastName" required value={customer.lastName} onChange={(v) => setCustomer(c => ({...c, lastName: v}))} />
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px'}}>
            <Field label="Email" name="email" type="email" required value={customer.email} onChange={(v) => setCustomer(c => ({...c, email: v}))} />
            <Field label="Phone" name="phone" type="tel" required value={customer.phone} onChange={(v) => setCustomer(c => ({...c, phone: v}))} />
          </div>
          <div style={{marginBottom: '16px'}}>
            <Field label="Address (Flat / Building / Street)" name="address" required value={customer.address} onChange={(v) => setCustomer(c => ({...c, address: v}))} />
          </div>
          <div style={{marginBottom: '16px'}}>
            <Field label="Area / Locality" name="area" value={customer.area} onChange={(v) => setCustomer(c => ({...c, area: v}))} />
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px'}}>
            <Field label="City" name="city" required value={customer.city} onChange={(v) => setCustomer(c => ({...c, city: v}))} />
            <Field label="Pincode" name="pincode" required maxLength={6} pattern="[0-9]{6}" value={customer.pincode} onChange={(v) => setCustomer(c => ({...c, pincode: v}))} />
            <Field label="State" name="state" required value={customer.state} onChange={(v) => setCustomer(c => ({...c, state: v}))} />
          </div>

          {/* Payment note */}
          <div style={{background: 'var(--card)', border: '1px solid var(--border)', padding: '16px 20px', marginTop: '32px', marginBottom: '24px'}}>
            <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '8px'}}>
              Secure Payment via Razorpay
            </p>
            <p style={{fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: '1.6'}}>
              We accept UPI, Cards, Net Banking, and Cash on Delivery. After you click "Place Order", a secure Razorpay modal will open.
            </p>
          </div>

          <button
            type="submit"
            className="btn-accent"
            disabled={processing}
            style={{opacity: processing ? 0.6 : 1, fontSize: '0.9rem', letterSpacing: '0.15em'}}
          >
            {processing ? 'Processing...' : 'Place Order & Pay'}
          </button>
        </form>

        {/* Right: Order Summary */}
        <div style={{position: 'sticky', top: '100px'}}>
          <h2 style={{fontFamily: 'Bebas Neue', fontSize: '1.4rem', color: 'var(--fg)', marginBottom: '20px', letterSpacing: '0.05em', borderBottom: '1px solid var(--border)', paddingBottom: '16px'}}>
            Your Bag
          </h2>

          {/* Placeholder — wire to actual cart in production */}
          <div style={{background: 'var(--card)', border: '1px solid var(--border)', padding: '16px', marginBottom: '16px'}}>
            <p style={{fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', textAlign: 'center'}}>
              Cart items will appear here when wired to Hydrogen cart context.
            </p>
          </div>

          {/* Coupon */}
          <div style={{marginBottom: '16px'}}>
            <label style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg-muted)', display: 'block', marginBottom: '8px'}}>
              Coupon Code
            </label>
            <div style={{display: 'flex', gap: '0'}}>
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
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
                ✓ 10% discount applied
              </p>
            )}
          </div>

          {/* Totals */}
          <div style={{borderTop: '1px solid var(--border)', paddingTop: '16px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', marginBottom: '8px'}}>
              <span>Subtotal</span><span>₹4,298</span>
            </div>
            {couponApplied && (
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--accent)', marginBottom: '8px'}}>
                <span>Discount (10%)</span><span>–₹430</span>
              </div>
            )}
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', marginBottom: '16px'}}>
              <span>Shipping</span><span style={{color: 'var(--accent)'}}>Free</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Bebas Neue', fontSize: '1.3rem', letterSpacing: '0.05em', color: 'var(--fg)'}}>
              <span>Total</span>
              <span>{couponApplied ? '₹3,868' : '₹4,298'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Simple form field */
function Field({label, name, type = 'text', required = false, value, onChange, maxLength, pattern}: {
  label: string; name: string; type?: string; required?: boolean;
  value: string; onChange: (v: string) => void; maxLength?: number; pattern?: string;
}) {
  return (
    <div>
      <label style={{display: 'block', fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '8px'}}>
        {label}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        value={value}
        maxLength={maxLength}
        pattern={pattern}
        onChange={(e) => onChange(e.target.value)}
        style={{width: '100%', background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--fg)', padding: '12px 14px', fontFamily: 'DM Mono, monospace', fontSize: '0.8rem', outline: 'none'}}
      />
    </div>
  );
}

/** Dynamically loads the Razorpay checkout.js script */
function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
    document.body.appendChild(script);
  });
}
