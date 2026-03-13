import {Await, Link} from 'react-router';
import {Suspense, useId} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {CartMain} from '~/components/CartMain';
import {UnplannedNav} from '~/components/UnplannedNav';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      {/* Cart drawer (slides from right) */}
      <CartAside cart={cart} />

      {/* UNPLANNED custom nav */}
      <UnplannedNav
        cart={cart}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />

      {/* Page content */}
      <main style={{paddingTop: 'var(--header-height)'}}>
        {children}
      </main>

      {/* Footer */}
      <Suspense>
        <Await resolve={footer}>
          {() => <UnplannedFooter />}
        </Await>
      </Suspense>
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="YOUR BAG">
      <Suspense fallback={
        <div style={{padding: '24px', color: 'var(--fg-muted)', fontFamily: 'DM Mono, monospace', fontSize: '0.8rem'}}>
          Loading bag...
        </div>
      }>
        <Await resolve={cart}>
          {(cart) => <CartMain cart={cart} layout="aside" />}
        </Await>
      </Suspense>
    </Aside>
  );
}

/**
 * UNPLANNED footer — dark themed, minimal links.
 */
function UnplannedFooter() {
  return (
    <footer className="footer">
      <div className="container">
        {/* Top row */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '40px',
          flexWrap: 'wrap',
          gap: '24px',
        }}>
          {/* Brand */}
          <div>
            <p style={{fontFamily: 'Bebas Neue, sans-serif', fontSize: '2rem', letterSpacing: '0.1em', color: 'var(--fg)', lineHeight: 1}}>
              UNPLANNED
            </p>
            <p style={{color: 'var(--fg-muted)', fontSize: '0.7rem', letterSpacing: '0.1em', marginTop: '8px'}}>
              LIMITED RUNS. RAW CUTS. NO RESTOCKS.
            </p>
          </div>

          {/* Links */}
          <nav className="footer-menu" role="navigation" aria-label="Footer">
            <Link to="/collections/all">Collection</Link>
            <Link to="/our-story">Our Story</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/returns">Shipping & Returns</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms</Link>
            <Link to="/account">Account</Link>
          </nav>
        </div>

        {/* Bottom row */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid var(--border)',
          paddingTop: '20px',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <p style={{color: 'var(--fg-muted)', fontSize: '0.65rem', letterSpacing: '0.1em'}}>
            © {new Date().getFullYear()} UNPLANNED. ALL RIGHTS RESERVED.
          </p>
          <p style={{color: 'var(--fg-muted)', fontSize: '0.65rem', letterSpacing: '0.1em'}}>
            MADE IN INDIA 🇮🇳
          </p>
        </div>
      </div>
    </footer>
  );
}
