/**
 * Shopify Admin API helpers — SERVER ONLY.
 * Never import this from client-side code.
 * Used to create orders after Razorpay payment verification.
 */

interface CartItem {
  variantId: string; // Shopify GID: gid://shopify/ProductVariant/12345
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

interface CreateOrderPayload {
  cart: {items: CartItem[]};
  customer: CustomerDetails;
  paymentId: string;
  razorpayOrderId: string;
  discount?: number; // Amount in rupees
}

/**
 * Creates a Shopify order via the Admin REST API.
 * Called after Razorpay payment is verified.
 * Sets financial_status to 'paid' since Razorpay already collected funds.
 */
export async function createShopifyOrder(
  payload: CreateOrderPayload,
  env: Env,
): Promise<{id: number; name: string; order_number: number}> {
  const {cart, customer, paymentId, razorpayOrderId, discount} = payload;
  const apiVersion = '2024-10';

  const lineItems = cart.items.map((item) => ({
    // Shopify Admin API needs numeric variant ID, not GID
    variant_id: extractNumericId(item.variantId),
    quantity: item.quantity,
  }));

  const orderTotal = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shippingCost = orderTotal >= 2000 ? 0 : 99;

  const orderBody = {
    order: {
      line_items: lineItems,
      customer: {
        first_name: customer.firstName,
        last_name: customer.lastName,
        email: customer.email,
        phone: customer.phone,
      },
      shipping_address: {
        first_name: customer.firstName,
        last_name: customer.lastName,
        address1: customer.address,
        address2: customer.area,
        city: customer.city,
        province: customer.state,
        zip: customer.pincode,
        country_code: 'IN',
        phone: customer.phone,
      },
      financial_status: 'paid', // Razorpay already collected the payment
      fulfillment_status: null,
      send_receipt: true,
      send_fulfillment_receipt: true,
      // Shipping line
      shipping_lines: [
        {
          price: String(shippingCost),
          code: shippingCost === 0 ? 'Free Shipping' : 'Standard',
          title: shippingCost === 0 ? 'Free Shipping' : 'Standard Shipping',
        },
      ],
      // Discount if applied
      ...(discount && discount > 0
        ? {
            discount_codes: [
              {
                code: 'UNPLANNED10',
                amount: String(discount),
                type: 'fixed_amount',
              },
            ],
          }
        : {}),
      // Tag with Razorpay payment reference
      tags: `razorpay,online_payment`,
      note_attributes: [
        {name: 'razorpay_payment_id', value: paymentId},
        {name: 'razorpay_order_id', value: razorpayOrderId},
        {name: 'payment_method', value: 'Razorpay'},
      ],
      // Source name helps identify orders from your headless frontend
      source_name: 'unplanned-headless',
    },
  };

  const response = await fetch(
    `https://${env.PUBLIC_STORE_DOMAIN}/admin/api/${apiVersion}/orders.json`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': env.PRIVATE_SHOPIFY_ADMIN_ACCESS_TOKEN,
      },
      body: JSON.stringify(orderBody),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Shopify order creation failed: ${response.status} — ${errorText}`);
  }

  const data = (await response.json()) as {
    order: {id: number; name: string; order_number: number};
  };

  return data.order;
}

/**
 * Converts a Shopify GID to a numeric ID.
 * "gid://shopify/ProductVariant/12345" → 12345
 */
function extractNumericId(gid: string): number {
  const parts = gid.split('/');
  return Number(parts[parts.length - 1]);
}
