import {useState} from 'react';
import {Link} from 'react-router';
import type {Route} from './+types/terms-of-service';

export const meta: Route.MetaFunction = () => [
  {title: 'Terms of Service — UNPLANNED'},
  {name: 'description', content: 'Terms and conditions governing purchases and use of the UNPLANNED website and services.'},
];

const LAST_UPDATED = 'March 2025';

const sections = [
  {id: 'acceptance', label: 'Acceptance of Terms'},
  {id: 'use-of-site', label: 'Use of Website'},
  {id: 'products', label: 'Products & Pricing'},
  {id: 'orders', label: 'Orders & Payment'},
  {id: 'shipping', label: 'Shipping & Delivery'},
  {id: 'returns', label: 'Returns & Refunds'},
  {id: 'ip', label: 'Intellectual Property'},
  {id: 'liability', label: 'Liability'},
  {id: 'governing-law', label: 'Governing Law'},
  {id: 'changes', label: 'Changes to Terms'},
  {id: 'contact', label: 'Contact'},
];

export default function TermsOfService() {
  const [activeSection, setActiveSection] = useState('acceptance');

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
          Terms of Service
        </h1>
        <p style={{fontFamily: 'DM Mono', fontSize: '0.7rem', color: 'var(--fg-muted)', letterSpacing: '0.05em'}}>
          Last updated: {LAST_UPDATED} &nbsp;·&nbsp; Please read these terms carefully before using unplanned.co.in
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
          <TosSection id="acceptance" title="1. Acceptance of Terms">
            <p>By accessing or using the website <strong>unplanned.co.in</strong> (the "Site") or placing an order with UNPLANNED, you agree to be bound by these Terms of Service ("Terms"), our <Link to="/privacy-policy" style={{color: 'var(--accent)'}}>Privacy Policy</Link>, and our <Link to="/returns" style={{color: 'var(--accent)'}}>Shipping & Returns Policy</Link>.</p>
            <p>If you do not agree with any part of these Terms, you must not use our Site or services. These Terms constitute a legally binding agreement between you and UNPLANNED.</p>
            <p>We reserve the right to update these Terms at any time. Continued use of the Site after changes are posted constitutes acceptance of the updated Terms.</p>
          </TosSection>

          <TosSection id="use-of-site" title="2. Use of Website">
            <p>You may use our Site for lawful purposes only. You agree not to:</p>
            <ul style={{paddingLeft: '20px', lineHeight: 2.2}}>
              <li>Use the Site in any way that violates applicable Indian laws or regulations</li>
              <li>Attempt to gain unauthorised access to any part of the Site or its related systems</li>
              <li>Use automated tools to scrape, crawl, or harvest data from the Site without prior written consent</li>
              <li>Transmit any material that is harmful, defamatory, obscene, or otherwise objectionable</li>
              <li>Impersonate any person or entity, or misrepresent your affiliation with any person or entity</li>
              <li>Interfere with or disrupt the integrity or performance of the Site</li>
            </ul>
            <p>We reserve the right to terminate access to the Site for any user who violates these Terms.</p>
          </TosSection>

          <TosSection id="products" title="3. Products and Pricing">
            <SubHeading>Product descriptions</SubHeading>
            <p>We strive to display our products as accurately as possible. Colours may vary slightly due to screen settings. Fabric weight and measurements are indicative and may have minor manufacturing tolerances.</p>

            <SubHeading>Pricing</SubHeading>
            <p>All prices are displayed in <strong>Indian Rupees (INR)</strong> and are inclusive of applicable taxes unless stated otherwise. Prices are subject to change without notice, but changes will not affect orders that have already been confirmed.</p>

            <SubHeading>Availability</SubHeading>
            <p>Products are subject to availability. We reserve the right to limit quantities. If a product becomes unavailable after your order is placed, we will notify you promptly and issue a full refund.</p>

            <SubHeading>Discounts and coupon codes</SubHeading>
            <p>Coupon codes are subject to their stated terms and cannot be combined with other offers unless explicitly stated. UNPLANNED reserves the right to modify or discontinue any offer at any time.</p>
          </TosSection>

          <TosSection id="orders" title="4. Orders and Payment">
            <SubHeading>Order acceptance</SubHeading>
            <p>Your order constitutes an offer to purchase. A contract is formed only when we send you an order confirmation email. We reserve the right to refuse or cancel any order for reasons including product unavailability, suspected fraud, errors in pricing or product information, or failure of payment verification.</p>

            <SubHeading>Payment</SubHeading>
            <p>All payments are processed by <strong>Razorpay Software Private Limited</strong>. We accept UPI, debit/credit cards, net banking, and other methods available via the Razorpay gateway. Your payment details are transmitted directly to Razorpay's PCI-DSS compliant servers — we never store your card or UPI details.</p>
            <p>Payment must be completed at the time of order. Orders will not be confirmed until payment is successfully processed and verified.</p>

            <SubHeading>Order confirmation</SubHeading>
            <p>Upon successful payment, you will receive an order confirmation email with your order ID. Please retain this for your records. If you do not receive a confirmation email within 1 hour of payment, contact us at <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)'}}>hello@unplanned.co.in</a>.</p>

            <SubHeading>GST and taxes</SubHeading>
            <p>Prices displayed on the Site are inclusive of applicable Goods and Services Tax (GST) as per Indian tax regulations. A tax invoice will be provided with your order.</p>
          </TosSection>

          <TosSection id="shipping" title="5. Shipping and Delivery">
            <p>We ship orders across India. International shipping is available by special request only — contact us before placing an order.</p>
            <TermsTable rows={[
              ['Standard Delivery', '3–5 business days', 'Free above ₹2,000; ₹99 below'],
              ['Express Delivery', '1–2 business days', '₹199'],
              ['Same-Day (Mumbai only)', 'Order before 2 PM', '₹299'],
            ]} headers={['Service', 'Timeline', 'Cost']} />
            <p>Delivery timelines are estimates only and may be affected by courier delays, public holidays, or events outside our control. We are not liable for delays caused by third-party logistics partners.</p>
            <p>Risk of loss and title for items purchased from us pass to you upon delivery to the carrier. We are not responsible for items lost or damaged in transit unless the carrier is confirmed liable.</p>
            <p>For full details, see our <Link to="/returns" style={{color: 'var(--accent)'}}>Shipping & Returns Policy</Link>.</p>
          </TosSection>

          <TosSection id="returns" title="6. Returns and Refunds">
            <p>We offer a <strong>7-day return window</strong> from the date of delivery for eligible items. To be eligible for a return, items must be:</p>
            <ul style={{paddingLeft: '20px', lineHeight: 2.2}}>
              <li>Unworn and unwashed</li>
              <li>In original condition with all tags attached</li>
              <li>Free from damage, odour, or alteration</li>
            </ul>
            <p>The following items are non-returnable: final sale items, limited edition pieces marked as non-returnable, and hygiene-sensitive items.</p>
            <p>Refunds are processed to the original payment method within 1–7 business days of completing the return verification. For full details, see our <Link to="/returns" style={{color: 'var(--accent)'}}>Shipping & Returns Policy</Link>.</p>
          </TosSection>

          <TosSection id="ip" title="7. Intellectual Property">
            <p>All content on this Site — including but not limited to text, graphics, logos, product images, design layouts, and software — is the property of UNPLANNED and is protected by applicable Indian and international intellectual property laws.</p>
            <p>You may not reproduce, distribute, modify, transmit, reuse, or use any content from this Site for commercial purposes without our prior written consent.</p>
            <p>The UNPLANNED name and logo are trademarks of UNPLANNED. Unauthorised use of our trademarks is prohibited.</p>
            <p>User-generated content (such as product reviews, if applicable) remains your intellectual property, but by submitting content you grant us a royalty-free, non-exclusive licence to use it for our business purposes.</p>
          </TosSection>

          <TosSection id="liability" title="8. Disclaimer and Limitation of Liability">
            <SubHeading>Disclaimer of warranties</SubHeading>
            <p>The Site and its content are provided "as is" and "as available" without warranties of any kind, either express or implied. We do not warrant that the Site will be uninterrupted, error-free, or free of viruses or other harmful components.</p>

            <SubHeading>Limitation of liability</SubHeading>
            <p>To the maximum extent permitted by Indian law, UNPLANNED shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Site or our products, including but not limited to loss of profits, data, or goodwill.</p>
            <p>Our total liability to you for any claim arising from your use of the Site or purchase of products shall not exceed the amount you paid for the specific product giving rise to the claim.</p>
            <p>Nothing in these Terms limits our liability for death or personal injury caused by our negligence, fraud, or any other liability that cannot be excluded under Indian law.</p>
          </TosSection>

          <TosSection id="governing-law" title="9. Governing Law and Dispute Resolution">
            <p>These Terms shall be governed by and construed in accordance with the laws of India, without regard to conflict of law principles.</p>
            <p>Any dispute arising out of or in connection with these Terms or your use of the Site shall be subject to the exclusive jurisdiction of the courts located in <strong>Mumbai, Maharashtra, India</strong>.</p>
            <p>Before initiating legal proceedings, you agree to contact us at <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)'}}>hello@unplanned.co.in</a> and attempt to resolve the dispute informally within 30 days.</p>
          </TosSection>

          <TosSection id="changes" title="10. Changes to These Terms">
            <p>We reserve the right to modify these Terms at any time. We will notify you of material changes by:</p>
            <ul style={{paddingLeft: '20px', lineHeight: 2.2}}>
              <li>Posting the updated Terms on this page with a new "Last Updated" date</li>
              <li>Sending an email notification to registered customers (where we have consent)</li>
            </ul>
            <p>Changes will not apply retroactively to orders placed before the effective date of the update. Your continued use of the Site after changes are posted constitutes acceptance of the revised Terms.</p>
          </TosSection>

          <TosSection id="contact" title="11. Contact Us">
            <p>For any questions about these Terms of Service, please contact us:</p>
            <div style={{background: 'var(--card)', border: '1px solid var(--border)', padding: '24px', marginTop: '16px'}}>
              <p style={{fontFamily: 'DM Mono', fontSize: '0.75rem', lineHeight: 2.2, color: 'var(--fg)'}}>
                <strong>UNPLANNED</strong><br />
                Email: <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)'}}>hello@unplanned.co.in</a><br />
                Subject: "Terms of Service Query"<br />
                Business hours: Mon–Sat, 10 AM–6 PM IST<br />
                Response time: Within 2 business days
              </p>
            </div>
            <p style={{marginTop: '24px'}}>
              See also:{' '}
              <Link to="/privacy-policy" style={{color: 'var(--accent)'}}>Privacy Policy</Link>
              {' '}·{' '}
              <Link to="/returns" style={{color: 'var(--accent)'}}>Shipping & Returns</Link>
              {' '}·{' '}
              <Link to="/contact" style={{color: 'var(--accent)'}}>Contact Us</Link>
            </p>
          </TosSection>
        </main>
      </div>
    </div>
  );
}

/* ── Helpers ──────────────────────────────────────────────────────────────── */
function TosSection({id, title, children}: {id: string; title: string; children: React.ReactNode}) {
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

function TermsTable({rows, headers}: {rows: string[][]; headers: string[]}) {
  return (
    <div style={{overflowX: 'auto', margin: '8px 0'}}>
      <table style={{width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Mono', fontSize: '0.72rem'}}>
        <thead>
          <tr>
            {headers.map(h => (
              <th key={h} style={{textAlign: 'left', padding: '10px 16px', background: 'var(--card)', color: 'var(--fg)', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.6rem', borderBottom: '1px solid var(--border)'}}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{borderBottom: '1px solid var(--border)'}}>
              {row.map((cell, j) => (
                <td key={j} style={{padding: '12px 16px', color: j === 0 ? 'var(--fg)' : 'var(--fg-muted)', verticalAlign: 'top'}}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
