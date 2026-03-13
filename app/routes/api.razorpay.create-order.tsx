import type {ActionFunctionArgs} from 'react-router';

/**
 * Resource route: POST /api/razorpay/create-order
 *
 * Creates a Razorpay order server-side and returns the orderId.
 * The client uses the orderId to open the Razorpay checkout modal.
 *
 * SECURITY: Razorpay keys never leave the server.
 */
export async function action({request, context}: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return Response.json({error: 'Method not allowed'}, {status: 405});
  }

  const {env} = context;

  if (!env.PRIVATE_RAZORPAY_KEY_ID || env.PRIVATE_RAZORPAY_KEY_ID.includes('YOUR_')) {
    return Response.json(
      {error: 'Razorpay not configured. Add PRIVATE_RAZORPAY_KEY_ID to .env'},
      {status: 500},
    );
  }

  try {
    const body = await request.json() as {amount: number; receipt: string};
    const {amount, receipt} = body;

    if (!amount || amount < 100) {
      return Response.json({error: 'Invalid amount. Minimum ₹1 (100 paise)'}, {status: 400});
    }

    // Create Razorpay order via their REST API
    // (We call their API directly instead of using the SDK to avoid Node.js-only dependencies)
    const auth = btoa(`${env.PRIVATE_RAZORPAY_KEY_ID}:${env.PRIVATE_RAZORPAY_KEY_SECRET}`);
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        amount: Math.round(amount), // amount in paise
        currency: 'INR',
        receipt: receipt || `unp_${Date.now()}`,
      }),
    });

    if (!rzpResponse.ok) {
      const error = await rzpResponse.text();
      throw new Error(`Razorpay error: ${error}`);
    }

    const rzpOrder = await rzpResponse.json() as {
      id: string;
      amount: number;
      currency: string;
    };

    return Response.json({
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
    });
  } catch (error) {
    console.error('[Razorpay] create-order error:', error);
    return Response.json(
      {error: 'Failed to create payment order. Please try again.'},
      {status: 500},
    );
  }
}

// No loader — this is POST-only
export function loader() {
  return Response.json({error: 'Not found'}, {status: 404});
}
