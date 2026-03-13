import {useEffect, useRef} from 'react';
import type {Route} from './+types/our-story';

export const meta: Route.MetaFunction = () => [
  {title: 'Our Story — UNPLANNED'},
  {name: 'description', content: 'The story behind UNPLANNED. Born from the streets of India, built for those who move without a plan.'},
];

export default function OurStory() {
  return (
    <div>
      {/* Hero */}
      <section style={{padding: '80px 40px', borderBottom: '1px solid var(--border)'}}>
        <RevealDiv>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--fg-muted)', textTransform: 'uppercase', marginBottom: '12px'}}>
            The Brand
          </p>
          <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(3.5rem, 10vw, 8rem)', color: 'var(--fg)', lineHeight: '0.95', marginBottom: '40px'}}>
            OUR<br /><span style={{color: 'var(--accent)'}}>STORY</span>
          </h1>
        </RevealDiv>
      </section>

      {/* Narrative */}
      <section style={{padding: '80px 40px', maxWidth: '720px', margin: '0 auto'}}>
        <RevealDiv delay={100}>
          <p style={{fontSize: '1.1rem', lineHeight: '2', color: 'var(--fg)', marginBottom: '32px', fontWeight: 300}}>
            UNPLANNED didn&apos;t start in a boardroom. It started on a rooftop, at 2am, in the middle of a city that never sleeps.
          </p>
          <p style={{fontSize: '0.9rem', lineHeight: '1.9', color: 'var(--fg-muted)', marginBottom: '32px'}}>
            We built this for people who move without a plan. Who show up. Who wear their mood, not a brand&apos;s vision of what they should be.
          </p>
          <p style={{fontSize: '0.9rem', lineHeight: '1.9', color: 'var(--fg-muted)', marginBottom: '32px'}}>
            Every piece is made in India. Every drop is limited. No restocks, no follow-ups, no second chances. When it&apos;s gone — it&apos;s gone.
          </p>
          <p style={{fontSize: '0.9rem', lineHeight: '1.9', color: 'var(--fg-muted)'}}>
            Heavy fabrics. Raw cuts. Built for the streets, the rooftops, the commutes, and the chaos.
          </p>
        </RevealDiv>
      </section>

      {/* Stats */}
      <section style={{padding: '60px 40px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)'}}>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '40px', maxWidth: '800px', margin: '0 auto', textAlign: 'center'}}>
          {[
            {num: '001', label: 'Collections Released'},
            {num: '280GSM', label: 'Min Fabric Weight'},
            {num: '0', label: 'Restocks. Ever.'},
            {num: '100%', label: 'Made in India'},
          ].map(({num, label}) => (
            <RevealDiv key={label}>
              <p style={{fontFamily: 'Bebas Neue', fontSize: '3rem', color: 'var(--accent)', lineHeight: '1'}}>{num}</p>
              <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginTop: '8px'}}>{label}</p>
            </RevealDiv>
          ))}
        </div>
      </section>

      {/* Video placeholder */}
      <section style={{padding: '80px 40px'}}>
        <RevealDiv>
          <div style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            aspectRatio: '16/9',
            maxWidth: '900px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
          }}>
            {/* Replace this div with a <video> or <iframe> when you have your brand video */}
            <div style={{width: '60px', height: '60px', borderRadius: '50%', border: '2px solid var(--fg-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <span style={{fontSize: '1.5rem', marginLeft: '4px'}}>▶</span>
            </div>
            <p style={{fontFamily: 'DM Mono', fontSize: '0.7rem', letterSpacing: '0.15em', color: 'var(--fg-muted)', textTransform: 'uppercase'}}>
              Brand Film — Coming Soon
            </p>
          </div>
        </RevealDiv>
      </section>
    </div>
  );
}

/** Wraps children in a div that fades in when scrolled into view */
function RevealDiv({children, delay = 0}: {children: React.ReactNode; delay?: number}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const timer = setTimeout(() => {
      const observer = new IntersectionObserver(
        ([entry]) => entry.isIntersecting && el.classList.add('visible'),
        {threshold: 0.15},
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div ref={ref} className="reveal">
      {children}
    </div>
  );
}
