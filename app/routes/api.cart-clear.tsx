import type {Route} from './+types/api.cart-clear';

/**
 * POST /api/cart-clear
 * Removes all line items from the current Hydrogen server cart.
 * Called after a successful Razorpay payment before redirecting to /order-success.
 */
export async function action({context}: Route.ActionArgs) {
  try {
    const cart = await context.cart.get();
    const lineIds = (cart?.lines?.nodes ?? []).map((l: any) => l.id as string);

    if (lineIds.length > 0) {
      await context.cart.removeLines(lineIds);
    }

    return Response.json({success: true, removed: lineIds.length});
  } catch (error) {
    console.error('[api.cart-clear] Failed to clear cart:', error);
    return Response.json({success: false, error: 'Failed to clear cart'}, {status: 500});
  }
}

// No loader — this is an action-only resource route
export async function loader() {
  return Response.json({error: 'Method not allowed'}, {status: 405});
}
