/** Colours of the retrospective design (one per slide family). */
export const INK = {
  salmon: '#f29e98',
  cyan: '#52c6cd',
  lavender: '#a1a0f6',
  lime: '#d3e98f',
  sky: '#8ebdfc',
} as const;

/** Dark base shared by every card. */
export const CARD_BG = '#1e1e1e';

const PLACEHOLDER = [INK.salmon, INK.cyan, INK.lavender, INK.lime];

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
  round = false,
  className = '',
  style,
}: {
  src: string | null;
  label: string;
  round?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const cls = `cover ${round ? 'round' : ''} ${className}`;
  if (src) return <img className={cls} src={src} alt="" style={style} />;
  const h = hash(label || '?');
  const a = PLACEHOLDER[h % 4];
  const b = PLACEHOLDER[(h >>> 3) % 4 === h % 4 ? ((h % 4) + 1) % 4 : (h >>> 3) % 4];
  const initials = (label || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <div className={`${cls} placeholder`} style={{ background: `linear-gradient(${h % 360}deg, ${a}, ${b})`, ...style }}>
      <span style={{ color: CARD_BG }}>{initials}</span>
    </div>
  );
}
