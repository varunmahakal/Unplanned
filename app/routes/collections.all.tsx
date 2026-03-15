import {useState, useMemo} from 'react';
import type {Route} from './+types/collections.all';
import {useLoaderData, Link} from 'react-router';
import {getPaginationVariables, Image, Money} from '@shopify/hydrogen';
import {AddToCartButton} from '~/components/AddToCartButton';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'All Pieces — UNPLANNED'},
    {
      name: 'description',
      content:
        "Every piece we've ever made. Limited runs, raw cuts, no restocks.",
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const criticalData = await loadCriticalData(args);
  return criticalData;
}

async function loadCriticalData({context, request}: Route.LoaderArgs) {
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {pageBy: 50});

  const [{products}] = await Promise.all([
    storefront.query(CATALOG_QUERY, {
      variables: {...paginationVariables},
    }),
  ]);
  return {products};
}

type SortKey = 'featured' | 'price-low' | 'price-high' | 'newest';
type GridCols = 2 | 3 | 4;

export default function AllProducts() {
  const {products} = useLoaderData<typeof loader>();
  const allProducts = products.nodes;

  const [activeSort, setActiveSort] = useState<SortKey>('featured');
  const [gridCols, setGridCols] = useState<GridCols>(3);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    allProducts.forEach((p: any) =>
      p.tags?.forEach((t: string) => tagSet.add(t)),
    );
    return Array.from(tagSet).slice(0, 4);
  }, [allProducts]);

  const [activeTag, setActiveTag] = useState<string>('all');

  const filteredProducts = useMemo(() => {
    let list = [...allProducts];
    if (activeTag !== 'all') {
      list = list.filter(
        (p: any) =>
          p.tags?.includes(activeTag) ||
          (activeTag === 'instock' && p.availableForSale),
      );
    }
    if (activeSort === 'price-low')
      list.sort(
        (a: any, b: any) =>
          parseFloat(a.priceRange.minVariantPrice.amount) -
          parseFloat(b.priceRange.minVariantPrice.amount),
      );
    else if (activeSort === 'price-high')
      list.sort(
        (a: any, b: any) =>
          parseFloat(b.priceRange.minVariantPrice.amount) -
          parseFloat(a.priceRange.minVariantPrice.amount),
      );
    return list;
  }, [allProducts, activeTag, activeSort]);

  const filterTabs = [
    {key: 'all', label: `All (${allProducts.length})`},
    ...allTags.map((t: string) => ({key: t, label: t})),
    {key: 'instock', label: 'In Stock'},
  ];

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
    gap: '2px',
    transition: 'grid-template-columns 0.3s',
  };

  return (
    <div>
      {/* Hero */}
      <div
        style={{
          padding: '80px 40px 48px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <p
          style={{
            fontFamily: 'DM Mono',
            fontSize: '0.6rem',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: 'var(--accent)',
            marginBottom: '12px',
          }}
        >
          Collection
        </p>
        <h1
          style={{
            fontFamily: 'Bebas Neue',
            fontSize: 'clamp(2.5rem,6vw,5rem)',
            letterSpacing: '0.03em',
            color: 'var(--fg)',
            lineHeight: 0.9,
          }}
        >
          All Pieces
        </h1>
        <p
          style={{
            fontFamily: 'DM Mono',
            fontSize: '0.75rem',
            color: 'var(--fg-muted)',
            marginTop: '16px',
            maxWidth: '480px',
            lineHeight: 1.8,
          }}
        >
          Every piece we&apos;ve ever made. Limited runs, raw cuts, no
          restocks.
        </p>
      </div>

      {/* Filter + Sort Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 40px',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: '72px',
          zIndex: 300,
          background: 'rgba(8,8,8,0.95)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Filter Tabs */}
        <div style={{display: 'flex', gap: '4px', flexWrap: 'wrap'}}>
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTag(tab.key)}
              style={
                {
                  border: `1px solid ${activeTag === tab.key ? 'var(--accent)' : 'var(--border)'}`,
                  color:
                    activeTag === tab.key ? 'var(--accent)' : 'var(--fg-muted)',
                  background:
                    activeTag === tab.key ? 'rgba(232,255,0,0.05)' : 'none',
                  padding: '7px 18px',
                  fontFamily: 'DM Mono',
                  fontSize: '0.65rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                } as React.CSSProperties
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right controls */}
        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
          <select
            value={activeSort}
            onChange={(e) => setActiveSort(e.target.value as SortKey)}
            style={{
              background: 'none',
              border: '1px solid var(--border)',
              color: 'var(--fg-muted)',
              padding: '7px 14px',
              fontFamily: 'DM Mono',
              fontSize: '0.65rem',
              letterSpacing: '0.08em',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: Low → High</option>
            <option value="price-high">Price: High → Low</option>
            <option value="newest">Newest</option>
          </select>

          {/* Grid toggle */}
          <div style={{display: 'flex', gap: '2px'}}>
            {([2, 3, 4] as GridCols[]).map((n) => (
              <button
                key={n}
                onClick={() => setGridCols(n)}
                title={`${n} columns`}
                style={{
                  width: '32px',
                  height: '32px',
                  background: 'none',
                  border: `1px solid ${gridCols === n ? 'var(--accent)' : 'var(--border)'}`,
                  color: gridCols === n ? 'var(--accent)' : 'var(--fg-muted)',
                  cursor: 'pointer',
                  fontSize: '0.6rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
              >
                {'▪'.repeat(n)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results meta */}
      <div
        style={{padding: '16px 40px', borderBottom: '1px solid var(--border)'}}
      >
        <span
          style={{
            fontFamily: 'DM Mono',
            fontSize: '0.65rem',
            letterSpacing: '0.1em',
            color: 'var(--fg-muted)',
          }}
        >
          Showing {filteredProducts.length} product
          {filteredProducts.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div style={{padding: '80px 40px', textAlign: 'center'}}>
          <p
            style={{
              fontFamily: 'DM Mono',
              fontSize: '0.8rem',
              color: 'var(--fg-muted)',
            }}
          >
            No products match this filter.
          </p>
        </div>
      ) : (
        <div style={gridStyle}>
          {filteredProducts.map((product: any, i: number) => (
            <CollectionProductCard
              key={product.id}
              product={product}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CollectionProductCard({
  product,
  index,
}: {
  product: any;
  index: number;
}) {
  const firstVariant = product.variants?.nodes?.[0];
  const isAvailable = product.availableForSale;
  const img = product.featuredImage;
  const price = product.priceRange.minVariantPrice;

  return (
    <div
      className="product-card"
      style={{position: 'relative', overflow: 'hidden', cursor: 'pointer'}}
    >
      <Link
        to={`/products/${product.handle}`}
        style={{display: 'block', textDecoration: 'none'}}
      >
        <div
          style={{
            position: 'relative',
            aspectRatio: '3/4',
            overflow: 'hidden',
            background: 'var(--card)',
          }}
        >
          {img ? (
            <Image
              data={img}
              alt={img.altText || product.title}
              loading={index < 6 ? 'eager' : 'lazy'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'saturate(0.25) contrast(1.1)',
                transition:
                  'transform 0.6s cubic-bezier(.25,.46,.45,.94), filter 0.3s',
              }}
              className="collection-card-img"
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(135deg,#141414,#1c1c1c)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: 'Bebas Neue',
                  fontSize: '3rem',
                  color: '#1e1e1e',
                }}
              >
                {product.title}
              </span>
            </div>
          )}
          {/* Gradient overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to top, rgba(8,8,8,.85) 0%, transparent 55%)',
              zIndex: 1,
            }}
          />
          {/* Badges */}
          {!isAvailable && (
            <div
              style={{
                position: 'absolute',
                top: '14px',
                left: '14px',
                zIndex: 2,
                background: 'var(--border)',
                color: 'var(--fg-muted)',
                fontFamily: 'DM Mono',
                fontSize: '9px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                padding: '4px 10px',
              }}
            >
              Sold Out
            </div>
          )}
          {isAvailable && product.tags?.includes('new') && (
            <div
              style={{
                position: 'absolute',
                top: '14px',
                left: '14px',
                zIndex: 2,
                background: 'var(--accent)',
                color: '#000',
                fontFamily: 'DM Mono',
                fontSize: '9px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                padding: '4px 10px',
              }}
            >
              New
            </div>
          )}

          {/* Hover product info */}
          <div
            className="collection-card-info"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 2,
              padding: '20px',
              transform: 'translateY(52px)',
              transition: 'transform 0.35s cubic-bezier(.25,.46,.45,.94)',
            }}
          >
            <div
              style={{
                fontFamily: 'Bebas Neue',
                fontSize: '1.2rem',
                letterSpacing: '0.08em',
                color: 'var(--fg)',
                marginBottom: '4px',
              }}
            >
              {product.title}
            </div>
            <div
              style={{
                fontFamily: 'DM Mono',
                fontSize: '0.7rem',
                color: 'var(--fg-muted)',
                marginBottom: '10px',
              }}
            >
              <Money data={price} />
            </div>
          </div>
        </div>
      </Link>

      {/* Add to Cart (outside link) */}
      {isAvailable && firstVariant && (
        <div
          className="collection-card-atc"
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            right: '20px',
            zIndex: 3,
            opacity: 0,
            transform: 'translateY(6px)',
            transition: 'opacity 0.25s 0.05s, transform 0.25s 0.05s',
          }}
        >
          <AddToCartButton
            disabled={!isAvailable}
            lines={[{merchandiseId: firstVariant.id, quantity: 1}]}
            style={{
              width: '100%',
              background: 'var(--accent)',
              color: '#000',
              border: 'none',
              padding: '10px 0',
              fontFamily: 'DM Mono',
              fontSize: '0.65rem',
              fontWeight: 500,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Add to Bag
          </AddToCartButton>
        </div>
      )}

      <style>{`
        .product-card:hover .collection-card-img { transform: scale(1.05); filter: saturate(.55) contrast(1.1) !important; }
        .product-card:hover .collection-card-info { transform: translateY(0) !important; }
        .product-card:hover .collection-card-atc { opacity: 1 !important; transform: translateY(0) !important; }
      `}</style>
    </div>
  );
}

const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    products(first: $first, last: $last, before: $startCursor, after: $endCursor) {
      nodes {
        id
        handle
        title
        availableForSale
        tags
        featuredImage {
          id
          altText
          url
          width
          height
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        variants(first: 1) {
          nodes {
            id
            title
            availableForSale
          }
        }
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
` as const;
