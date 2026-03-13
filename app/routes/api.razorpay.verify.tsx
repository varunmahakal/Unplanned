import {createHmac} from 'node:crypto';
import type {ActionFunctionArgs} from 'react-router';
import {createShopifyOrder} from '~/lib/shopify/admin';

interface CartItem {
  variantId: string;
  title: string;
  variantTitle: string;
  price: number;
  quantity: number;
}

interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface VerifyPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  cart: {items: CartItem[]};
  customer: CustomerDetails;
  discount?: number;
}

/**
 * Resource route: POST /api/razorpay/verify
 *
 * 1. Verifies Razorpay HMAC signature (proves payment was not tampered with)
 * 2. On success: creates a Shopify order via Admin API (financial_status: 'paid')
 * 3. Returns the Shopify order name (e.g. "#1001") for the confirmation page
 *
 * SECURITY: Signature verification ensures no fake order creation.
 */
export async function action({request, context}: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return Response.json({error: 'Method not allowed'}, {status: 405});
  }

  const {env} = context;

  try {
    const body = await request.json() as VerifyPayload;
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      cart,
      customer,
      discount,
    } = body;

    // ── Step 1: Verify HMAC signature ──────────────────────────────────────
    // Razorpay signs the payment with: HMAC_SHA256(order_id + "|" + payment_id, key_secret)
    const expectedSignature = createHmac('sha256', env.PRIVATE_RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      console.error('[Razorpay] Signature mismatch — possible payment tampering');
      return Response.json(
        {error: 'Payment verification failed. Please contact support.'},
        {status: 400},
      );
    }

    // ── Step 2: Create Shopify order ───────────────────────────────────────
    const shopifyOrder = await createShopifyOrder(
      {
        cart,
        customer,
        paymentId: razorpay_payment_id,
        razorpayOrderId: razorpay_order_id,
        discount,
      },
      env,
    );

    console.info(`[Order] Created Shopify order ${shopifyOrder.name} for payment ${razorpay_payment_id}`);

    return Response.json({
      success: true,
      orderId: shopifyOrder.name,         // e.g. "#1001"
      orderNumber: shopifyOrder.order_number,
    });
  } catch (error) {
    console.error('[Razorpay] verify error:', error);
    return Response.json(
      {error: 'Order creation failed. Your payment was collected — contact hello@unplanned.co.in with your payment ID.'},
      {status: 500},
    );
  }
}

export function loader() {
  return Response.json({error: 'Not found'}, {status: 404});
}
