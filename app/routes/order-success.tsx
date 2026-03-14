import {useEffect, useRef} from 'react';
import {useSearchParams, Link} from 'react-router';
import type {Route} from './+types/order-success';

export const meta: Route.MetaFunction = () => [
  {title: 'Order Confirmed — UNPLANNED'},
];

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || '';
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // GA4: fire purchase event once on mount
  useEffect(() => {
    if (typeof window === 'undefined' || !(window as any).dataLayer || !orderId) return;
    (window as any).dataLayer.push({
      event: 'purchase',
      ecommerce: {
        transaction_id: orderId,
        currency: 'INR',
      },
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Canvas confetti animation — extracted from files/order-success.html
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#e8ff00', '#ffffff', '#f0ede6', '#b8cc00', '#080808'];
    const pieces: {
      x: number; y: number; w: number; h: number;
      color: string; rot: number; speed: number; drift: number;
    }[] = [];

    for (let i = 0; i < 100; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        w: Math.random() * 10 + 4,
        h: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        speed: Math.random() * 3 + 1.5,
        drift: Math.random() * 2 - 1,
      });
    }

    let frame: number;
    let active = true;

    function draw() {
      if (!active || !ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        p.y += p.speed;
        p.x += p.drift;
        p.rot += 0.05;
        if (p.y > canvas.height) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
      });
      frame = requestAnimationFrame(draw);
    }

    draw();

    // Stop after 5 seconds
    const timer = setTimeout(() => {
      active = false;
      cancelAnimationFrame(frame);
    }, 5000);

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div style={{minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 40px', position: 'relative', textAlign: 'center'}}>
      {/* Confetti canvas */}
      <canvas
        ref={canvasRef}
        style={{position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0}}
        aria-hidden="true"
      />

      {/* Content */}
      <div style={{position: 'relative', zIndex: 1, maxWidth: '520px'}}>
        {/* Status */}
        <div style={{
          width: '64px', height: '64px', borderRadius: '50%',
          background: 'var(--accent)', margin: '0 auto 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{fontSize: '1.8rem'}}>✓</span>
        </div>

        <p style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--fg-muted)', textTransform: 'uppercase', marginBottom: '12px'}}>
          Order Confirmed
        </p>
        <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(2.5rem, 6vw, 4rem)', color: 'var(--fg)', marginBottom: '16px'}}>
          You&apos;re Set
        </h1>

        {orderId && (
          <div style={{background: 'var(--card)', border: '1px solid var(--border)', padding: '16px 24px', marginBottom: '24px', display: 'inline-block'}}>
            <p style={{fontFamily: 'DM Mono', fontSize: '0.7rem', color: 'var(--fg-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px'}}>Order ID</p>
            <p style={{fontFamily: 'Bebas Neue', fontSize: '1.5rem', color: 'var(--accent)', letterSpacing: '0.05em'}}>{orderId}</p>
          </div>
        )}

        <p style={{color: 'var(--fg-muted)', fontSize: '0.8rem', lineHeight: '1.8', marginBottom: '32px'}}>
          We&apos;ve received your order. You&apos;ll get an email confirmation shortly with tracking details once your order ships (2–5 business days).
        </p>

        {/* Delivery steps */}
        <div style={{display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '40px', flexWrap: 'wrap'}}>
          {['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'].map((step, i) => (
            <div key={step} style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: i === 0 ? 'var(--accent)' : 'var(--card)',
                border: `1px solid ${i === 0 ? 'var(--accent)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.6rem', fontFamily: 'DM Mono',
                color: i === 0 ? '#000' : 'var(--fg-muted)',
              }}>
                {i + 1}
              </div>
              <span style={{fontSize: '0.6rem', fontFamily: 'DM Mono', color: i === 0 ? 'var(--fg)' : 'var(--fg-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
                {step}
              </span>
              {i < 4 && <span style={{color: 'var(--border)'}}>—</span>}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap'}}>
          <Link to="/collections/all" className="btn-accent" style={{width: 'auto', padding: '14px 32px'}}>
            Keep Shopping
          </Link>
          <Link to="/contact" className="btn-outline" style={{padding: '14px 24px'}}>
            Need Help?
          </Link>
        </div>
      </div>
    </div>
  );
}
