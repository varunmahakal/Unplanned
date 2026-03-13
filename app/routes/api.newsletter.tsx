import type {ActionFunctionArgs} from 'react-router';

/**
 * Resource route: POST /api/newsletter
 * Subscribes an email to Klaviyo marketing list.
 */
export async function action({request, context}: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return Response.json({error: 'Method not allowed'}, {status: 405});
  }

  const {env} = context;

  try {
    const body = await request.json() as {email?: string; firstName?: string};
    const {email, firstName = ''} = body;

    if (!email || !email.includes('@')) {
      return Response.json({error: 'Valid email address is required'}, {status: 400});
    }

    // Subscribe to Klaviyo list
    if (
      env.PRIVATE_KLAVIYO_API_KEY &&
      !env.PRIVATE_KLAVIYO_API_KEY.includes('YOUR_') &&
      env.PRIVATE_KLAVIYO_LIST_ID &&
      !env.PRIVATE_KLAVIYO_LIST_ID.includes('YOUR_')
    ) {
      // Klaviyo v3 API: create/update profile and add to list
      const profileRes = await fetch('https://a.klaviyo.com/api/profile-import/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          revision: '2024-02-15',
          Authorization: `Klaviyo-API-Key ${env.PRIVATE_KLAVIYO_API_KEY}`,
        },
        body: JSON.stringify({
          data: {
            type: 'profile-import',
            attributes: {
              email,
              first_name: firstName,
              properties: {
                source: 'UNPLANNED Website Newsletter',
                subscribed_at: new Date().toISOString(),
              },
            },
            relationships: {
              lists: {
                data: [{type: 'list', id: env.PRIVATE_KLAVIYO_LIST_ID}],
              },
            },
          },
        }),
      });

      if (!profileRes.ok && profileRes.status !== 200 && profileRes.status !== 201) {
        const errText = await profileRes.text();
        console.error('[Newsletter] Klaviyo error:', errText);
        // Don't fail the request — just log and continue
      } else {
        console.info(`[Newsletter] Subscribed ${email} to Klaviyo list`);
      }
    } else {
      // Dev mode
      console.info('[Newsletter] Dev mode — would subscribe:', {email, firstName});
    }

    return Response.json({success: true});
  } catch (error) {
    console.error('[Newsletter] Error:', error);
    return Response.json({error: 'Failed to subscribe. Please try again.'}, {status: 500});
  }
}

export function loader() {
  return Response.json({error: 'Not found'}, {status: 404});
}
