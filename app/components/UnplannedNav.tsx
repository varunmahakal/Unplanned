import {Suspense, useEffect, useState} from 'react';
import {Await, NavLink} from 'react-router';
import {useOptimisticCart} from '@shopify/hydrogen';
import type {CartApiQueryFragment, HeaderQuery} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';

interface UnplannedNavProps {
  cart: Promise<CartApiQueryFragment | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

/**
 * UNPLANNED custom navigation bar.
 * Replaces the Hydrogen default Header component.
 * - Fixed at top, dark glass on scroll
 * - Logo + nav links + cart button with live count
 */
export function UnplannedNav({cart, header, publicStoreDomain}: UnplannedNavProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`nav${scrolled ? ' scrolled' : ''}`} role="navigation">
      {/* Logo — italic "un" + roman "planned" per brand identity v1 */}
      <NavLink to="/" className="nav-logo" prefetch="intent" end>
        <em>un</em>planned
      </NavLink>

      {/* Desktop Links */}
      <ul className="nav-links">
        <li>
          <NavLink
            to="/collections/all"
            prefetch="intent"
            className={({isActive}) => isActive ? 'active' : ''}
          >
            Collection
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/our-story"
            prefetch="intent"
            className={({isActive}) => isActive ? 'active' : ''}
          >
            Our Story
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/contact"
            prefetch="intent"
            className={({isActive}) => isActive ? 'active' : ''}
          >
            Contact
          </NavLink>
        </li>
      </ul>

      {/* Cart Button */}
      <CartButton cart={cart} />
    </nav>
  );
}

function CartButton({cart}: {cart: UnplannedNavProps['cart']}) {
  const {open, type, close} = useAside();
  const isCartOpen = type === 'cart';

  return (
    <Suspense
      fallback={
        <CartBtnInner
          count={0}
          onClick={() => open('cart')}
          isCartOpen={false}
          onClose={close}
        />
      }
    >
      <Await resolve={cart}>
        {(resolvedCart) => (
          <CartBtnInner
            count={resolvedCart?.totalQuantity ?? 0}
            onClick={() => open('cart')}
            isCartOpen={isCartOpen}
            onClose={close}
          />
        )}
      </Await>
    </Suspense>
  );
}

function CartBtnInner({
  count,
  onClick,
  isCartOpen,
  onClose,
}: {
  count: number;
  onClick: () => void;
  isCartOpen: boolean;
  onClose: () => void;
}) {
  if (isCartOpen) {
    return (
      <button
        className="nav-cart-btn"
        onClick={onClose}
        aria-label="Close cart"
        style={{fontSize: '1.4rem', lineHeight: 1, letterSpacing: 0}}
      >
        &times;
      </button>
    );
  }

  return (
    <button
      className="nav-cart-btn"
      onClick={onClick}
      aria-label={`Cart — ${count} items`}
    >
      {/* Bag icon */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 01-8 0" />
      </svg>
      <span>Bag</span>
      {count > 0 && <span className="nav-cart-count">{count}</span>}
    </button>
  );
}
