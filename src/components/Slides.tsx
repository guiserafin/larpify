import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import type { Data, SlideId } from '../types';
import { Blob, Contours, Cover, Mark, mulberry32, themeById, type Theme } from '../art';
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
  return (
    <div ref={ref} className={`card ${className}`} style={style}>
      {!bare && <Contours seed={seed} color={a} />}
      {blob && <Blob seed={seed} colors={[a, b]} cx={blob.cx} cy={blob.cy} r={blob.r} blur={blob.blur} opacity={blob.opacity} />}
      {!bare && (
        <div className="card-top">
          <span className="brand">
            <Mark color={a} /> Larpify
          </span>
          <span className="year">{d.profile.year}</span>
        </div>
      )}
      {bare ? children : <div className="card-body">{children}</div>}
    </div>
  );
});

type SlideProps = { d: Data; idx: number };

function Intro({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={0} blob={{ cx: 180, cy: 250, r: 120 }} className="s-intro">
      <div className="intro-avatar">
        <Cover src={d.profile.avatar} label={d.profile.name} theme={t} round />
      </div>
      <h1 className="display xl">{fill(d.intro.headline, d)}</h1>
      <p className="lead">{fill(d.intro.sub, d)}</p>
    </Frame>
  );
}

function IntroTrack({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const tr = d.introTrack.track;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={1} blob={{ cx: 300, cy: 130, r: 110, opacity: 0.9 }} className="s-introtrack">
      <p className="eyebrow">{fill(d.introTrack.headline, d)}</p>
      <div className="vinyl-wrap">
        <div className="vinyl" />
        <Cover src={tr.cover} label={tr.title} theme={t} className="big-cover" />
      </div>
      <h2 className="display lg">{tr.title}</h2>
      <p className="lead">{tr.artist}</p>
      <span className="chip">{d.introTrack.date}</span>
    </Frame>
  );
}

function Minutes({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const m = d.minutes;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={2} blob={{ cx: 340, cy: 170, r: 90, opacity: 0.9 }} className="s-minutes">
      <p className="eyebrow">{fill(m.headline, d)}</p>
      <div className="mega">{fmt(m.minutes)}</div>
      <p className="mega-unit">minutos ouvindo música</p>
      <p className="lead">{fill(m.percentile, d)}</p>
      <div className="stat-box">
        <span className="muted">Seu dia mais intenso</span>
        <strong>{m.peakDay}</strong>
        <span className="accent">{fmt(m.peakMinutes)} minutos</span>
      </div>
    </Frame>
  );
}

function Genres({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={3} className="s-genres">
      <p className="eyebrow">{fill(d.genres.headline, d)}</p>
      <ol className="genre-stack">
        {d.genres.items.slice(0, 5).map((g, i) => (
          <li key={i} style={{ background: t.accents[(i + 3) % 4], color: t.bg, width: `${100 - i * 9}%` }}>
            <span className="num">{i + 1}</span>
            <span className="g">{g}</span>
          </li>
        ))}
      </ol>
      <p className="lead">{fill(d.genres.note, d)}</p>
    </Frame>
  );
}

function TopSongs({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={0} blob={{ cx: 330, cy: 90, r: 90, opacity: 0.85 }} className="s-list">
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

function TopSong({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const s = d.topSongs.items[0];
  if (!s) return <Frame ref={ref} d={d} t={t} idx={idx} accent={1}>{null}</Frame>;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={1} blob={{ cx: 180, cy: 240, r: 150, blur: 8, opacity: 0.85 }} className="s-hero">
      <p className="eyebrow">{fill(d.topSong.headline, d)}</p>
      <Cover src={s.cover} label={s.title} theme={t} className="hero-cover" />
      <h2 className="display lg">{s.title}</h2>
      <p className="lead">{s.artist}</p>
      <div className="pill-stat">
        <strong>{fmt(s.plays)}</strong> plays
      </div>
      <p className="small">{fill(d.topSong.note, d)}</p>
    </Frame>
  );
}

function TopArtists({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const [first, ...rest] = d.topArtists.items.slice(0, 5);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={2} className="s-artists">
      <h2 className="display md">{fill(d.topArtists.headline, d)}</h2>
      {first && (
        <div className="artist-first">
          <Cover src={first.image} label={first.name} theme={t} round />
          <div>
            <span className="rank">1</span>
            <strong>{first.name}</strong>
          </div>
        </div>
      )}
      <ol className="rank-list compact" start={2}>
        {rest.map((a, i) => (
          <li key={i}>
            <span className="rank">{i + 2}</span>
            <Cover src={a.image} label={a.name} theme={t} round />
            <div className="meta">
              <strong>{a.name}</strong>
              <span>{fmt(a.minutes)} min</span>
            </div>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

function Sparkles({ seed, n = 70 }: { seed: number; n?: number }) {
  const rand = mulberry32(seed);
  return (
    <svg className="tc-sparkles" viewBox="0 0 264 400" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        // denser around the lower edge of the photo, fading downwards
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

function TopArtist({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const a = d.topArtists.items[0];
  const ta = d.topArtist;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={2} bare className="s-tcard">
      <div className="tc-glow" />
      <h2 className="tc-title">{fill(ta.headline, d)}</h2>
      <div className="tc">
        <svg className="tc-grain" aria-hidden>
          <filter id={`grain${idx}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#grain${idx})`} />
        </svg>
        <div className="tc-main">
          <div className="tc-photo">
            <Cover src={a?.image ?? null} label={a?.name ?? '?'} theme={t} round className={ta.grayscale ? 'bw' : ''} />
          </div>
          <Sparkles seed={d.seed * 17 + idx} />
          <strong className="tc-name">{a?.name ?? 'Artista'}</strong>
          <div className="tc-rule" />
          <div className="tc-stats">
            <div>
              <span className="tc-label">Top fan %</span>
              <span className="tc-value">{ta.fanPercent}</span>
            </div>
            <div>
              <span className="tc-label">Global fan #</span>
              <span className="tc-value">{new Intl.NumberFormat('en-US').format(Math.round(ta.globalRank || 0))}</span>
              {ta.tied && <span className="tc-tied">Tied</span>}
            </div>
          </div>
        </div>
        <div className="tc-spine">
          <span className="tc-brand">
            <Mark size={13} color="currentColor" /> Larpify {d.profile.year}
          </span>
          <span className="tc-spine-txt">{fill(ta.spine, d)}</span>
          <span className="tc-serial">{ta.serial}</span>
        </div>
      </div>
      <div className="tc-foot">
        <span className="tc-badge">
          <Mark size={18} color="var(--bg)" />
        </span>
        <span>larpify</span>
      </div>
    </Frame>
  );
}

function Album({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const al = d.album;
  const others = d.topSongs.items.slice(1, 4);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={0} className="s-album">
      <p className="eyebrow">{fill(al.headline, d)}</p>
      <div className="crate">
        {others.map((s, i) => (
          <Cover key={i} src={s.cover} label={s.title} theme={t} className={`crate-back b${i}`} />
        ))}
        <Cover src={al.cover} label={al.title} theme={t} className="crate-front" />
      </div>
      <h2 className="display lg">{al.title}</h2>
      <p className="lead">{al.artist}</p>
      <div className="pill-stat">
        <strong>{fmt(al.plays)}</strong> faixas tocadas
      </div>
      <p className="small">{fill(al.note, d)}</p>
    </Frame>
  );
}

function Age({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const diff = d.age.age - d.age.lastYear;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={1} blob={{ cx: 180, cy: 300, r: 118 }} className="s-age">
      <p className="eyebrow">{fill(d.age.headline, d)}</p>
      <div className="age-num">{d.age.age}</div>
      <div className="age-compare">
        <span>
          Ano passado <strong>{d.age.lastYear}</strong>
        </span>
        <span className="delta">
          {diff === 0 ? '=' : diff > 0 ? `+${diff}` : diff} {Math.abs(diff) === 1 ? 'ano' : 'anos'}
        </span>
      </div>
      <p className="lead">{fill(d.age.note, d)}</p>
    </Frame>
  );
}

function Status({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={2} blob={{ cx: 180, cy: 330, r: 170, blur: 14, opacity: 0.7 }} className="s-status">
      <p className="eyebrow">{fill(d.status.headline, d)}</p>
      <div className="badge">
        <Mark size={28} color="var(--bg)" />
      </div>
      <h2 className="display xl">{d.status.title}</h2>
      <p className="lead">{fill(d.status.description, d)}</p>
    </Frame>
  );
}

function Twin({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const g = d.twin.gift;
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={3} className="s-twin">
      <p className="eyebrow">{fill(d.twin.headline, d)}</p>
      <div className="pin-wrap">
        <div className="pulse" />
        <div className="pin" />
      </div>
      <h2 className="display xl">{d.twin.city}</h2>
      <p className="country">{d.twin.country}</p>
      <p className="small">{fill(d.twin.note, d)}</p>
      <div className="gift">
        <Cover src={g.cover} label={g.title} theme={t} />
        <div className="meta">
          <strong>{g.title}</strong>
          <span>{g.artist}</span>
        </div>
      </div>
    </Frame>
  );
}

function Summary({ d, idx }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const t = themeById(d.theme);
  const hero = d.topArtists.items[0];
  return (
    <Frame ref={ref} d={d} t={t} idx={idx} accent={0} className="s-summary">
      <div className="sum-hero">
        <Cover src={d.profile.avatar ?? hero?.image ?? null} label={d.profile.name} theme={t} />
        <div>
          <span className="muted">{fill(d.summary.headline, d)}</span>
          <strong className="sum-name">{d.profile.name}</strong>
        </div>
      </div>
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
          <span className="sum-label">Minutos</span>
          <strong>{fmt(d.minutes.minutes)}</strong>
        </div>
        <div>
          <span className="sum-label">Top gênero</span>
          <strong>{d.genres.items[0]}</strong>
        </div>
        <div>
          <span className="sum-label">Status</span>
          <strong>{d.status.title}</strong>
        </div>
        <div>
          <span className="sum-label">Idade musical</span>
          <strong>{d.age.age}</strong>
        </div>
      </div>
      <div className="sum-foot">
        <Mark color="var(--a)" size={12} /> larpify
      </div>
    </Frame>
  );
}

const wrap = (f: (p: SlideProps, r: React.Ref<HTMLDivElement>) => JSX.Element) => forwardRef<HTMLDivElement, SlideProps>(f);

export const SLIDES: Record<SlideId, React.ForwardRefExoticComponent<SlideProps & React.RefAttributes<HTMLDivElement>>> = {
  intro: wrap(Intro),
  introTrack: wrap(IntroTrack),
  minutes: wrap(Minutes),
  genres: wrap(Genres),
  topSongs: wrap(TopSongs),
  topSong: wrap(TopSong),
  topArtists: wrap(TopArtists),
  topArtist: wrap(TopArtist),
  album: wrap(Album),
  age: wrap(Age),
  status: wrap(Status),
  twin: wrap(Twin),
  summary: wrap(Summary),
};
