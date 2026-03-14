import {useState, useEffect, useCallback} from 'react';
import {useLoaderData, Link} from 'react-router';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
  Image,
  Money,
} from '@shopify/hydrogen';
import {AddToCartButton} from '~/components/AddToCartButton';
import type {Route} from './+types/products.$handle';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

export const meta: Route.MetaFunction = ({data}) => {
  if (!data?.product) return [{title: 'Product Not Found | UNPLANNED'}];
  const product = data.product;
  return [
    {title: `${product.title} — UNPLANNED`},
    {name: 'description', content: product.seo?.description || product.description?.slice(0, 160) || ''},
    {rel: 'canonical', href: `/products/${product.handle}`},
    {property: 'og:title', content: `${product.title} — UNPLANNED`},
    {property: 'og:type', content: 'product'},
    {property: 'og:image', content: product.featuredImage?.url || ''},
  ];
};

export async function loader({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) throw new Error('Expected product handle to be defined');

  const {product} = await storefront.query(PRODUCT_QUERY, {
    variables: {handle, selectedOptions: getSelectedProductOptions(request)},
  });

  if (!product?.id) throw new Response(null, {status: 404});
  redirectIfHandleIsLocalized(request, {handle, data: product});
  return {product};
}

export default function ProductPage() {
  const {product} = useLoaderData<typeof loader>();

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const images = product.images?.nodes ?? [];
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<string | null>('description');
  const isAvailable = selectedVariant?.availableForSale ?? false;

  // GA4: fire view_item whenever the selected variant changes
  useEffect(() => {
    if (typeof window === 'undefined' || !(window as any).dataLayer) return;
    (window as any).dataLayer.push({
      event: 'view_item',
      ecommerce: {
        currency: selectedVariant?.price?.currencyCode || 'INR',
        value: parseFloat(selectedVariant?.price?.amount || '0'),
        items: [{
          item_id: product.id,
          item_name: product.title,
          item_variant: selectedVariant?.title,
          price: parseFloat(selectedVariant?.price?.amount || '0'),
          quantity: 1,
        }],
      },
    });
  }, [selectedVariant?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // GA4: add_to_cart handler
  const handleAddToCart = useCallback(() => {
    if (typeof window === 'undefined' || !(window as any).dataLayer) return;
    (window as any).dataLayer.push({
      event: 'add_to_cart',
      ecommerce: {
        currency: selectedVariant?.price?.currencyCode || 'INR',
        value: parseFloat(selectedVariant?.price?.amount || '0'),
        items: [{
          item_id: product.id,
          item_name: product.title,
          item_variant: selectedVariant?.title,
          price: parseFloat(selectedVariant?.price?.amount || '0'),
          quantity: 1,
        }],
      },
    });
  }, [product.id, product.title, selectedVariant?.id, selectedVariant?.price, selectedVariant?.title]);

  // Show featured image + additional images
  const allImages = images.length > 0 ? images : (selectedVariant?.image ? [selectedVariant.image] : []);
  const activeImage = allImages[activeImgIdx] ?? selectedVariant?.image;

  return (
    <div style={{maxWidth: '1200px', margin: '0 auto', padding: '60px 40px 120px'}}>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 440px', gap: '60px', alignItems: 'start'}}>

        {/* ── LEFT: Gallery ── */}
        <div>
          {/* Main Image */}
          <div style={{position: 'relative', aspectRatio: '4/5', overflow: 'hidden', background: 'var(--card)', marginBottom: '8px'}}>
            {activeImage ? (
              <Image
                data={activeImage}
                alt={activeImage.altText || product.title}
                loading="eager"
                style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.3) contrast(1.1)', transition: 'filter 0.3s'}}
              />
            ) : (
              <div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg,#141414,#1c1c1c)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <span style={{fontFamily: 'Bebas Neue', fontSize: '4rem', color: '#1e1e1e'}}>{product.title}</span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {allImages.length > 1 && (
            <div style={{display: 'flex', gap: '4px', overflowX: 'auto'}}>
              {allImages.map((img: any, i: number) => (
                <button
                  key={img.id || i}
                  onClick={() => setActiveImgIdx(i)}
                  style={{
                    width: '72px', height: '90px', flexShrink: 0, overflow: 'hidden',
                    border: `1px solid ${activeImgIdx === i ? 'var(--accent)' : 'var(--border)'}`,
                    background: 'none', padding: 0, cursor: 'pointer',
                  }}
                >
                  <Image
                    data={img}
                    alt={img.altText || ''}
                    style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.3) contrast(1.1)'}}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: Product Info ── */}
        <div style={{position: 'sticky', top: '100px'}}>
          {/* Breadcrumb */}
          <div style={{fontFamily: 'DM Mono', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '20px'}}>
            <Link to="/collections/all" style={{color: 'var(--fg-muted)', textDecoration: 'none'}}>All</Link>
            {' / '}
            <span style={{color: 'var(--fg)'}}>
              {product.title}
            </span>
          </div>

          {/* Title + Price */}
          <h1 style={{fontFamily: 'Bebas Neue', fontSize: '2.2rem', letterSpacing: '0.05em', color: 'var(--fg)', lineHeight: 0.95, marginBottom: '16px'}}>
            {product.title}
          </h1>

          <div style={{fontFamily: 'Bebas Neue', fontSize: '1.6rem', color: 'var(--fg)', letterSpacing: '0.03em', marginBottom: '8px', display: 'flex', alignItems: 'baseline', gap: '12px'}}>
            <Money data={selectedVariant?.price} />
            {selectedVariant?.compareAtPrice && (
              <span style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: 'var(--fg-muted)', textDecoration: 'line-through'}}>
                <Money data={selectedVariant.compareAtPrice} />
              </span>
            )}
          </div>

          {/* Stock status */}
          <div style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: isAvailable ? 'var(--accent)' : '#ff4444', marginBottom: '28px'}}>
            {isAvailable ? '● In Stock' : '○ Sold Out'}
          </div>

          {/* Product Options (Size, Color, etc.) */}
          {productOptions.map((option) => (
            <div key={option.name} style={{marginBottom: '24px'}}>
              <div style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '10px'}}>
                {option.name}
                {option.name.toLowerCase() === 'size' && (
                  <button
                    style={{background: 'none', border: 'none', color: 'var(--accent)', fontFamily: 'DM Mono', fontSize: '0.6rem', letterSpacing: '0.1em', cursor: 'pointer', marginLeft: '12px', textDecoration: 'underline'}}
                    onClick={() => {/* TODO: open size guide modal */}}
                  >
                    Size Guide
                  </button>
                )}
              </div>

              {option.name.toLowerCase() === 'color' ? (
                // Color swatches
                <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                  {option.optionValues.map((value) => {
                    const isSelected = selectedVariant?.selectedOptions?.some(
                      (o: any) => o.name === option.name && o.value === value.name,
                    );
                    const isUnavailable = !value.firstSelectableVariant?.availableForSale;
                    return (
                      <Link
                        key={value.name}
                        to={value.firstSelectableVariant ? `/products/${product.handle}?${new URLSearchParams(value.firstSelectableVariant.selectedOptions.map((o: any) => [o.name, o.value]))}` : '#'}
                        style={{
                          width: '32px', height: '32px', borderRadius: '50%',
                          background: value.swatch?.color || '#666',
                          border: `2px solid ${isSelected ? 'var(--accent)' : 'transparent'}`,
                          outline: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                          outlineOffset: '2px',
                          cursor: isUnavailable ? 'not-allowed' : 'pointer',
                          opacity: isUnavailable ? 0.3 : 1,
                          textDecoration: 'none',
                          display: 'block',
                        }}
                        title={value.name}
                      />
                    );
                  })}
                </div>
              ) : (
                // Size buttons
                <div style={{display: 'flex', gap: '4px', flexWrap: 'wrap'}}>
                  {option.optionValues.map((value) => {
                    const isSelected = selectedVariant?.selectedOptions?.some(
                      (o: any) => o.name === option.name && o.value === value.name,
                    );
                    const isUnavailable = !value.firstSelectableVariant?.availableForSale;
                    return (
                      <Link
                        key={value.name}
                        to={value.firstSelectableVariant ? `/products/${product.handle}?${new URLSearchParams(value.firstSelectableVariant.selectedOptions.map((o: any) => [o.name, o.value]))}` : '#'}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: '44px', height: '44px',
                          border: `1px solid ${isSelected ? 'var(--accent)' : isUnavailable ? '#1a1a1a' : 'var(--border)'}`,
                          background: isSelected ? 'rgba(232,255,0,0.08)' : 'none',
                          color: isSelected ? 'var(--accent)' : isUnavailable ? 'var(--fg-muted)' : 'var(--fg)',
                          fontFamily: 'DM Mono', fontSize: '0.7rem',
                          textDecoration: isUnavailable ? 'line-through' : 'none',
                          opacity: isUnavailable ? 0.4 : 1,
                          cursor: isUnavailable ? 'not-allowed' : 'pointer',
                          transition: 'all 0.15s',
                          letterSpacing: '0.05em',
                        }}
                        title={isUnavailable ? `${value.name} — Sold Out` : value.name}
                      >
                        {value.name}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {/* Add to Cart */}
          <div style={{marginBottom: '28px'}}>
            <AddToCartButton
              disabled={!isAvailable}
              lines={isAvailable ? [{merchandiseId: selectedVariant.id, quantity: 1}] : []}
              onClick={handleAddToCart}
              style={{
                width: '100%', background: isAvailable ? 'var(--accent)' : 'var(--border)',
                color: isAvailable ? '#000' : 'var(--fg-muted)',
                border: 'none', padding: '16px 32px',
                fontFamily: 'DM Mono', fontSize: '0.8rem', fontWeight: 500,
                letterSpacing: '0.15em', textTransform: 'uppercase',
                cursor: isAvailable ? 'pointer' : 'not-allowed',
                transition: 'background 0.2s',
              }}
            >
              {isAvailable ? 'Add to Bag' : 'Sold Out'}
            </AddToCartButton>
          </div>

          {/* Shipping note */}
          <div style={{fontFamily: 'DM Mono', fontSize: '0.65rem', color: 'var(--fg-muted)', letterSpacing: '0.05em', marginBottom: '32px', display: 'flex', gap: '6px', alignItems: 'center'}}>
            <span style={{color: 'var(--accent)'}}>✓</span>
            Free shipping on orders above ₹2,000 · <Link to="/returns" style={{color: 'var(--accent)', textDecoration: 'none'}}>7-day returns</Link>
          </div>

          {/* Accordions */}
          <div>
            <ProductAccordion
              id="description"
              title="Description"
              open={openAccordion === 'description'}
              onToggle={id => setOpenAccordion(prev => prev === id ? null : id)}
            >
              <div
                style={{fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 1.9}}
                dangerouslySetInnerHTML={{__html: product.descriptionHtml || product.description || 'No description available.'}}
              />
            </ProductAccordion>

            {product.fabricWeight && (
              <ProductAccordion
                id="details"
                title="Product Details"
                open={openAccordion === 'details'}
                onToggle={id => setOpenAccordion(prev => prev === id ? null : id)}
              >
                <ul style={{listStyle: 'none', padding: 0, margin: 0, fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 2}}>
                  {product.fabricWeight?.value && <li>Fabric Weight: {product.fabricWeight.value}</li>}
                  {product.fitType?.value && <li>Fit: {product.fitType.value}</li>}
                  <li>Vendor: {product.vendor}</li>
                  <li>SKU: {selectedVariant?.sku || '—'}</li>
                </ul>
              </ProductAccordion>
            )}

            <ProductAccordion
              id="care"
              title="Care Instructions"
              open={openAccordion === 'care'}
              onToggle={id => setOpenAccordion(prev => prev === id ? null : id)}
            >
              {product.careInstructions?.value ? (
                <p style={{fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 1.9}}>
                  {product.careInstructions.value}
                </p>
              ) : (
                <ul style={{listStyle: 'none', padding: 0, margin: 0, fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 2}}>
                  <li>Machine wash cold, gentle cycle</li>
                  <li>Do not bleach</li>
                  <li>Tumble dry low or hang dry</li>
                  <li>Do not iron on print</li>
                </ul>
              )}
            </ProductAccordion>

            <ProductAccordion
              id="shipping"
              title="Shipping & Returns"
              open={openAccordion === 'shipping'}
              onToggle={id => setOpenAccordion(prev => prev === id ? null : id)}
            >
              <ul style={{listStyle: 'none', padding: 0, margin: 0, fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 2}}>
                <li>Standard delivery: 2–3 business days</li>
                <li>Express delivery: Next business day (₹199)</li>
                <li>Free shipping on orders ≥ ₹2,000</li>
                <li>7-day returns on unworn, unaltered items</li>
              </ul>
            </ProductAccordion>
          </div>
        </div>
      </div>

      <Analytics.ProductView
        data={{
          products: [{
            id: product.id,
            title: product.title,
            price: selectedVariant?.price.amount || '0',
            vendor: product.vendor,
            variantId: selectedVariant?.id || '',
            variantTitle: selectedVariant?.title || '',
            quantity: 1,
          }],
        }}
      />
    </div>
  );
}

function ProductAccordion({id, title, open, onToggle, children}: {
  id: string; title: string; open: boolean;
  onToggle: (id: string) => void; children: React.ReactNode;
}) {
  return (
    <div style={{borderTop: '1px solid var(--border)'}}>
      <button
        onClick={() => onToggle(id)}
        style={{
          width: '100%', background: 'none', border: 'none',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '14px 0', cursor: 'pointer',
        }}
      >
        <span style={{fontFamily: 'DM Mono', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg)'}}>
          {title}
        </span>
        <span style={{color: 'var(--accent)', fontSize: '1rem', fontFamily: 'DM Mono', transform: open ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0}}>
          +
        </span>
      </button>
      {open && (
        <div style={{paddingBottom: '20px'}}>
          {children}
        </div>
      )}
    </div>
  );
}

// ── GraphQL ───────────────────────────────────────────────────────────────
const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariantFull on ProductVariant {
    availableForSale
    compareAtPrice { amount currencyCode }
    id
    image { __typename id url altText width height }
    price { amount currencyCode }
    product { title handle }
    selectedOptions { name value }
    sku
    title
    unitPrice { amount currencyCode }
  }
` as const;

const PRODUCT_QUERY = `#graphql
  query ProductUnplanned(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      title
      vendor
      handle
      descriptionHtml
      description
      encodedVariantExistence
      encodedVariantAvailability
      tags
      seo { description title }
      featuredImage { id url altText width height }
      images(first: 8) {
        nodes { id url altText width height }
      }
      fabricWeight: metafield(namespace: "custom", key: "fabric_weight") { value }
      fitType: metafield(namespace: "custom", key: "fit_type") { value }
      careInstructions: metafield(namespace: "custom", key: "care_instructions") { value }
      options {
        name
        optionValues {
          name
          firstSelectableVariant { ...ProductVariantFull }
          swatch { color image { previewImage { url } } }
        }
      }
      selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
        ...ProductVariantFull
      }
      adjacentVariants(selectedOptions: $selectedOptions) {
        ...ProductVariantFull
      }
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;
