import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from 'react-router';
import type {Route} from './+types/root';
import favicon from '~/assets/favicon.svg';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import resetStyles from '~/styles/reset.css?url';
import appStyles from '~/styles/app.css?url';
import {PageLayout} from './components/PageLayout';
import {CustomCursor} from './components/ui/CustomCursor';
import {CookieConsent} from './components/ui/CookieConsent';
import {WhatsAppButton} from './components/ui/WhatsAppButton';

export type RootLoader = typeof loader;

export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  if (formMethod && formMethod !== 'GET') return true;
  if (currentUrl.toString() === nextUrl.toString()) return true;
  return false;
};

export function links() {
  return [
    // ── Reset + app styles (must come first so design tokens are defined) ──
    {rel: 'stylesheet', href: resetStyles},
    {rel: 'stylesheet', href: appStyles},
    // Shopify CDN preconnect
    {rel: 'preconnect', href: 'https://cdn.shopify.com'},
    {rel: 'preconnect', href: 'https://shop.app'},
    // Google Fonts preconnect
    {rel: 'preconnect', href: 'https://fonts.googleapis.com'},
    {rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' as const},
    // Load Lora + Poppins from Google Fonts — aligned with brand identity v1
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Poppins:wght@300;400;500;600&display=swap',
    },
    {rel: 'icon', type: 'image/svg+xml', href: favicon},
  ];
}

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  const {storefront, env} = args.context;

  return {
    ...deferredData,
    ...criticalData,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    gtmId: env.PUBLIC_GTM_ID,
    whatsappNumber: env.PUBLIC_WHATSAPP_NUMBER,
    publicEnv: {
      PUBLIC_RAZORPAY_KEY_ID: env.PUBLIC_RAZORPAY_KEY_ID ?? '',
    },
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

async function loadCriticalData({context}: Route.LoaderArgs) {
  const {storefront} = context;
  const [header] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {headerMenuHandle: 'main-menu'},
    }),
  ]);
  return {header};
}

function loadDeferredData({context}: Route.LoaderArgs) {
  const {storefront, customerAccount, cart} = context;
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {footerMenuHandle: 'footer'},
    })
    .catch((error: Error) => {
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();
  const data = useRouteLoaderData<RootLoader>('root');
  const gtmId = data?.gtmId;
  const publicEnv = data?.publicEnv;

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <Meta />
        <Links />
        {/* Public env vars exposed to client JS */}
        {publicEnv && (
          <script
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `window.__ENV = ${JSON.stringify(publicEnv)};`,
            }}
          />
        )}
        {/* GTM — injected only after cookie consent via CookieConsent component */}
        {gtmId && (
          <script
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `
                window._gtmId = "${gtmId}";
                window.dataLayer = window.dataLayer || [];
              `,
            }}
          />
        )}
      </head>
      <body>
        {/* GTM noscript fallback */}
        {gtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{display: 'none', visibility: 'hidden'}}
            />
          </noscript>
        )}

        {/* Custom cursor — hidden on touch devices via CSS */}
        <CustomCursor />

        {children}

        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  const data = useRouteLoaderData<RootLoader>('root');

  if (!data) {
    return <Outlet />;
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
      {/* Floating helpers — rendered outside PageLayout so they're always on top */}
      <WhatsAppButton phoneNumber={data.whatsappNumber} />
      <CookieConsent gtmId={data.gtmId} />
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div style={{padding: '2rem', textAlign: 'center', color: '#D4C4A0', background: '#1D3D2F', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <h1 style={{fontFamily: 'Lora, Georgia, serif', fontSize: '4rem', fontWeight: 400, letterSpacing: '0.05em', color: '#D4C4A0'}}>{errorStatus}</h1>
      <p style={{fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.8rem', fontWeight: 300, color: '#8a7e68', marginTop: '1rem'}}>{errorMessage}</p>
      <a href="/" style={{marginTop: '2rem', color: '#D4C4A0', textDecoration: 'underline', fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.7rem', letterSpacing: '0.1em'}}>← GO HOME</a>
    </div>
  );
}
