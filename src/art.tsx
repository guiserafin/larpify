import { useId } from 'react';

export interface Theme {
  id: string;
  name: string;
  bg: string;
  ink: string;
  muted: string;
  accents: [string, string, string, string];
}

export const THEMES: Theme[] = [
  { id: 'holo', name: 'Holográfica', bg: '#121027', ink: '#f3f1ff', muted: '#a9a5cf', accents: ['#5e4ee6', '#bdeee4', '#f6c56b', '#7bb8ee'] },
  { id: 'aurora', name: 'Aurora', bg: '#0d0c12', ink: '#f6f3ea', muted: '#a8a4b5', accents: ['#c6f432', '#ff5e3a', '#8a6bff', '#ff9ec7'] },
  { id: 'oceano', name: 'Oceano', bg: '#06141a', ink: '#ecfbf8', muted: '#93b4b8', accents: ['#2ee6c5', '#3d7bff', '#f5f06b', '#ff7d6b'] },
  { id: 'brasa', name: 'Brasa', bg: '#150909', ink: '#fff1e6', muted: '#c2a399', accents: ['#ffb21a', '#ff3d2e', '#ffd9c2', '#c03bff'] },
  { id: 'neon', name: 'Neon', bg: '#09090b', ink: '#ffffff', muted: '#9a9aa6', accents: ['#e8ff3a', '#ff3dcb', '#38d1ff', '#ff8a00'] },
  { id: 'terra', name: 'Terra', bg: '#12110b', ink: '#f7f2e4', muted: '#b3ab92', accents: ['#e9c46a', '#2a9d8f', '#e76f51', '#a3c4f3'] },
];

export const themeById = (id: string) => THEMES.find((t) => t.id === id) ?? THEMES[0];

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];

function smoothClosed(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

interface Harm { k: number; amp: number; phase: number }

function ring(cx: number, cy: number, r: number, harms: Harm[], drift: number, points = 48): string {
  const pts: Pt[] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    let f = 1;
    for (const h of harms) f += h.amp * Math.sin(h.k * a + h.phase + drift * h.k * 0.35);
    pts.push([cx + r * f * Math.cos(a), cy + r * f * Math.sin(a)]);
  }
  return smoothClosed(pts);
}

function harmonics(rand: () => number, count: number, scale: number): Harm[] {
  return Array.from({ length: count }, (_, i) => ({
    k: i + 2,
    amp: (rand() * scale) / (i + 1.2),
    phase: rand() * Math.PI * 2,
  }));
}

/** Topographic contour lines that fill the whole card. */
export function Contours({ seed, color, opacity = 0.22 }: { seed: number; color: string; opacity?: number }) {
  const rand = mulberry32(seed * 977 + 13);
  const centers = [0, 1].map(() => ({
    x: 40 + rand() * 280,
    y: 60 + rand() * 520,
    h: harmonics(rand, 4, 0.22),
    n: 9 + Math.floor(rand() * 5),
    step: 16 + rand() * 10,
  }));
  return (
    <svg className="art-layer" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {centers.map((c, ci) =>
        Array.from({ length: c.n }, (_, j) => (
          <path
            key={`${ci}-${j}`}
            d={ring(c.x, c.y, 10 + j * c.step, c.h, j)}
            fill="none"
            stroke={color}
            strokeWidth={j % 4 === 3 ? 1.1 : 0.6}
            opacity={opacity * (1 - j / (c.n * 1.6))}
          />
        )),
      )}
    </svg>
  );
}

/** A soft, shape-shifting gradient blob. */
export function Blob({
  seed,
  colors,
  cx,
  cy,
  r,
  animate = true,
  blur = 0,
  opacity = 1,
}: {
  seed: number;
  colors: [string, string];
  cx: number;
  cy: number;
  r: number;
  animate?: boolean;
  blur?: number;
  opacity?: number;
}) {
  const id = useId().replace(/:/g, '');
  const rand = mulberry32(seed * 131 + 7);
  const h = harmonics(rand, 3, 0.32);
  const d1 = ring(cx, cy, r, h, 0, 32);
  const d2 = ring(cx, cy, r, h, 2.4, 32);
  const d3 = ring(cx, cy, r, h, 4.8, 32);
  const angle = Math.floor(rand() * 360);
  return (
    <svg className="art-layer" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ opacity }}>
      <defs>
        <linearGradient id={`g${id}`} gradientTransform={`rotate(${angle} .5 .5)`}>
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
        {blur > 0 && (
          <filter id={`f${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        )}
      </defs>
      <path d={d1} fill={`url(#g${id})`} filter={blur > 0 ? `url(#f${id})` : undefined}>
        {animate && (
          <animate attributeName="d" dur="9s" repeatCount="indefinite" values={`${d1};${d2};${d3};${d1}`} calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" />
        )}
      </path>
    </svg>
  );
}

/** Larpify mark: a four-point sparkle. */
export function Mark({ size = 14, color }: { size?: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path d="M32 2c2.6 17.4 12.6 27.4 30 30-17.4 2.6-27.4 12.6-30 30-2.6-17.4-12.6-27.4-30-30C19.4 29.4 29.4 19.4 32 2z" fill={color} />
    </svg>
  );
}

export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Image, or a generated placeholder cover when no image was uploaded. */
export function Cover({
  src,
  label,
  theme,
  round = false,
  className = '',
  style,
}: {
  src: string | null;
  label: string;
  theme: Theme;
  round?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const cls = `cover ${round ? 'round' : ''} ${className}`;
  if (src) return <img className={cls} src={src} alt="" style={style} />;
  const h = hash(label || '?');
  const a = theme.accents[h % 4];
  const b = theme.accents[(h >>> 3) % 4 === h % 4 ? (h % 4 + 1) % 4 : (h >>> 3) % 4];
  const initials = (label || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <div
      className={`${cls} placeholder`}
      style={{ background: `linear-gradient(${h % 360}deg, ${a}, ${b})`, ...style }}
    >
      <span style={{ color: theme.bg }}>{initials}</span>
    </div>
  );
}
