import {useState} from 'react';
import type {Route} from './+types/returns';

export const meta: Route.MetaFunction = () => [
  {title: 'Shipping & Returns — UNPLANNED'},
  {name: 'description', content: 'Shipping timelines, return policy, exchange process, and refund information for UNPLANNED orders.'},
];

const SECTIONS = [
  {id: 'shipping', label: 'Shipping'},
  {id: 'returns', label: 'Returns'},
  {id: 'exchanges', label: 'Exchanges'},
  {id: 'refunds', label: 'Refunds'},
  {id: 'international', label: 'International'},
];

export default function ReturnsPage() {
  const [activeSection, setActiveSection] = useState('shipping');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  function toggleAcc(id: string) {
    setOpenAccordions(prev => ({...prev, [id]: !prev[id]}));
  }

  function scrollToSection(id: string) {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      const offset = 140;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({top, behavior: 'smooth'});
    }
  }

  return (
    <div style={{maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 120px'}}>
      {/* Header */}
      <div style={{marginBottom: '64px'}}>
        <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '16px'}}>
          Policies
        </p>
        <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(3rem, 8vw, 6rem)', lineHeight: 0.9, letterSpacing: '0.03em', color: 'var(--fg)', marginBottom: '24px'}}>
          SHIPPING &amp;<br /><span style={{color: 'var(--accent)'}}>RETURNS</span>
        </h1>
        <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: 'var(--fg-muted)', maxWidth: '480px', lineHeight: 1.8}}>
          We keep it simple. Ship fast, return easy. Any issues — hit us at{' '}
          <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)', textDecoration: 'none'}}>
            hello@unplanned.co.in
          </a>
        </p>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '200px 1fr', gap: '60px', alignItems: 'start'}}>
        {/* Sticky Sidebar */}
        <div style={{position: 'sticky', top: '120px'}}>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.6rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '16px'}}>
            Jump to
          </p>
          <nav style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => scrollToSection(s.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderLeft: `2px solid ${activeSection === s.id ? 'var(--accent)' : 'var(--border)'}`,
                  color: activeSection === s.id ? 'var(--accent)' : 'var(--fg-muted)',
                  fontFamily: 'DM Mono',
                  fontSize: '0.7rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  padding: '8px 16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {s.label}
              </button>
            ))}
          </nav>

          <div style={{marginTop: '40px', padding: '20px', background: 'var(--card)', border: '1px solid var(--border)'}}>
            <p style={{fontFamily: 'DM Mono', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '8px'}}>
              Need help?
            </p>
            <p style={{fontFamily: 'DM Mono', fontSize: '0.7rem', color: 'var(--fg-muted)', lineHeight: 1.7, marginBottom: '12px'}}>
              Mon–Sat, 10 AM–6 PM IST
            </p>
            <a
              href="/contact"
              style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg)', textDecoration: 'none', borderBottom: '1px solid var(--border)'}}
            >
              Contact Us →
            </a>
          </div>
        </div>

        {/* Main Content */}
        <div style={{display: 'flex', flexDirection: 'column', gap: '80px'}}>

          {/* ── SHIPPING ── */}
          <section id="shipping">
            <SectionHeading number="01" title="Shipping" />

            <table style={{width: '100%', borderCollapse: 'collapse', marginBottom: '32px', fontFamily: 'DM Mono', fontSize: '0.75rem'}}>
              <thead>
                <tr style={{borderBottom: '1px solid var(--border)'}}>
                  {['Method', 'Timeline', 'Cost', 'Tracking'].map(h => (
                    <th key={h} style={{textAlign: 'left', padding: '10px 16px', color: 'var(--fg-muted)', fontWeight: 400, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.6rem'}}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <TableRow cells={['Standard Delivery', '2–3 business days', 'Free above ₹2,000 · ₹99 below', 'Yes']} highlight={2} />
                <TableRow cells={['Express Delivery', 'Next business day', '₹199', 'Yes']} />
                <TableRow cells={['Same Day (Mumbai)', 'Same day before 2 PM', '₹299', 'Live tracking']} />
              </tbody>
            </table>

            <Accordion id="ship-1" question="When does my order ship?" open={!!openAccordions['ship-1']} onToggle={toggleAcc}>
              Orders placed before <strong>12 PM IST</strong> ship the same business day. Orders placed after 12 PM ship the next business day. You'll get a tracking link via email and WhatsApp within 2 hours of dispatch.
            </Accordion>
            <Accordion id="ship-2" question="Which courier do you use?" open={!!openAccordions['ship-2']} onToggle={toggleAcc}>
              We ship with Delhivery, Blue Dart, and XpressBees depending on your pincode. The fastest available carrier is auto-selected at the time of packing.
            </Accordion>
            <Accordion id="ship-3" question="Do you ship to all pincodes?" open={!!openAccordions['ship-3']} onToggle={toggleAcc}>
              We cover 19,000+ pincodes across India. If your pincode isn't serviceable, we'll email you within 24 hours and issue a full refund.
            </Accordion>
            <Accordion id="ship-4" question="Can I change my delivery address?" open={!!openAccordions['ship-4']} onToggle={toggleAcc}>
              Yes — but only before the order is dispatched. Email us at hello@unplanned.co.in immediately. Once shipped, we cannot reroute.
            </Accordion>
          </section>

          {/* ── RETURNS ── */}
          <section id="returns">
            <SectionHeading number="02" title="Returns" />

            <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: 'var(--fg-muted)', lineHeight: 1.8, marginBottom: '32px'}}>
              We accept returns within <strong style={{color: 'var(--fg)'}}>7 days</strong> of delivery. Items must be unworn, unwashed, with all original tags attached.
            </p>

            {/* Return Timeline Steps */}
            <div style={{display: 'flex', gap: 0, marginBottom: '40px', overflowX: 'auto'}}>
              {[
                {num: '01', label: 'Request', desc: 'Email hello@unplanned.co.in with your order ID'},
                {num: '02', label: 'Pickup', desc: 'We arrange free reverse pickup within 48 hrs'},
                {num: '03', label: 'QC Check', desc: 'Item inspected at our facility (1–2 days)'},
                {num: '04', label: 'Refund', desc: 'Refund initiated within 2 business days'},
              ].map((step, i) => (
                <div key={step.num} style={{flex: 1, minWidth: '140px', padding: '20px', background: 'var(--card)', border: '1px solid var(--border)', borderLeft: i > 0 ? 'none' : '1px solid var(--border)'}}>
                  <div style={{fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--accent)', lineHeight: 1, marginBottom: '8px'}}>{step.num}</div>
                  <div style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg)', marginBottom: '6px'}}>{step.label}</div>
                  <div style={{fontFamily: 'DM Mono', fontSize: '0.7rem', color: 'var(--fg-muted)', lineHeight: 1.6}}>{step.desc}</div>
                </div>
              ))}
            </div>

            <Accordion id="ret-1" question="What items are not returnable?" open={!!openAccordions['ret-1']} onToggle={toggleAcc}>
              Items marked <strong>FINAL SALE</strong>, limited edition drops, and any item that has been washed, worn, or altered cannot be returned. Masks and accessories are non-returnable for hygiene reasons.
            </Accordion>
            <Accordion id="ret-2" question="How do I initiate a return?" open={!!openAccordions['ret-2']} onToggle={toggleAcc}>
              Email <strong>hello@unplanned.co.in</strong> with subject "RETURN — Order #XXXX". Include your order ID and reason for return. We'll reply within 4 business hours with a return label.
            </Accordion>
            <Accordion id="ret-3" question="Do I pay for return shipping?" open={!!openAccordions['ret-3']} onToggle={toggleAcc}>
              No. We offer <strong>free reverse pickup</strong> on all valid returns. If reverse pickup isn't available at your pincode, we'll reimburse ₹80 courier charges upon submission of the courier receipt.
            </Accordion>
          </section>

          {/* ── EXCHANGES ── */}
          <section id="exchanges">
            <SectionHeading number="03" title="Exchanges" />

            <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: 'var(--fg-muted)', lineHeight: 1.8, marginBottom: '32px'}}>
              Not the right size? We'll swap it. Exchanges are processed within <strong style={{color: 'var(--fg)'}}>5–7 business days</strong> of receiving the returned item.
            </p>

            <Accordion id="exc-1" question="Can I exchange for a different size?" open={!!openAccordions['exc-1']} onToggle={toggleAcc}>
              Yes — size exchanges are our most common request. Email us with your order ID and the size you need. Subject to availability; if the size is sold out, we'll issue a store credit or refund.
            </Accordion>
            <Accordion id="exc-2" question="Can I exchange for a different style?" open={!!openAccordions['exc-2']} onToggle={toggleAcc}>
              Yes, style exchanges are possible if the price difference is ≤₹300. If the new item is more expensive, you'll pay the difference. If cheaper, we'll refund the difference.
            </Accordion>
            <Accordion id="exc-3" question="What if my exchange item is out of stock?" open={!!openAccordions['exc-3']} onToggle={toggleAcc}>
              We'll notify you immediately and offer: (1) store credit valid for 1 year, (2) full refund to original payment method, or (3) waitlist for the next restock if one is planned.
            </Accordion>
          </section>

          {/* ── REFUNDS ── */}
          <section id="refunds">
            <SectionHeading number="04" title="Refunds" />

            <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: 'var(--fg-muted)', lineHeight: 1.8, marginBottom: '32px'}}>
              Approved refunds are processed within <strong style={{color: 'var(--fg)'}}>2 business days</strong> of QC approval. Timelines below are from refund initiation.
            </p>

            <table style={{width: '100%', borderCollapse: 'collapse', marginBottom: '32px', fontFamily: 'DM Mono', fontSize: '0.75rem'}}>
              <thead>
                <tr style={{borderBottom: '1px solid var(--border)'}}>
                  {['Payment Method', 'Refund Timeline', 'Notes'].map(h => (
                    <th key={h} style={{textAlign: 'left', padding: '10px 16px', color: 'var(--fg-muted)', fontWeight: 400, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.6rem'}}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <TableRow cells={['UPI / Net Banking', '1–3 business days', 'Instant to most banks']} />
                <TableRow cells={['Credit / Debit Card', '5–7 business days', 'Depends on issuing bank']} />
                <TableRow cells={['Store Credit', 'Immediate', 'No expiry limit']} />
              </tbody>
            </table>

            <Accordion id="ref-1" question="Will I get a full refund?" open={!!openAccordions['ref-1']} onToggle={toggleAcc}>
              Yes — you'll receive a full refund including any shipping charges paid, provided the return is approved. Razorpay transaction fees (2%) may be deducted in some cases; we'll notify you if so.
            </Accordion>
            <Accordion id="ref-2" question="What if my item arrived damaged?" open={!!openAccordions['ref-2']} onToggle={toggleAcc}>
              Email us within <strong>48 hours</strong> of delivery with photos of the damage. We'll ship a replacement immediately at no extra cost, or issue a full refund — your choice.
            </Accordion>
          </section>

          {/* ── INTERNATIONAL ── */}
          <section id="international">
            <SectionHeading number="05" title="International" />

            <div style={{padding: '32px', background: 'var(--card)', border: '1px solid var(--border)'}}>
              <p style={{fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 1.9, marginBottom: '16px'}}>
                We currently ship <strong style={{color: 'var(--fg)'}}>within India only</strong>. International shipping is on our roadmap — sign up to be notified when we go global.
              </p>
              <p style={{fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 1.9}}>
                For bulk international orders (10+ pieces), email{' '}
                <a href="mailto:hello@unplanned.co.in" style={{color: 'var(--accent)', textDecoration: 'none'}}>
                  hello@unplanned.co.in
                </a>{' '}
                — we'll sort it out.
              </p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

function SectionHeading({number, title}: {number: string; title: string}) {
  return (
    <div style={{display: 'flex', alignItems: 'baseline', gap: '16px', marginBottom: '32px', paddingBottom: '16px', borderBottom: '1px solid var(--border)'}}>
      <span style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--accent)'}}>
        {number}
      </span>
      <h2 style={{fontFamily: 'Bebas Neue', fontSize: '2rem', letterSpacing: '0.05em', color: 'var(--fg)'}}>
        {title}
      </h2>
    </div>
  );
}

function TableRow({cells, highlight}: {cells: string[]; highlight?: number}) {
  return (
    <tr style={{borderBottom: '1px solid var(--border)'}}>
      {cells.map((cell, i) => (
        <td key={i} style={{
          padding: '12px 16px',
          color: highlight === i ? 'var(--accent)' : 'var(--fg-muted)',
          fontFamily: 'DM Mono',
          fontSize: '0.75rem',
          lineHeight: 1.5,
        }}>
          {cell}
        </td>
      ))}
    </tr>
  );
}

function Accordion({id, question, open, onToggle, children}: {
  id: string; question: string; open: boolean;
  onToggle: (id: string) => void; children: React.ReactNode;
}) {
  return (
    <div style={{borderTop: '1px solid var(--border)'}}>
      <button
        onClick={() => onToggle(id)}
        style={{
          width: '100%', background: 'none', border: 'none',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 0', cursor: 'pointer', textAlign: 'left',
        }}
      >
        <span style={{fontFamily: 'DM Mono', fontSize: '0.75rem', letterSpacing: '0.05em', color: 'var(--fg)'}}>
          {question}
        </span>
        <span style={{
          fontFamily: 'DM Mono', fontSize: '1rem', color: 'var(--accent)',
          transform: open ? 'rotate(45deg)' : 'none',
          transition: 'transform 0.2s', flexShrink: 0, marginLeft: '16px',
        }}>
          +
        </span>
      </button>
      {open && (
        <div style={{paddingBottom: '20px'}}>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 1.8}}>
            {children}
          </p>
        </div>
      )}
    </div>
  );
}
