import {useState, useEffect} from 'react';

const CONSENT_KEY = 'unplanned_cookie_consent';

/**
 * Cookie Consent Banner — DPDP Act compliance.
 * GTM is loaded ONLY after user accepts.
 * Preference is stored in localStorage.
 */
export function CookieConsent({gtmId}: {gtmId?: string}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Don't show if already decided
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) {
      // Small delay so it doesn't flash on first paint
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
    // If previously accepted, load GTM now
    if (stored === 'accepted' && gtmId) {
      loadGTM(gtmId);
    }
  }, [gtmId]);

  function handleAccept() {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setVisible(false);
    if (gtmId) loadGTM(gtmId);
  }

  function handleDecline() {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label="Cookie consent">
      <p>
        We use cookies to improve your experience and analyse site traffic.
        By clicking "Accept", you agree to our{' '}
        <a href="/privacy-policy" style={{color: 'var(--accent)', textDecoration: 'underline'}}>
          Privacy Policy
        </a>
        .
      </p>
      <div className="cookie-banner-btns">
        <button className="btn-outline" onClick={handleDecline} style={{padding: '10px 20px', fontSize: '0.7rem'}}>
          Decline
        </button>
        <button
          className="btn-accent"
          onClick={handleAccept}
          style={{padding: '10px 20px', fontSize: '0.75rem', width: 'auto'}}
        >
          Accept All
        </button>
      </div>
    </div>
  );
}

function loadGTM(gtmId: string) {
  if (typeof window === 'undefined' || document.querySelector(`script[src*="${gtmId}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
  document.head.appendChild(script);
}

// Extend Window interface
declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}
