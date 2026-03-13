import {useEffect, useRef, useState, useCallback} from 'react';
import {Link} from 'react-router';
import type {Route} from './+types/$';

export const meta: Route.MetaFunction = () => [
  {title: '404 — Page Not Found | UNPLANNED'},
];

export async function loader({request}: Route.LoaderArgs) {
  throw new Response(`${new URL(request.url).pathname} not found`, {status: 404});
}

// ── Types ──────────────────────────────────────────────────────────────────
type GameState = 'menu' | 'playing' | 'over' | 'won';

interface CatcherObj {x: number; y: number; w: number; h: number; targetX: number}
interface FallingItem {
  x: number; y: number; vy: number; vx: number; size: number; emoji: string;
  isBomb: boolean; rotation: number; rotSpeed: number; caught: boolean; missed: boolean;
}
interface ParticleObj {
  x: number; y: number; vx: number; vy: number; life: number; decay: number; size: number; color: string;
}

const TEE_EMOJIS = ['👕', '🎽', '👔', '🧥'];
const WIN_COUNT = 30;

export default function NotFoundPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>('menu');
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const comboRef = useRef(1);
  const levelRef = useRef(1);
  const caughtCountRef = useRef(0);
  const catcherRef = useRef<CatcherObj | null>(null);
  const itemsRef = useRef<FallingItem[]>([]);
  const particlesRef = useRef<ParticleObj[]>([]);
  const spawnTimerRef = useRef(0);
  const spawnIntervalRef = useRef(90);
  const animIdRef = useRef<number>(0);
  const keysRef = useRef<Record<string, boolean>>({});

  const [gameState, setGameState] = useState<GameState>('menu');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(1);
  const [level, setLevel] = useState(1);
  const [comboText, setComboText] = useState('');
  const [showComboFlash, setShowComboFlash] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [gameOverMsg, setGameOverMsg] = useState('');

  function getCanvas() {return canvasRef.current!;}
  function getCtx() {return getCanvas().getContext('2d')!;}

  function getW() {return getCanvas().width;}
  function getH() {return getCanvas().height;}

  // ── Spawn particle burst ───────────────────────────────────────────────
  function spawnParticles(x: number, y: number, color: string) {
    for (let i = 0; i < 12; i++) {
      particlesRef.current.push({
        x, y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 2,
        life: 1,
        decay: 0.04 + Math.random() * 0.04,
        size: 3 + Math.random() * 4,
        color,
      });
    }
  }

  // ── Create a new falling item ──────────────────────────────────────────
  function spawnItem(): FallingItem {
    const W = getW();
    const lv = levelRef.current;
    return {
      x: Math.random() * (W - 80) + 40,
      y: -40,
      vy: 2 + lv * 0.8 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 1.5,
      size: Math.random() > 0.2 ? 36 : 24,
      emoji: TEE_EMOJIS[Math.floor(Math.random() * TEE_EMOJIS.length)],
      isBomb: Math.random() < 0.08 + lv * 0.015,
      rotation: 0,
      rotSpeed: (Math.random() - 0.5) * 0.08,
      caught: false,
      missed: false,
    };
  }

  // ── Show combo flash ───────────────────────────────────────────────────
  function flashCombo(text: string) {
    setComboText(text);
    setShowComboFlash(true);
    setTimeout(() => setShowComboFlash(false), 900);
  }

  // ── End game ──────────────────────────────────────────────────────────
  const endGame = useCallback(() => {
    stateRef.current = 'over';
    setGameState('over');
    setFinalScore(scoreRef.current);
    const msgs = [
      'Tough crowd. Try again.',
      'Almost had it.',
      'The tees hit different when you drop them.',
      'Blame the delivery guy.',
    ];
    setGameOverMsg(msgs[Math.floor(Math.random() * msgs.length)]);
    cancelAnimationFrame(animIdRef.current);
  }, []);

  // ── Win game ──────────────────────────────────────────────────────────
  const winGame = useCallback(() => {
    stateRef.current = 'won';
    setGameState('won');
    setFinalScore(scoreRef.current);
    cancelAnimationFrame(animIdRef.current);
  }, []);

  // ── Main game loop ────────────────────────────────────────────────────
  const loop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background grid
    ctx.strokeStyle = 'rgba(30,30,30,0.6)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 80) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Danger zone at bottom
    ctx.fillStyle = 'rgba(255,68,68,0.04)';
    ctx.fillRect(0, H - 20, W, 20);
    ctx.strokeStyle = 'rgba(255,68,68,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, H - 20); ctx.lineTo(W, H - 20); ctx.stroke();

    if (stateRef.current !== 'playing') {
      animIdRef.current = requestAnimationFrame(loop);
      return;
    }

    const catcher = catcherRef.current!;
    const speed = 9;
    const keys = keysRef.current;
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) catcher.targetX -= speed;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) catcher.targetX += speed;

    // Catcher smoothing
    catcher.x += (catcher.targetX - catcher.x) * 0.18;
    catcher.x = Math.max(catcher.w / 2, Math.min(W - catcher.w / 2, catcher.x));

    // Spawn
    spawnTimerRef.current++;
    if (spawnTimerRef.current >= spawnIntervalRef.current) {
      itemsRef.current.push(spawnItem());
      spawnTimerRef.current = 0;
      spawnIntervalRef.current = Math.max(28, 90 - levelRef.current * 8);
    }

    // Level progression
    const newLevel = Math.min(8, 1 + Math.floor(caughtCountRef.current / 5));
    if (newLevel !== levelRef.current) {
      levelRef.current = newLevel;
      setLevel(newLevel);
    }

    // Update items
    const nextItems: FallingItem[] = [];
    let livesChanged = false;
    for (const item of itemsRef.current) {
      item.y += item.vy;
      item.x += item.vx;
      item.rotation += item.rotSpeed;
      if (item.x < 20 || item.x > W - 20) item.vx *= -1;

      // Draw
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.rotation);
      ctx.font = item.size + 'px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.isBomb ? '💣' : item.emoji, 0, 0);
      ctx.restore();

      // Collision
      const cx = catcher.x, cy = catcher.y;
      const hit =
        !item.caught && !item.missed &&
        item.y + item.size / 2 >= cy - catcher.h / 2 &&
        item.y - item.size / 2 <= cy + catcher.h / 2 &&
        item.x >= cx - catcher.w / 2 - 10 &&
        item.x <= cx + catcher.w / 2 + 10;

      if (hit) {
        if (item.isBomb) {
          livesRef.current = Math.max(0, livesRef.current - 1);
          comboRef.current = 1;
          setLives(livesRef.current);
          setCombo(1);
          spawnParticles(item.x, item.y, '#ff4444');
          if (livesRef.current <= 0) {endGame(); return;}
          livesChanged = true;
        } else {
          const pts = 10 * comboRef.current;
          scoreRef.current += pts;
          caughtCountRef.current++;
          comboRef.current++;
          setScore(scoreRef.current);
          setCombo(comboRef.current);
          spawnParticles(item.x, item.y, '#e8ff00');
          if (comboRef.current >= 5) flashCombo('×' + comboRef.current + ' COMBO!');
          if (caughtCountRef.current >= WIN_COUNT) {winGame(); return;}
        }
        continue; // remove from next list
      }

      if (item.y > H + 40) {
        if (!item.isBomb) {
          livesRef.current = Math.max(0, livesRef.current - 1);
          comboRef.current = 1;
          setLives(livesRef.current);
          setCombo(1);
          if (livesRef.current <= 0) {endGame(); return;}
          livesChanged = true;
        }
        continue;
      }

      nextItems.push(item);
    }
    itemsRef.current = nextItems;

    // Particles
    const nextParticles: ParticleObj[] = [];
    for (const p of particlesRef.current) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life -= p.decay;
      if (p.life > 0) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.globalAlpha = 1;
        nextParticles.push(p);
      }
    }
    particlesRef.current = nextParticles;

    // Draw catcher
    ctx.shadowBlur = 20; ctx.shadowColor = '#e8ff00';
    ctx.fillStyle = '#e8ff00';
    ctx.fillRect(catcher.x - catcher.w / 2, catcher.y - catcher.h / 2, catcher.w, catcher.h);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000';
    ctx.font = 'bold 9px DM Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('UNPLANNED', catcher.x, catcher.y + 3);

    animIdRef.current = requestAnimationFrame(loop);
  }, [endGame, winGame]); // eslint-disable-line

  // ── Start game ────────────────────────────────────────────────────────
  const startGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = canvas.width;
    const H = canvas.height;

    scoreRef.current = 0;
    livesRef.current = 3;
    comboRef.current = 1;
    levelRef.current = 1;
    caughtCountRef.current = 0;
    itemsRef.current = [];
    particlesRef.current = [];
    spawnTimerRef.current = 0;
    spawnIntervalRef.current = 90;
    catcherRef.current = {
      x: W / 2, y: H - 80,
      w: Math.min(120, W * 0.15), h: 8,
      targetX: W / 2,
    };

    setScore(0); setLives(3); setCombo(1); setLevel(1);
    stateRef.current = 'playing';
    setGameState('playing');
    cancelAnimationFrame(animIdRef.current);
    animIdRef.current = requestAnimationFrame(loop);
  }, [loop]);

  // ── Resize handler ────────────────────────────────────────────────────
  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (catcherRef.current) {
      catcherRef.current.w = Math.min(120, canvas.width * 0.15);
      catcherRef.current.y = canvas.height - 80;
    }
  }, []);

  // ── Setup event listeners ─────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const onKeyDown = (e: KeyboardEvent) => { keysRef.current[e.key] = true; };
    const onKeyUp = (e: KeyboardEvent) => { keysRef.current[e.key] = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (stateRef.current === 'playing' && catcherRef.current) {
        catcherRef.current.targetX = e.clientX;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (stateRef.current === 'playing' && catcherRef.current) {
        catcherRef.current.targetX = e.touches[0].clientX;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, {passive: true});
    window.addEventListener('resize', handleResize);

    // Start background loop (shows grid even on menu)
    animIdRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animIdRef.current);
    };
  }, [loop, handleResize]);

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div style={{position: 'fixed', inset: 0, background: '#080808', overflow: 'hidden'}}>
      {/* Canvas */}
      <canvas ref={canvasRef} style={{position: 'absolute', inset: 0}} />

      {/* Game UI overlay during play */}
      {gameState === 'playing' && (
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
          {/* Top HUD */}
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px'}}>
            <div style={{fontFamily: 'Bebas Neue', fontSize: '1.4rem', letterSpacing: '0.05em', color: '#f0ede6'}}>
              UN<span style={{color: '#e8ff00'}}>PLANNED</span>
            </div>
            <div style={{display: 'flex', gap: '32px'}}>
              {[
                {label: 'Score', val: score, accent: true},
                {label: 'Combo', val: `×${combo}`},
                {label: 'Level', val: level},
              ].map(h => (
                <div key={h.label} style={{textAlign: 'center'}}>
                  <div style={{fontFamily: 'DM Mono', fontSize: '0.55rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6b6b6b', marginBottom: '4px'}}>{h.label}</div>
                  <div style={{fontFamily: 'Bebas Neue', fontSize: '1.4rem', color: h.accent ? '#e8ff00' : '#f0ede6'}}>{h.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Center — 404 title */}
          <div style={{textAlign: 'center'}}>
            <div style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(6rem, 20vw, 14rem)', lineHeight: 0.85, letterSpacing: '0.02em', color: '#1e1e1e', userSelect: 'none'}}>
              4<span style={{color: '#e8ff00'}}>0</span>4
            </div>
            <div style={{fontFamily: 'DM Mono', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#6b6b6b', marginTop: '12px'}}>
              Catch the tees. Don't let them drop.
            </div>
            <div style={{display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '12px'}}>
              {[0, 1, 2].map(i => (
                <span key={i} style={{fontSize: '1.4rem', opacity: i >= lives ? 0.2 : 1, transition: 'opacity 0.3s'}}>
                  👕
                </span>
              ))}
            </div>
          </div>

          {/* Bottom HUD */}
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px'}}>
            <Link to="/" style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b6b6b', textDecoration: 'none', pointerEvents: 'all'}}>
              ← Homepage
            </Link>
            <div style={{fontFamily: 'DM Mono', fontSize: '0.65rem', letterSpacing: '0.08em', color: '#6b6b6b'}}>
              Move: <kbd style={{background: '#1e1e1e', border: '1px solid #2e2e2e', padding: '2px 6px', borderRadius: '2px'}}>←</kbd>{' '}
              <kbd style={{background: '#1e1e1e', border: '1px solid #2e2e2e', padding: '2px 6px', borderRadius: '2px'}}>→</kbd>{' '}
              or Mouse
            </div>
          </div>
        </div>
      )}

      {/* Combo flash */}
      {showComboFlash && (
        <div style={{
          position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)',
          fontFamily: 'Bebas Neue', fontSize: '2.5rem', letterSpacing: '0.1em',
          color: '#e8ff00', pointerEvents: 'none', textShadow: '0 0 30px rgba(232,255,0,0.5)',
          animation: 'fadeUp 0.9s ease forwards',
        }}>
          {comboText}
        </div>
      )}

      {/* ── Start Screen ── */}
      {gameState === 'menu' && (
        <OverlayScreen>
          <EyebrowLabel>404 — Page Not Found</EyebrowLabel>
          <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(3.5rem,10vw,8rem)', lineHeight: 0.85, letterSpacing: '0.02em', color: '#f0ede6', marginBottom: '24px'}}>
            YOU'RE<br />LOST.<br /><span style={{color: '#e8ff00'}}>GOOD.</span>
          </h1>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: '#6b6b6b', lineHeight: 1.8, marginBottom: '8px'}}>
            The page you're looking for doesn't exist.<br />
            But since you're here — catch falling tees.
          </p>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: '#f0ede6', lineHeight: 1.8, marginBottom: '40px'}}>
            Don't let them hit the ground.
          </p>
          <button onClick={startGame} style={gameBtnStyle}>Play to Escape →</button>
          <Link to="/" style={ghostBtnStyle}>Take Me Home</Link>
        </OverlayScreen>
      )}

      {/* ── Game Over Screen ── */}
      {gameState === 'over' && (
        <OverlayScreen>
          <EyebrowLabel>Game Over</EyebrowLabel>
          <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(3.5rem,10vw,8rem)', lineHeight: 0.85, letterSpacing: '0.02em', color: '#f0ede6', marginBottom: '16px'}}>
            DROPPED<br /><span style={{color: '#e8ff00'}}>THE FIT.</span>
          </h1>
          <div style={{fontFamily: 'Bebas Neue', fontSize: '2rem', color: '#e8ff00', letterSpacing: '0.05em', marginBottom: '12px'}}>
            Score: {finalScore}
          </div>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: '#6b6b6b', lineHeight: 1.8, marginBottom: '40px'}}>
            {gameOverMsg}
          </p>
          <button onClick={startGame} style={gameBtnStyle}>Try Again →</button>
          <Link to="/" style={ghostBtnStyle}>Go to Homepage</Link>
        </OverlayScreen>
      )}

      {/* ── Win Screen ── */}
      {gameState === 'won' && (
        <OverlayScreen>
          <EyebrowLabel>Legend Status</EyebrowLabel>
          <h1 style={{fontFamily: 'Bebas Neue', fontSize: 'clamp(3.5rem,10vw,8rem)', lineHeight: 0.85, letterSpacing: '0.02em', color: '#f0ede6', marginBottom: '16px'}}>
            CAUGHT<br /><span style={{color: '#e8ff00'}}>EVERYTHING.</span>
          </h1>
          <div style={{fontFamily: 'Bebas Neue', fontSize: '2rem', color: '#e8ff00', letterSpacing: '0.05em', marginBottom: '12px'}}>
            Score: {finalScore}
          </div>
          <p style={{fontFamily: 'DM Mono', fontSize: '0.8rem', color: '#6b6b6b', lineHeight: 1.8, marginBottom: '40px'}}>
            You've earned it. Go cop something real.
          </p>
          <Link to="/collections/all" style={gameBtnStyle}>Shop Collection 001 →</Link>
          <button onClick={startGame} style={ghostBtnStyle}>Play Again</button>
        </OverlayScreen>
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translate(-50%, -30%); }
          to { opacity: 1; transform: translate(-50%, -50%); }
        }
      `}</style>
    </div>
  );
}

// ── Shared styled sub-components ─────────────────────────────────────────
function OverlayScreen({children}: {children: React.ReactNode}) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px', textAlign: 'center',
      background: 'radial-gradient(ellipse at center, rgba(8,8,8,0.7) 0%, rgba(8,8,8,0.95) 70%)',
    }}>
      {children}
    </div>
  );
}

function EyebrowLabel({children}: {children: React.ReactNode}) {
  return (
    <div style={{fontFamily: 'DM Mono', fontSize: '0.6rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#e8ff00', marginBottom: '24px'}}>
      {children}
    </div>
  );
}

const gameBtnStyle: React.CSSProperties = {
  display: 'inline-block',
  background: '#e8ff00',
  color: '#000',
  border: 'none',
  padding: '14px 40px',
  fontFamily: 'DM Mono, monospace',
  fontSize: '0.75rem',
  fontWeight: 500,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  textDecoration: 'none',
  cursor: 'pointer',
  marginBottom: '12px',
  transition: 'background 0.2s',
};

const ghostBtnStyle: React.CSSProperties = {
  display: 'inline-block',
  background: 'none',
  color: '#6b6b6b',
  border: '1px solid #1e1e1e',
  padding: '12px 32px',
  fontFamily: 'DM Mono, monospace',
  fontSize: '0.7rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  textDecoration: 'none',
  cursor: 'pointer',
  transition: 'all 0.2s',
};
