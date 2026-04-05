import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/CartMain';
import {Money, type OptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import {useId} from 'react';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
};

export function CartSummary({cart, layout}: CartSummaryProps) {
  const className =
    layout === 'page' ? 'cart-summary-page' : 'cart-summary-aside';
  const summaryId = useId();

  return (
    <div aria-labelledby={summaryId} className={className}>
      <h4 id={summaryId}>Totals</h4>
      <dl role="group" className="cart-subtotal">
        <dt>Subtotal</dt>
        <dd>
          {cart?.cost?.subtotalAmount?.amount ? (
            <Money data={cart?.cost?.subtotalAmount} />
          ) : (
            '-'
          )}
        </dd>
      </dl>
      <CartCheckoutActions />
    </div>
  );
}

function CartCheckoutActions() {
  return (
    <div style={{marginTop: '16px'}}>
      <Link
        to="/checkout"
        style={{
          display: 'block',
          width: '100%',
          padding: '14px 24px',
          background: 'var(--fg)',
          color: 'var(--bg)',
          border: '1px solid var(--fg)',
          fontFamily: 'Poppins, system-ui, sans-serif',
          fontSize: '0.7rem',
          fontWeight: 500,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          textAlign: 'center',
          textDecoration: 'none',
          cursor: 'pointer',
          boxSizing: 'border-box',
          borderRadius: '9999px',
          transition: 'background 0.4s, color 0.4s',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.background = 'transparent';
          (e.currentTarget as HTMLElement).style.color = 'var(--fg)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.background = 'var(--fg)';
          (e.currentTarget as HTMLElement).style.color = 'var(--bg)';
        }}
      >
        Continue to Checkout →
      </Link>
    </div>
  );
}
