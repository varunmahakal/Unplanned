import {Await, useLoaderData, Link} from 'react-router';
import {Suspense, useEffect, useRef, useState} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {Route} from './+types/_index';
import {MockShopNotice} from '~/components/MockShopNotice';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';

export const meta: Route.MetaFunction = () => [
  {title: 'UNPLANNED — Indian Streetwear'},
  {name: 'description', content: 'Limited-run Indian streetwear. Heavy fabrics, raw cuts, no restocks.'},
  {property: 'og:title', content: 'UNPLANNED — Indian Streetwear'},
  {property: 'og:type', content: 'website'},
];

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context}: Route.LoaderArgs) {
  const [{collections}] = await Promise.all([
    context.storefront.query(FEATURED_COLLECTION_QUERY),
  ]);
  return {
    isShopLinked: !context.env.PUBLIC_STOREFRONT_API_TOKEN?.includes('YOUR_'),
    featuredCollection: collections.nodes[0],
  };
}

function loadDeferredData({context}: Route.LoaderArgs) {
  const recommendedProducts = context.storefront
    .query(RECOMMENDED_PRODUCTS_QUERY)
    .catch((error: Error) => {
      console.error(error);
      return null;
    });
  return {recommendedProducts};
}

export default function Homepage() {
  const {featuredCollection, recommendedProducts, isShopLinked} =
    useLoaderData<typeof loader>();

  return (
    <div>
      {!isShopLinked && <MockShopNotice />}
      <Marquee />
      <HeroSection />
      {featuredCollection && (
        <FeaturedCollection collection={featuredCollection} />
      )}
      <Suspense
        fallback={
          <div
            style={{
              padding: '60px 40px',
              textAlign: 'center',
              color: 'var(--fg-muted)',
              fontFamily: 'Poppins, system-ui, sans-serif',
              fontSize: '0.8rem',
            }}
          >
            Loading pieces...
          </div>
        }
      >
        <Await resolve={recommendedProducts}>
          {(data) => data && <RecommendedProducts products={data} />}
        </Await>
      </Suspense>
      <NewsletterSection />
    </div>
  );
}

/* ── Marquee ──────────────────────────────────────────────────────────────── */
function Marquee() {
  const items = [
    'FREE SHIPPING ABOVE ₹2,000',
    'LIMITED DROPS',
    'HEAVY FABRICS',
    'RAW CUTS',
    'NO RESTOCKS',
    'WEAR UNPLANNED',
  ];
  const doubled = [...items, ...items];

  return (
    <div className="marquee-wrapper">
      <div className="marquee-track">
        {doubled.map((text, i) => (
          <span key={i}>{text} ✦</span>
        ))}
      </div>
    </div>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────────── */
function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && el.classList.add('visible'),
      {threshold: 0.1},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      style={{
        minHeight: '90vh',
        display: 'flex',
        alignItems: 'center',
        padding: '80px 40px',
      }}
    >
      <div ref={ref} className="reveal" style={{maxWidth: '720px'}}>
        <p
          style={{
            fontFamily: 'Poppins, system-ui, sans-serif',
            fontSize: '0.65rem',
            fontWeight: 500,
            letterSpacing: '0.22em',
            color: 'var(--fg-muted)',
            textTransform: 'uppercase',
            marginBottom: '28px',
          }}
        >
          collection 001 — available now
        </p>
        <h1
          style={{
            fontFamily: 'Lora, Georgia, serif',
            fontSize: 'clamp(3rem, 9vw, 7rem)',
            fontWeight: 400,
            lineHeight: '1.05',
            color: 'var(--fg)',
            marginBottom: '32px',
            fontStyle: 'normal',
          }}
        >
          nothing here
          <br />
          <em style={{fontStyle: 'italic'}}>was scheduled.</em>
        </h1>
        <p
          style={{
            color: 'var(--fg-muted)',
            fontFamily: 'Poppins, system-ui, sans-serif',
            fontWeight: 300,
            fontSize: '0.9rem',
            lineHeight: '1.9',
            marginBottom: '48px',
            maxWidth: '380px',
          }}
        >
          Heavy fabrics. Raw cuts. Built to last.
          <br />
          Once it&apos;s gone — it&apos;s gone.
        </p>
        <div style={{display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center'}}>
          <Link
            to="/collections/all"
            className="btn-accent"
            style={{padding: '14px 40px'}}
          >
            shop collection
          </Link>
          <Link
            to="/our-story"
            className="btn-outline"
            style={{padding: '14px 32px'}}
          >
            our story
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── Featured Collection ──────────────────────────────────────────────────── */
function FeaturedCollection({collection}: {collection: any}) {
  if (!collection?.products?.nodes?.length) return null;

  return (
    <section style={{padding: '60px 0'}}>
      <div
        className="container"
        style={{
          marginBottom: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
        }}
      >
        <div>
          <p
            style={{
              fontFamily: 'Poppins, system-ui, sans-serif',
              fontSize: '0.65rem',
              letterSpacing: '0.2em',
              color: 'var(--fg-muted)',
              textTransform: 'uppercase',
              marginBottom: '8px',
            }}
          >
            Latest Drop
          </p>
          <h2
            style={{
              fontFamily: 'Lora, Georgia, serif',
              fontSize: '2.5rem',
              color: 'var(--fg)',
            }}
          >
            {collection.title}
          </h2>
        </div>
        <Link
          to={`/collections/${collection.handle}`}
          style={{
            fontFamily: 'Poppins, system-ui, sans-serif',
            fontSize: '0.7rem',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'var(--fg-muted)',
            textDecoration: 'underline',
          }}
        >
          View All →
        </Link>
      </div>
      <div className="products-grid">
        {collection.products.nodes.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

/* ── Recommended Products ──────────────────────────────────────────────────── */
function RecommendedProducts({products}: {products: any}) {
  if (!products?.products?.nodes?.length) return null;

  return (
    <section style={{padding: '60px 0'}}>
      <div className="container" style={{marginBottom: '32px'}}>
        <p
          style={{
            fontFamily: 'Poppins, system-ui, sans-serif',
            fontSize: '0.65rem',
            letterSpacing: '0.2em',
            color: 'var(--fg-muted)',
            textTransform: 'uppercase',
            marginBottom: '8px',
          }}
        >
          You Might Also Like
        </p>
        <h2
          style={{fontFamily: 'Lora, Georgia, serif', fontSize: '2.5rem', color: 'var(--fg)'}}
        >
          More Pieces
        </h2>
      </div>
      <div className="products-grid">
        {products.products.nodes.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

/* ── Product Card ──────────────────────────────────────────────────────────── */
function ProductCard({product}: {product: any}) {
  const firstVariant = product.variants?.nodes?.[0];
  const {open} = useAside();

  return (
    <div className="product-card">
      <Link
        to={`/products/${product.handle}`}
        className="product-card-img"
        prefetch="intent"
      >
        {product.featuredImage ? (
          <Image
            data={product.featuredImage}
            aspectRatio="3/4"
            sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, 50vw"
            loading="lazy"
          />
        ) : (
          <div
            style={{
              background: 'var(--card)',
              width: '100%',
              aspectRatio: '3/4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{fontSize: '3rem'}}>👕</span>
          </div>
        )}
      </Link>
      <div className="product-card-info">
        <Link to={`/products/${product.handle}`} prefetch="intent">
          <p className="product-card-title">{product.title}</p>
          <p className="product-card-price">
            {firstVariant?.price && <Money data={firstVariant.price} />}
          </p>
        </Link>
        {firstVariant?.availableForSale ? (
          <AddToCartButton
            lines={[{merchandiseId: firstVariant.id, quantity: 1}]}
            onClick={() => open('cart')}
            className="product-card-atc"
          >
            Add to Bag
          </AddToCartButton>
        ) : (
          <button className="product-card-atc" disabled style={{opacity: 0.4}}>
            Sold Out
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Newsletter ────────────────────────────────────────────────────────────── */
function NewsletterSection() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (new FormData(form).get('email') as string).trim();
    if (!email) return;

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email}),
      });
      if (res.ok) {
        setStatus('success');
        setMessage("You're in. Drops coming to your inbox.");
        form.reset();
      } else {
        const data = await res.json().catch(() => ({}));
        setStatus('error');
        setMessage((data as any)?.error || 'Something went wrong. Try again.');
      }
    } catch {
      setStatus('error');
      setMessage('Connection error. Please try again.');
    }
  }

  return (
    <section
      style={{
        padding: '80px 40px',
        borderTop: '1px solid var(--border)',
        textAlign: 'center',
      }}
    >
      <p
        style={{
          fontFamily: 'Poppins, system-ui, sans-serif',
          fontSize: '0.7rem',
          letterSpacing: '0.2em',
          color: 'var(--accent)',
          textTransform: 'uppercase',
          marginBottom: '16px',
        }}
      >
        Stay in the loop
      </p>
      <h2
        style={{
          fontFamily: 'Lora, Georgia, serif',
          fontSize: '3rem',
          color: 'var(--fg)',
          marginBottom: '24px',
        }}
      >
        Drop Notifications
      </h2>
      <p
        style={{
          color: 'var(--fg-muted)',
          fontSize: '0.8rem',
          lineHeight: '1.7',
          maxWidth: '400px',
          margin: '0 auto 32px',
        }}
      >
        Be first to know when new pieces drop. No spam, just drops.
      </p>

      {status === 'success' ? (
        <div style={{maxWidth: '400px', margin: '0 auto', padding: '16px', border: '1px solid var(--accent)', background: 'rgba(74,85,104,0.10)'}}>
          <p style={{fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.75rem', color: 'var(--fg)', letterSpacing: '0.05em'}}>
            ✓ {message}
          </p>
        </div>
      ) : (
        <>
          <form
            onSubmit={handleSubmit}
            style={{display: 'flex', maxWidth: '400px', margin: '0 auto'}}
          >
            <input
              type="email"
              name="email"
              required
              placeholder="your@email.com"
              disabled={status === 'loading'}
              style={{
                flex: 1,
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRight: 'none',
                color: 'var(--fg)',
                padding: '14px 16px',
                fontFamily: 'Poppins, system-ui, sans-serif',
                fontSize: '0.8rem',
                outline: 'none',
                opacity: status === 'loading' ? 0.6 : 1,
              }}
            />
            <button
              type="submit"
              className="btn-accent"
              disabled={status === 'loading'}
              style={{width: 'auto', padding: '14px 24px', flexShrink: 0, opacity: status === 'loading' ? 0.6 : 1}}
            >
              {status === 'loading' ? '...' : 'Join'}
            </button>
          </form>
          {status === 'error' && (
            <p style={{fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.7rem', color: '#ff4444', marginTop: '12px', letterSpacing: '0.05em'}}>
              {message}
            </p>
          )}
        </>
      )}
    </section>
  );
}

/* ── GraphQL Queries ────────────────────────────────────────────────────────── */
const FEATURED_COLLECTION_QUERY = `#graphql
  query FeaturedCollection {
    collections(first: 1, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        id title handle
        products(first: 8) {
          nodes {
            id title handle
            featuredImage { id url altText width height }
            variants(first: 1) {
              nodes {
                id availableForSale
                price { amount currencyCode }
              }
            }
          }
        }
      }
    }
  }
` as const;

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  query RecommendedProducts {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        id title handle
        featuredImage { id url altText width height }
        variants(first: 1) {
          nodes { id availableForSale price { amount currencyCode } }
        }
      }
    }
  }
` as const;
