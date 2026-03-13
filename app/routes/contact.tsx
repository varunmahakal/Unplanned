import {useState} from 'react';
import type {Route} from './+types/contact';

export const meta: Route.MetaFunction = () => [
  {title: "Contact — UNPLANNED"},
  {name: 'description', content: 'Get in touch with UNPLANNED. Order support, returns, collabs and more.'},
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [charCount, setCharCount] = useState(0);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await fetch('/api/contact', {method: 'POST', body: formData});
      setSubmitted(true);
    } catch {
      alert('Something went wrong. Please email us at hello@unplanned.co.in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{padding: '80px 40px', maxWidth: '1100px', margin: '0 auto'}}>
      {/* Header */}
      <div style={{marginBottom: '60px'}}>
        <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--fg-muted)', textTransform: 'uppercase', marginBottom: '12px'}}>
          Reach Out
        </p>
        <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(3rem, 8vw, 6rem)', color: 'var(--fg)', lineHeight: '1'}}>
          Let&apos;s Talk
        </h1>
        <p style={{color: 'var(--fg-muted)', fontSize: '0.8rem', marginTop: '16px'}}>
          We respond within 24 hours, Monday–Saturday.
        </p>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px'}}>
        {/* Contact Form */}
        <div>
          {submitted ? (
            <div style={{padding: '40px', border: '1px solid var(--accent)', textAlign: 'center'}}>
              <p style={{fontFamily: 'Bebas Neue', fontSize: '2rem', color: 'var(--accent)', marginBottom: '12px'}}>Message Sent</p>
              <p style={{color: 'var(--fg-muted)', fontSize: '0.8rem', lineHeight: '1.7'}}>
                We&apos;ll get back to you within 24 hours at the email you provided.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px'}}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input name="firstName" required style={inputStyle} placeholder="Aryan" />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input name="lastName" style={inputStyle} placeholder="Sharma" />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Email *</label>
                <input name="email" type="email" required style={inputStyle} placeholder="aryan@email.com" />
              </div>
              <div>
                <label style={labelStyle}>Order ID (optional)</label>
                <input name="orderId" style={inputStyle} placeholder="#UNP-2025-XXXXX" />
              </div>
              <div>
                <label style={labelStyle}>Subject *</label>
                <select name="subject" required style={{...inputStyle, appearance: 'none'}}>
                  <option value="">Select a topic</option>
                  <option>Order / Delivery</option>
                  <option>Returns &amp; Exchanges</option>
                  <option>Product Question</option>
                  <option>Sizing Help</option>
                  <option>Wholesale / Collab</option>
                  <option>Press &amp; Media</option>
                  <option>Something Else</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>
                  Message * <span style={{color: charCount > 400 ? 'var(--accent)' : 'var(--fg-muted)'}}>{charCount}/500</span>
                </label>
                <textarea
                  name="message"
                  required
                  maxLength={500}
                  rows={6}
                  onChange={(e) => setCharCount(e.target.value.length)}
                  style={{...inputStyle, resize: 'vertical', lineHeight: '1.6'}}
                  placeholder="What's on your mind..."
                />
              </div>
              <button type="submit" className="btn-accent" disabled={loading} style={{opacity: loading ? 0.6 : 1}}>
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Info Cards */}
        <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
          {[
            {title: 'Order Support', email: 'orders@unplanned.co.in', desc: 'Questions about your order, tracking, or delivery.'},
            {title: 'Returns & Exchanges', email: 'orders@unplanned.co.in', desc: '7-day return window. Free size swaps.'},
            {title: 'Collabs & Press', email: 'collabs@unplanned.co.in', desc: 'Brand partnerships, wholesale, media enquiries.'},
          ].map(({title, email, desc}) => (
            <div key={title} style={{border: '1px solid var(--border)', padding: '24px', background: 'var(--card)'}}>
              <p style={{fontFamily: 'Bebas Neue', fontSize: '1.1rem', letterSpacing: '0.05em', color: 'var(--fg)', marginBottom: '8px'}}>{title}</p>
              <p style={{color: 'var(--fg-muted)', fontSize: '0.75rem', lineHeight: '1.6', marginBottom: '12px'}}>{desc}</p>
              <a href={`mailto:${email}`} style={{color: 'var(--accent)', fontSize: '0.75rem', letterSpacing: '0.05em'}}>{email}</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontFamily: 'DM Mono, monospace',
  fontSize: '0.65rem',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: 'var(--fg-muted)',
  marginBottom: '8px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--card)',
  border: '1px solid var(--border)',
  color: 'var(--fg)',
  padding: '12px 14px',
  fontFamily: 'DM Mono, monospace',
  fontSize: '0.8rem',
  outline: 'none',
  transition: 'border-color 0.2s',
};
