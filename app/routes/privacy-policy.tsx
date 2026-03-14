import {useState} from 'react';
import {Link} from 'react-router';
import type {Route} from './+types/privacy-policy';

export const meta: Route.MetaFunction = () => [
  {title: 'Privacy Policy — UNPLANNED'},
  {name: 'description', content: 'Privacy Policy for UNPLANNED streetwear. How we collect, use, and protect your data under the Digital Personal Data Protection Act, 2023.'},
];

const LAST_UPDATED = 'March 2025';

const sections = [
  {id: 'overview', label: 'Overview'},
  {id: 'data-collected', label: 'Data We Collect'},
  {id: 'how-we-use', label: 'How We Use Data'},
  {id: 'sharing', label: 'Third Parties'},
  {id: 'cookies', label: 'Cookies & Analytics'},
  {id: 'your-rights', label: 'Your Rights (DPDP)'},
  {id: 'retention', label: 'Data Retention'},
  {id: 'security', label: 'Security'},
  {id: 'children', label: "Children's Privacy"},
  {id: 'updates', label: 'Policy Updates'},
  {id: 'contact', label: 'Contact'},
];

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState('overview');

  function scrollTo(id: string) {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  return (
    <div style={{maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 120px'}}>
      {/* Page Header */}
      <div style={{marginBottom: '60px', borderBottom: '1px solid var(--border)', paddingBottom: '40px'}}>
        <p style={{fontFamily: 'DM Mono', fontSize: '0.6rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '12px'}}>
          Legal
        </p>
        <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(2.5rem,6vw,5rem)', color: 'var(--fg)', letterSpacing: '0.03em', lineHeight: 0.9, marginBottom: '16px'}}>
          Privacy Policy
        </h1>
        <p style={{fontFamily: 'DM Mono', fontSize: '0.7rem', color: 'var(--fg-muted)', letterSpacing: '0.05em'}}>
          Last updated: {LAST_UPDATED} &nbsp;·&nbsp; Effective for all users of unplanned.co.in
        </p>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '220px 1fr', gap: '60px', alignItems: 'start'}}>
        {/* Sticky Sidebar */}
        <aside style={{position: 'sticky', top: '100px'}}>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.55rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '16px'}}>
            Contents
          </p>
          <nav style={{display: 'flex', flexDirection: 'column', gap: '2px'}}>
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                style={{
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  padding: '8px 12px',
                  fontFamily: 'DM Mono',
                  fontSize: '0.65rem',
                  letterSpacing: '0.05em',
                  color: activeSection === s.id ? 'var(--accent)' : 'var(--fg-muted)',
                  borderLeft: `2px solid ${activeSection === s.id ? 'var(--accent)' : 'transparent'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {s.label}
              </button>
            ))}
          </nav>
          <div style={{marginTop: '32px', padding: '16px', border: '1px solid var(--border)', background: 'var(--card)'}}>
            <p style={{fontFamily: 'DM Mono', fontSize: '0.6rem', color: 'var(--fg-muted)', lineHeight: 1.8}}>
              Questions?<br />
              <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)', textDecoration: 'none'}}>hello@unplanned.co.in</a>
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main style={{display: 'flex', flexDirection: 'column', gap: '48px'}}>
          <PolicySection id="overview" title="1. Overview">
            <p>UNPLANNED ("<strong>we</strong>", "<strong>us</strong>", "<strong>our</strong>") operates the website <strong>unplanned.co.in</strong> and is committed to protecting the personal data of our customers and visitors.</p>
            <p>This Privacy Policy describes what personal data we collect, why we collect it, how we use and share it, and what rights you have over your data. It applies to all interactions with our website and services.</p>
            <p>We comply with the <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong> of India, and other applicable data protection laws.</p>
            <p>By using our website and placing orders, you consent to the practices described in this policy.</p>
          </PolicySection>

          <PolicySection id="data-collected" title="2. Personal Data We Collect">
            <SubHeading>Information you provide directly</SubHeading>
            <DataTable rows={[
              ['Full name', 'Processing your order and shipping'],
              ['Email address', 'Order confirmation, shipping updates, newsletter (if opted in)'],
              ['Phone number', 'Delivery coordination and order support'],
              ['Delivery address', 'Shipping your order'],
              ['Payment information', 'Processed by Razorpay — we do not store card/UPI details'],
            ]} />

            <SubHeading>Information collected automatically</SubHeading>
            <DataTable rows={[
              ['IP address', 'Security, fraud prevention, approximate location'],
              ['Browser and device type', 'Site functionality and analytics'],
              ['Pages visited and time spent', 'Analytics and site improvement'],
              ['Referring URL', 'Marketing attribution'],
              ['Cookie identifiers', 'Session management and analytics (see Cookies section)'],
            ]} />

            <SubHeading>Information from third parties</SubHeading>
            <p>We may receive limited information from payment processors (Razorpay) for fraud prevention and from analytics providers (Google Analytics via GTM). We do not purchase data from third-party data brokers.</p>
          </PolicySection>

          <PolicySection id="how-we-use" title="3. How We Use Your Data">
            <p>We process your personal data on the following legal bases:</p>
            <ul style={{paddingLeft: '20px', lineHeight: 2.2}}>
              <li><strong>Contract performance:</strong> Processing and fulfilling orders, handling returns and refunds, providing customer support</li>
              <li><strong>Legitimate interest:</strong> Fraud detection, security monitoring, improving our website and services, internal analytics</li>
              <li><strong>Consent:</strong> Sending marketing emails and newsletters (only when you opt in); loading analytics cookies after cookie consent</li>
              <li><strong>Legal obligation:</strong> Complying with applicable Indian laws, tax regulations, and law enforcement requests</li>
            </ul>
            <p>We never use your personal data for automated decision-making that produces legal or similarly significant effects.</p>
          </PolicySection>

          <PolicySection id="sharing" title="4. Sharing With Third Parties">
            <p>We share your data only as necessary to operate our business. We do not sell your personal data.</p>
            <DataTable rows={[
              ['Shopify Inc.', 'Order and inventory management. Privacy: shopify.com/legal/privacy'],
              ['Razorpay Software Pvt. Ltd.', 'Payment processing. Privacy: razorpay.com/privacy'],
              ['Delhivery / Blue Dart / Delivery partners', 'Shipping (name, address, phone only)'],
              ['Resend Inc.', 'Transactional email delivery (order confirmations)'],
              ['Klaviyo Inc.', 'Email newsletter (only if you subscribed)'],
              ['Google LLC (GA4 + GTM)', 'Website analytics — loaded only after cookie consent'],
            ]} />
            <p>We require all third parties to maintain appropriate security measures and to use your data only for the stated purpose. We do not allow them to use your data for their own marketing purposes.</p>
            <p>We may disclose data if required by law, court order, or to protect the rights and safety of UNPLANNED and its customers.</p>
          </PolicySection>

          <PolicySection id="cookies" title="5. Cookies and Analytics">
            <p>We use cookies and similar tracking technologies. These fall into two categories:</p>

            <SubHeading>Essential cookies (always active)</SubHeading>
            <p>Required for the website to function. These include your shopping cart session (managed by Shopify), security tokens, and user preference storage. No consent is required for these.</p>

            <SubHeading>Analytics and marketing cookies (consent required)</SubHeading>
            <p>We use Google Analytics 4 via Google Tag Manager to understand how visitors use our site. These cookies are <strong>loaded only after you explicitly accept</strong> via our cookie consent banner, in compliance with the DPDP Act 2023.</p>
            <p>If you decline, no analytics cookies are set and GTM does not fire. You can change your preference at any time by clearing your browser's local storage for <code>unplanned.co.in</code>.</p>

            <SubHeading>Managing cookies</SubHeading>
            <p>You can control or delete cookies in your browser settings. Note that disabling essential cookies may affect site functionality (e.g., your cart may not persist).</p>
          </PolicySection>

          <PolicySection id="your-rights" title="6. Your Rights Under the DPDP Act 2023">
            <p>Under the Digital Personal Data Protection Act, 2023 (India), you have the following rights regarding your personal data:</p>
            <ul style={{paddingLeft: '20px', lineHeight: 2.4}}>
              <li><strong>Right to access:</strong> Request a summary of the personal data we hold about you</li>
              <li><strong>Right to correction:</strong> Request correction of inaccurate or incomplete data</li>
              <li><strong>Right to erasure:</strong> Request deletion of your data (subject to legal retention obligations)</li>
              <li><strong>Right to grievance redressal:</strong> Lodge a complaint about how we process your data</li>
              <li><strong>Right to withdraw consent:</strong> Withdraw marketing consent at any time via the unsubscribe link in emails or by contacting us</li>
              <li><strong>Right to nominate:</strong> Nominate another person to exercise your rights in the event of death or incapacity</li>
            </ul>
            <p>To exercise any of these rights, email us at <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)'}}>hello@unplanned.co.in</a> with subject line "Data Rights Request". We will respond within 30 days.</p>
            <p>You may also lodge a complaint with the <strong>Data Protection Board of India</strong> once it is constituted under the DPDP Act 2023.</p>
          </PolicySection>

          <PolicySection id="retention" title="7. Data Retention">
            <DataTable rows={[
              ['Order data (name, address, items)', 'Minimum 7 years (GST / tax compliance under Indian law)'],
              ['Payment records', 'Minimum 7 years (regulatory requirement)'],
              ['Marketing email list', 'Until you unsubscribe or request deletion'],
              ['Analytics data', 'Up to 14 months in Google Analytics (configurable)'],
              ['Customer support messages', '2 years from last interaction'],
            ]} />
            <p>After the retention period, data is securely deleted or anonymised.</p>
          </PolicySection>

          <PolicySection id="security" title="8. Data Security">
            <p>We take appropriate technical and organisational measures to protect your personal data:</p>
            <ul style={{paddingLeft: '20px', lineHeight: 2.2}}>
              <li>All data transmission is encrypted using TLS (HTTPS)</li>
              <li>Payment data is processed directly by Razorpay over PCI-DSS compliant infrastructure — we never see or store your card numbers or UPI PINs</li>
              <li>Our website is hosted on Shopify Oxygen (global edge network) with built-in DDoS protection</li>
              <li>Admin access to order data is restricted to authorised personnel only</li>
              <li>We use Cloudflare for additional web application firewall protection</li>
            </ul>
            <p>Despite these measures, no method of transmission over the internet is 100% secure. In the event of a data breach that affects your rights, we will notify affected users as required by applicable law.</p>
          </PolicySection>

          <PolicySection id="children" title="9. Children's Privacy">
            <p>Our website and services are not directed to individuals under the age of 18. We do not knowingly collect personal data from minors.</p>
            <p>If you are a parent or guardian and believe your child has provided us with personal data, please contact us at <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)'}}>hello@unplanned.co.in</a> and we will promptly delete such data.</p>
          </PolicySection>

          <PolicySection id="updates" title="10. Policy Updates">
            <p>We may update this Privacy Policy from time to time to reflect changes in our practices, technology, or legal requirements. Material changes will be communicated via:</p>
            <ul style={{paddingLeft: '20px', lineHeight: 2.2}}>
              <li>A prominent notice on our website for at least 30 days</li>
              <li>An email notification to registered customers (where we have consent)</li>
            </ul>
            <p>The "Last Updated" date at the top of this page reflects the most recent revision. Continued use of our services after changes constitutes acceptance of the updated policy.</p>
          </PolicySection>

          <PolicySection id="contact" title="11. Contact & Grievance Officer">
            <p>For any privacy-related queries, requests, or complaints:</p>
            <div style={{background: 'var(--card)', border: '1px solid var(--border)', padding: '24px', marginTop: '16px'}}>
              <p style={{fontFamily: 'DM Mono', fontSize: '0.75rem', lineHeight: 2.2, color: 'var(--fg)'}}>
                <strong>UNPLANNED</strong><br />
                Grievance Officer: [Name to be added]<br />
                Email: <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)'}}>hello@unplanned.co.in</a><br />
                Response time: Within 30 days<br />
                Business hours: Mon–Sat, 10 AM–6 PM IST
              </p>
            </div>
            <p style={{marginTop: '24px'}}>
              See also:{' '}
              <Link to="/terms-of-service" style={{color: 'var(--accent)'}}>Terms of Service</Link>
              {' '}·{' '}
              <Link to="/returns" style={{color: 'var(--accent)'}}>Shipping & Returns</Link>
            </p>
          </PolicySection>
        </main>
      </div>
    </div>
  );
}

/* ── Helpers ──────────────────────────────────────────────────────────────── */
function PolicySection({id, title, children}: {id: string; title: string; children: React.ReactNode}) {
  return (
    <section id={id} style={{scrollMarginTop: '100px'}}>
      <h2 style={{fontFamily: 'Bebas Neue', fontSize: '1.8rem', letterSpacing: '0.05em', color: 'var(--fg)', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid var(--border)'}}>
        {title}
      </h2>
      <div style={{fontFamily: 'DM Mono', fontSize: '0.78rem', lineHeight: 2, color: 'var(--fg-muted)', display: 'flex', flexDirection: 'column', gap: '12px'}}>
        {children}
      </div>
    </section>
  );
}

function SubHeading({children}: {children: React.ReactNode}) {
  return (
    <p style={{fontFamily: 'DM Mono', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg)', marginTop: '8px', marginBottom: '4px'}}>
      {children}
    </p>
  );
}

function DataTable({rows}: {rows: [string, string][]}) {
  return (
    <div style={{overflowX: 'auto', margin: '8px 0'}}>
      <table style={{width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Mono', fontSize: '0.72rem'}}>
        <thead>
          <tr>
            <th style={{textAlign: 'left', padding: '10px 16px', background: 'var(--card)', color: 'var(--fg)', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.6rem', borderBottom: '1px solid var(--border)', width: '40%'}}>
              Data / Party
            </th>
            <th style={{textAlign: 'left', padding: '10px 16px', background: 'var(--card)', color: 'var(--fg)', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.6rem', borderBottom: '1px solid var(--border)'}}>
              Purpose
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([data, purpose], i) => (
            <tr key={i} style={{borderBottom: '1px solid var(--border)'}}>
              <td style={{padding: '12px 16px', color: 'var(--fg)', verticalAlign: 'top'}}>{data}</td>
              <td style={{padding: '12px 16px', color: 'var(--fg-muted)', verticalAlign: 'top'}}>{purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
