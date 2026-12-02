import { forwardRef, useId, type CSSProperties, type ReactNode } from 'react';
import type { Artist, Data, SlideId } from '../types';
import { Blob, Contours, Cover, Mark, hash, mulberry32, themeById, type Theme } from '../art';
import { fill, fmt } from '../defaults';

interface FrameProps {
  d: Data;
  t: Theme;
  idx: number;
  accent: number;
  children: ReactNode;
  blob?: { cx: number; cy: number; r: number; blur?: number; opacity?: number };
  className?: string;
  bare?: boolean;
}

/** 360×640 card shell: background art, content area and the Larpify footer. */
const Frame = forwardRef<HTMLDivElement, FrameProps>(function Frame({ d, t, idx, accent, children, blob, className = '', bare = false }, ref) {
  const a = t.accents[accent % 4];
  const b = t.accents[(accent + 1) % 4];
  const style = {
    background: t.bg,
    color: t.ink,
    '--ink': t.ink,
    '--muted': t.muted,
    '--bg': t.bg,
    '--a': a,
    '--b': b,
    '--c': t.accents[(accent + 2) % 4],
    '--e': t.accents[(accent + 3) % 4],
  } as CSSProperties;
  const seed = d.seed * 31 + idx;
  const footer = d.profile.footer.trim();
  return (
    <div ref={ref} className={`card ${className}`} style={style}>
      {!bare && <Contours seed={seed} color={a} />}
      {blob && <Blob seed={seed} colors={[a, b]} cx={blob.cx} cy={blob.cy} r={blob.r} blur={blob.blur} opacity={blob.opacity} />}
      {bare ? children : <div className="card-body">{children}</div>}
      {footer && (
        <div className="card-foot">
          <Mark color={a} size={12} />
          <span>{footer}</span>
        </div>
      )}
    </div>
  );
});

type SlideProps = { d: Data; idx: number };

/* 1 ─ first track of the year */
function IntroTrack({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const tr = d.introTrack.track;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={1} blob={{ cx: 335, cy: 560, r: 95, opacity: 0.9 }} className="s-introtrack center-body">
      <p className="eyebrow">{fill(d.introTrack.headline, d)}</p>
      <div className="vinyl-wrap">
        <div className="vinyl" />
        <Cover src={tr.cover} label={tr.title} theme={t} className="big-cover" />
      </div>
      <h2 className="display lg">{tr.title}</h2>
      <p className="lead">{tr.artist}</p>
      {d.introTrack.date && <span className="chip">{d.introTrack.date}</span>}
    </Frame>
  );
}

/* 2 ─ minutes */
function Minutes({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const m = d.minutes;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={2} blob={{ cx: 335, cy: 545, r: 95, opacity: 0.9 }} className="s-minutes center-body">
      <p className="eyebrow">{fill(m.headline, d)}</p>
      <div className="mega">{fmt(m.minutes)}</div>
      {m.note && <p className="lead">{fill(m.note, d)}</p>}
      {m.peakDay && (
        <div className="stat-box">
          <span className="muted">Seu dia mais intenso</span>
          <strong>{m.peakDay}</strong>
          {m.peakMinutes > 0 && <span className="accent">{fmt(m.peakMinutes)} minutos</span>}
        </div>
      )}
    </Frame>
  );
}

/* 3 ─ listening age */
function Age({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const diff = d.age.age - d.age.lastYear;
  const abs = Math.abs(diff);
  const line = diff === 0 ? 'Igual ao ano passado.' : `São ${abs} ${abs === 1 ? 'ano' : 'anos'} a ${diff > 0 ? 'mais' : 'menos'} que no ano passado.`;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={1} blob={{ cx: 320, cy: 90, r: 80, opacity: 0.9 }} className="s-age center-body">
      <p className="eyebrow">{fill(d.age.headline, d)}</p>
      <div className="age-num">{d.age.age}</div>
      <p className="lead strong">{line}</p>
      {d.age.note && <p className="small">{fill(d.age.note, d)}</p>}
    </Frame>
  );
}

/* 4 ─ genres */
function Genres({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={3} className="s-genres">
      <p className="eyebrow center">{fill(d.genres.headline, d)}</p>
      <ol className="genre-stack">
        {d.genres.items.slice(0, 5).map((g, i) => (
          <li key={i} style={{ background: t.accents[(i + 3) % 4], color: t.bg, width: `${100 - i * 9}%` }}>
            <span className="num">{i + 1}</span>
            <span className="g">{g}</span>
          </li>
        ))}
      </ol>
      {d.genres.note && <p className="lead">{fill(d.genres.note, d)}</p>}
    </Frame>
  );
}

/* 5 ─ status */
function Rich({ text, d }: { text: string; d: Data }) {
  const parts = fill(text, d).split(/\{estilos\}/i);
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <strong>{d.status.styles}</strong>}
        </span>
      ))}
    </>
  );
}

function Status({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={2} blob={{ cx: 180, cy: 300, r: 140, blur: 18, opacity: 0.4 }} className="s-status center-body">
      <p className="eyebrow">{fill(d.status.headline, d)}</p>
      <h2 className="display xl">{d.status.title}</h2>
      <div className="orb">
        <Mark size={54} color="var(--bg)" />
      </div>
      <p className="lead">
        <Rich text={d.status.description} d={d} />
      </p>
    </Frame>
  );
}

/* 6 ─ top song */
function TopSong({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const s = d.topSongs.items[0];
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={1} blob={{ cx: 180, cy: 165, r: 122, blur: 6, opacity: 0.85 }} className="s-hero center-body">
      {s && (
        <>
          <Cover src={s.cover} label={s.title} theme={t} className="hero-cover" />
          <p className="eyebrow">{fill(d.topSong.headline, d)}</p>
          <h2 className="display lg">{s.title}</h2>
          <p className="lead clamp">{s.artist}</p>
          <p className="small label">Total de reproduções</p>
          <div className="big-stat">{fmt(s.plays)}</div>
          {d.topSong.note && <p className="small">{fill(d.topSong.note, d)}</p>}
        </>
      )}
    </Frame>
  );
}

/* 7 ─ top songs */
function TopSongs({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={0} blob={{ cx: 345, cy: 600, r: 80, opacity: 0.8 }} className="s-list">
      <h2 className="display md">{fill(d.topSongs.headline, d)}</h2>
      <ol className="rank-list">
        {d.topSongs.items.slice(0, 5).map((s, i) => (
          <li key={i}>
            <span className="rank">{i + 1}</span>
            <Cover src={s.cover} label={s.title} theme={t} />
            <div className="meta">
              <strong>{s.title}</strong>
              <span>{s.artist}</span>
            </div>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/* collectible artist card — used big (slide 8) and small (slide 9) */
function Sparkles({ seed, n = 70 }: { seed: number; n?: number }) {
  const rand = mulberry32(seed);
  return (
    <svg className="tc-sparkles" viewBox="0 0 264 400" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const x = rand() * 264;
        const y = 120 + Math.pow(rand(), 1.6) * 200;
        const r = 0.6 + rand() * (i % 9 === 0 ? 3.2 : 1.4);
        const o = 0.25 + rand() * 0.6;
        return i % 9 === 0 ? (
          <path key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 4).toFixed(2)})`} d="M0-4C.4-1 1-.4 4 0 1 .4.4 1 0 4-.4 1-1 .4-4 0-1-.4-.4-1 0-4z" fill="#fff" opacity={o} />
        ) : (
          <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(r / 2).toFixed(2)} fill="#fff" opacity={o} />
        );
      })}
    </svg>
  );
}

function CollectCard({ d, t, a, n, accent }: { d: Data; t: Theme; a: Artist; n: number; accent: number }) {
  const gid = useId().replace(/:/g, '');
  const style = {
    '--a': t.accents[accent % 4],
    '--b': t.accents[(accent + 1) % 4],
    '--c': t.accents[(accent + 2) % 4],
    '--e': t.accents[(accent + 3) % 4],
  } as CSSProperties;
  const serial = 100 + (hash(a.name || '?') % 900);
  const spine = fill(d.topArtist.spine, d).replace(/\{n\}/g, String(n));
  return (
    <div className="tc" style={style}>
      <svg className="tc-grain" aria-hidden>
        <filter id={`grain${gid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${gid})`} />
      </svg>
      <div className="tc-main">
        <div className="tc-photo">
          <Cover src={a.image} label={a.name || '?'} theme={t} round className={d.topArtist.grayscale ? 'bw' : ''} />
        </div>
        <Sparkles seed={d.seed * 17 + n} />
        <strong className="tc-name">{a.name || 'Artista'}</strong>
        <div className="tc-rule" />
        <div className="tc-stats">
          <div>
            <span className="tc-label">Top fã %</span>
            <span className="tc-value">{a.fanPercent}</span>
          </div>
          <div>
            <span className="tc-label">Fã global #</span>
            <span className="tc-value">{fmt(a.fanRank)}</span>
            {a.tied && <span className="tc-tied">Empate</span>}
          </div>
        </div>
      </div>
      <div className="tc-spine">
        <span className="tc-brand">
          <Mark size={13} color="currentColor" /> Larpify {d.profile.year}
        </span>
        <span className="tc-spine-txt">{spine}</span>
        <span className="tc-serial">{serial}</span>
      </div>
    </div>
  );
}

/* 8 ─ top artist */
function TopArtist({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const a = d.topArtists.items[0];
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={2} bare className="s-tcard">
      <div className="tc-glow" />
      <h2 className="tc-title">{fill(d.topArtist.headline, d)}</h2>
      <div className="tc-slot">{a && <CollectCard d={d} t={t} a={a} n={1} accent={2} />}</div>
    </Frame>
  );
}

/* 9 ─ top artists: collage of cards + numbered list */
const COLLAGE: { left: number; top: number; s: number; rot: number }[] = [
  { left: 8, top: 0, s: 0.44, rot: -2.5 },
  { left: 165, top: 12, s: 0.44, rot: 2 },
  { left: 0, top: 200, s: 0.33, rot: -2 },
  { left: 104, top: 206, s: 0.33, rot: 1.5 },
  { left: 208, top: 198, s: 0.33, rot: -1 },
];

function TopArtists({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const items = d.topArtists.items.slice(0, 5);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={0} className="s-artists">
      <h2 className="display md center">{fill(d.topArtists.headline, d)}</h2>
      <div className="collage">
        {items.map((a, i) => {
          const p = COLLAGE[i];
          return (
            <div key={i} className="collage-item" style={{ left: p.left, top: p.top, width: 316 * p.s, height: 422 * p.s, transform: `rotate(${p.rot}deg)`, zIndex: i === 1 ? 1 : 2 }}>
              <div style={{ transform: `scale(${p.s})`, transformOrigin: 'top left', width: 316, height: 422 }}>
                <CollectCard d={d} t={t} a={a} n={i + 1} accent={[2, 3, 0, 1, 2][i]} />
              </div>
            </div>
          );
        })}
      </div>
      <ol className="mini-rank">
        {items.map((a, i) => (
          <li key={i}>
            <span>{i + 1}</span>
            <strong>{a.name}</strong>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/* 10 ─ summary */
function Summary({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const top = d.topArtists.items[0];
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={0} blob={{ cx: 335, cy: 575, r: 70, opacity: 0.85 }} className="s-summary">
      <p className="eyebrow center">{fill(d.summary.headline, d)}</p>
      <Cover src={top?.image ?? null} label={top?.name ?? d.profile.name} theme={t} className="sum-photo" />
      <div className="sum-cols">
        <div>
          <span className="sum-label">Top artistas</span>
          <ol>
            {d.topArtists.items.slice(0, 5).map((a, i) => (
              <li key={i}>
                <span>{i + 1}</span> {a.name}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <span className="sum-label">Top músicas</span>
          <ol>
            {d.topSongs.items.slice(0, 5).map((s, i) => (
              <li key={i}>
                <span>{i + 1}</span> {s.title}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="sum-grid">
        <div>
          <span className="sum-label">Minutos ouvidos</span>
          <strong>{fmt(d.minutes.minutes)}</strong>
        </div>
        <div>
          <span className="sum-label">Gênero favorito</span>
          <strong>{d.genres.items[0]}</strong>
        </div>
      </div>
    </Frame>
  );
}

const wrap = (f: (p: SlideProps, r: React.Ref<HTMLDivElement>) => JSX.Element) => forwardRef<HTMLDivElement, SlideProps>(f);

export const SLIDES: Record<SlideId, React.ForwardRefExoticComponent<SlideProps & React.RefAttributes<HTMLDivElement>>> = {
  introTrack: wrap(IntroTrack),
  minutes: wrap(Minutes),
  age: wrap(Age),
  genres: wrap(Genres),
  status: wrap(Status),
  topSong: wrap(TopSong),
  topSongs: wrap(TopSongs),
  topArtist: wrap(TopArtist),
  topArtists: wrap(TopArtists),
  summary: wrap(Summary),
};
