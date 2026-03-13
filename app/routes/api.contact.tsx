import type {ActionFunctionArgs} from 'react-router';

/**
 * Resource route: POST /api/contact
 * Sends contact form submissions via Resend.
 */
export async function action({request, context}: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return Response.json({error: 'Method not allowed'}, {status: 405});
  }

  const {env} = context;

  try {
    const formData = await request.formData();
    const firstName = String(formData.get('firstName') || '');
    const lastName = String(formData.get('lastName') || '');
    const email = String(formData.get('email') || '');
    const subject = String(formData.get('subject') || 'Contact Form');
    const message = String(formData.get('message') || '');
    const orderId = String(formData.get('orderId') || '');

    if (!email || !message) {
      return Response.json({error: 'Email and message are required'}, {status: 400});
    }

    // Send via Resend
    if (env.PRIVATE_RESEND_API_KEY && !env.PRIVATE_RESEND_API_KEY.includes('YOUR_')) {
      const resendResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.PRIVATE_RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: env.PRIVATE_RESEND_FROM_EMAIL,
          to: ['hello@unplanned.co.in'],
          reply_to: email,
          subject: `[Contact] ${subject} — ${firstName} ${lastName}`,
          html: `
            <div style="font-family: monospace; max-width: 600px;">
              <h2 style="color: #080808;">New Contact Message</h2>
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Name:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${firstName} ${lastName}</td></tr>
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Email:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${email}</td></tr>
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Subject:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${subject}</td></tr>
                ${orderId ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Order ID:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${orderId}</td></tr>` : ''}
                <tr><td style="padding: 8px;" colspan="2"><strong>Message:</strong><br><br>${message.replace(/\n/g, '<br>')}</td></tr>
              </table>
            </div>
          `,
        }),
      });

      if (!resendResponse.ok) {
        const err = await resendResponse.text();
        console.error('[Contact] Resend error:', err);
        // Still return success to the user — don't block submission on email failure
      }
    } else {
      // Dev mode: just log to console
      console.info('[Contact Form] Dev mode — would send:', {firstName, lastName, email, subject, message});
    }

    return Response.json({success: true});
  } catch (error) {
    console.error('[Contact] Error:', error);
    return Response.json({error: 'Failed to send message. Please try again.'}, {status: 500});
  }
}

export function loader() {
  return Response.json({error: 'Not found'}, {status: 404});
}
