import {readFileSync, writeFileSync} from 'fs';

let src = readFileSync('app/routes/products.$handle.tsx', 'utf8');

// Fix color swatch selected border/outline
src = src.replace(
  `border: \`2px solid \${isSelected ? 'var(--accent)' : 'transparent'}\``,
  `border: \`2px solid \${isSelected ? 'var(--fg)' : 'transparent'}\``
);
src = src.replace(
  `outline: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)'`,
  `outline: isSelected ? '1px solid var(--fg)' : '1px solid var(--border)'`
);

// Fix size button selected border
src = src.replace(
  `border: \`1px solid \${isSelected ? 'var(--accent)' : isUnavailable ? '#1a1a1a' : 'var(--border)'}\``,
  `border: \`1px solid \${isSelected ? 'var(--fg)' : isUnavailable ? 'rgba(212,196,160,0.08)' : 'var(--border)'}\``
);

// Fix size button selected color
src = src.replace(
  `color: isSelected ? 'var(--accent)' : isUnavailable ? 'var(--fg-muted)' : 'var(--fg)'`,
  `color: isSelected ? 'var(--fg)' : isUnavailable ? 'var(--fg-muted)' : 'var(--fg)'`
);

// Fix size button selected bg
src = src.replace(
  `background: isSelected ? 'rgba(212,196,160,0.10)' : 'none'`,
  `background: isSelected ? 'rgba(212,196,160,0.12)' : 'none'`
);

// Fix stock status color
src = src.replace(
  `color: isAvailable ? 'var(--accent)' : '#ff4444'`,
  `color: isAvailable ? 'var(--fg)' : '#ff6b6b'`
);

// Fix size guide button color
src = src.replace(
  `color: 'var(--accent)', fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.6rem', letterSpacing: '0.1em', cursor: 'pointer', marginLeft: '12px', textDecoration: 'underline'`,
  `color: 'var(--fg-muted)', fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '0.6rem', letterSpacing: '0.1em', cursor: 'pointer', marginLeft: '12px', textDecoration: 'underline'`
);

// Fix shipping note checkmark
src = src.replace(
  `<span style={{color: 'var(--accent)'}}>✓</span>`,
  `<span style={{color: 'var(--fg)'}}>✓</span>`
);

// Fix shipping note returns link
src = src.replace(
  `color: 'var(--accent)', textDecoration: 'none'}}>7-day returns</Link>`,
  `color: 'var(--fg-muted)', textDecoration: 'underline'}}>7-day returns</Link>`
);

// Fix accordion '+' color
src = src.replace(
  `color: 'var(--accent)', fontSize: '1rem', fontFamily: 'Poppins, system-ui, sans-serif'`,
  `color: 'var(--fg-muted)', fontSize: '1rem', fontFamily: 'Poppins, system-ui, sans-serif'`
);

// Fix product title
src = src.replace(
  `fontSize: '2.2rem', letterSpacing: '0.05em', color: 'var(--fg)', lineHeight: 0.95, marginBottom: '16px'`,
  `fontSize: '2.2rem', fontWeight: 400, letterSpacing: '0.02em', color: 'var(--fg)', lineHeight: 1.1, marginBottom: '16px'`
);

// Fix price font (Poppins better for numbers)
src = src.replace(
  `fontFamily: 'Lora, Georgia, serif', fontSize: '1.6rem', color: 'var(--fg)', letterSpacing: '0.03em', marginBottom: '8px'`,
  `fontFamily: 'Poppins, system-ui, sans-serif', fontSize: '1.5rem', fontWeight: 400, color: 'var(--fg)', letterSpacing: '0.01em', marginBottom: '8px'`
);

// Fix ATC button color (was accent yellow)
src = src.replace(
  `background: isAvailable ? 'var(--accent)' : 'var(--border)'`,
  `background: isAvailable ? 'var(--fg)' : 'var(--border)'`
);
src = src.replace(
  `color: isAvailable ? '#000' : 'var(--fg-muted)'`,
  `color: isAvailable ? 'var(--bg)' : 'var(--fg-muted)'`
);
// Add border-radius to ATC
src = src.replace(
  `cursor: isAvailable ? 'pointer' : 'not-allowed',\n                transition: 'background 0.2s',`,
  `cursor: isAvailable ? 'pointer' : 'not-allowed',\n                borderRadius: '9999px',\n                transition: 'background 0.4s',`
);

writeFileSync('app/routes/products.$handle.tsx', src, 'utf8');
console.log('Product page fixes applied.');
