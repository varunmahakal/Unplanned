/// <reference types="vite/client" />
/// <reference types="react-router" />
/// <reference types="@shopify/oxygen-workers-types" />
/// <reference types="@shopify/hydrogen/react-router-types" />

import '@total-typescript/ts-reset';

declare global {
  interface Env {
    PUBLIC_STORE_DOMAIN: string;
    PUBLIC_STOREFRONT_API_TOKEN: string;
    PUBLIC_STOREFRONT_API_VERSION: string;
    PUBLIC_STOREFRONT_ID: string;
    PUBLIC_CHECKOUT_DOMAIN: string;
    PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID: string;
    PUBLIC_CUSTOMER_ACCOUNT_API_URL: string;
    SESSION_SECRET: string;
    PRIVATE_SHOPIFY_ADMIN_ACCESS_TOKEN: string;
    PRIVATE_RAZORPAY_KEY_ID: string;
    PRIVATE_RAZORPAY_KEY_SECRET: string;
    PUBLIC_RAZORPAY_KEY_ID: string;
    PRIVATE_RESEND_API_KEY: string;
    PRIVATE_RESEND_FROM_EMAIL: string;
    PRIVATE_KLAVIYO_API_KEY: string;
    PRIVATE_KLAVIYO_LIST_ID: string;
    PUBLIC_GTM_ID: string;
    PUBLIC_GA4_ID: string;
    PUBLIC_WHATSAPP_NUMBER: string;
    PUBLIC_SITE_URL: string;
  }
}
