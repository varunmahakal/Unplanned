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
        <div style={{padding: '24px', color: 'var(--fg-muted)', fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.8rem'}}>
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
          {/* Brand — italic "un" + roman "planned" wordmark */}
          <div>
            <p style={{fontFamily: 'Lora, Georgia, serif', fontSize: '2rem', fontWeight: 400, letterSpacing: '0.01em', color: 'var(--fg)', lineHeight: 1}}>
              <em>un</em>planned
            </p>
            <p style={{color: 'var(--fg-muted)', fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.62rem', fontWeight: 500, letterSpacing: '0.18em', textTransform: 'uppercase', marginTop: '10px'}}>
              embrace the random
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
          <p style={{color: 'var(--fg-muted)', fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.6rem', fontWeight: 300, letterSpacing: '0.12em'}}>
            © {new Date().getFullYear()} unplanned. all rights reserved.
          </p>
          <p style={{color: 'var(--fg-muted)', fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.6rem', fontWeight: 300, letterSpacing: '0.12em'}}>
            made in india 🇮🇳
          </p>
        </div>
      </div>
    </footer>
  );
}
