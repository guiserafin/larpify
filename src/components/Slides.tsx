import { forwardRef, useCallback, useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Artist, Data, SlideId, Track } from '../types';
import { Cover, INK, hash } from '../art';
import { STYLES_TOKEN, fill as fillRaw, fmt as fmtRaw } from '../defaults';
import { useI18n, type Strings } from '../i18n';
import bgIntro from '../assets/bg/intro.jpg';
import bgMinutes from '../assets/bg/minutes.jpg';
import bgAge from '../assets/bg/age.jpg';
import bgGenres from '../assets/bg/genres.jpg';
import bgStatus from '../assets/bg/status.jpg';
import bgTopSong from '../assets/bg/top-song.jpg';
import bgTopSongs from '../assets/bg/top-songs.jpg';
import bgTopArtist from '../assets/bg/top-artist.jpg';
import bgSummary from '../assets/bg/summary.jpg';

/* ───────────────────────── shell ───────────────────────── */

/** Film grain laid over the background art, like the printed look of the design. */
function Grain() {
  const id = useId().replace(/:/g, '');
  return (
    <svg className="card-grain" aria-hidden>
      <filter id={`n${id}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#n${id})`} />
    </svg>
  );
}

interface FrameProps {
  d: Data;
  ink: string;
  bg: string;
  className: string;
  children: ReactNode;
}

/** 360×640 card: background art, grain, content and the optional footer. */
const Frame = forwardRef<HTMLDivElement, FrameProps>(function Frame({ d, ink, bg, className, children }, ref) {
  const footer = d.profile.footer.trim();
  return (
    <div ref={ref} className={`card ${className}`} style={{ '--ink': ink } as CSSProperties}>
      <img className="card-bg" src={bg} alt="" />
      <Grain />
      {children}
      {footer && <div className="card-foot">{footer}</div>}
    </div>
  );
});

/** Single line that shrinks its font size until it fits `max` px. */
function Fit({ max, className, children }: { max: number; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const fit = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.fontSize = '';
    const w = el.scrollWidth;
    if (w > max) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * max) / w}px`;
  }, [max]);
  useLayoutEffect(() => {
    fit();
    document.fonts?.ready.then(fit);
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Mona Sans Expanded, stretched a bit further to match the design's extra-wide grotesque. */
const W = ({ children }: { children: ReactNode }) => <span className="wx">{children}</span>;

type SlideProps = { d: Data; idx: number };

/** Card helpers bound to the current language. */
function useCardText() {
  const { t } = useI18n();
  return { t, fill: (text: string, d: Data) => fillRaw(text, d, t), fmt: (n: number) => fmtRaw(n, t) };
}

/* ───────────────────────── 1 · first track ───────────────────────── */
function IntroTrack({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const tr = d.introTrack.track;
  return (
    <Frame ref={ref} d={d} ink={INK.salmon} bg={bgIntro} className="s-intro">
      <Cover src={tr.cover} label={tr.title} className="intro-cover" />
      <div className="intro-text">
        <p className="t-head">
          <W>{fill(d.introTrack.headline, d)}</W>
        </p>
        <h2 className="t-title">
          <W>{tr.artist ? t.card.trackBy(tr.title, tr.artist) : tr.title}</W>
        </h2>
        {d.introTrack.date && (
          <p className="intro-date">
            <W>{d.introTrack.date}</W>
          </p>
        )}
      </div>
    </Frame>
  );
}

/* ───────────────────────── 2 · minutes ───────────────────────── */
function Minutes({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const m = d.minutes;
  return (
    <Frame ref={ref} d={d} ink={INK.cyan} bg={bgMinutes} className="s-minutes">
      <p className="min-head">
        <W>{fill(m.headline, d)}</W>
      </p>
      <Fit max={320} className="min-num glow">
        {fmt(m.minutes)}
      </Fit>
      {m.note && <p className="min-note">{fill(m.note, d)}</p>}
    </Frame>
  );
}

/* ───────────────────────── 3 · listening age ───────────────────────── */
function Age({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const line = t.card.ageLine(d.age.age - d.age.lastYear);
  return (
    <Frame ref={ref} d={d} ink={INK.lavender} bg={bgAge} className="s-age">
      <p className="age-head">
        <W>{fill(d.age.headline, d)}</W>
      </p>
      <Fit max={330} className="age-num glow">
        {d.age.age}
      </Fit>
      <p className="age-line">{line}</p>
      {d.age.note && <p className="age-note">{fill(d.age.note, d)}</p>}
    </Frame>
  );
}

/* ───────────────────────── 4 · genres ───────────────────────── */
function Genres({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  return (
    <Frame ref={ref} d={d} ink={INK.lime} bg={bgGenres} className="s-genres">
      <p className="gen-head">
        <W>{fill(d.genres.headline, d)}</W>
      </p>
      <ol className="gen-list">
        {d.genres.items.slice(0, 5).map((g, i) => (
          <li key={i}>
            <span className="gen-n">{i + 1}</span>
            <span className="gen-g">
              <W>{g}</W>
            </span>
          </li>
        ))}
      </ol>
      {d.genres.note && <p className="gen-note">{fill(d.genres.note, d)}</p>}
    </Frame>
  );
}

/* ───────────────────────── 5 · status ───────────────────────── */
function Rich({ text, d }: { text: string; d: Data }) {
  const { t, fill, fmt } = useCardText();
  const parts = fill(text, d).split(STYLES_TOKEN).filter((_, i) => i % 2 === 0);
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

/** Isometric cube with flame, heart and bolt faces (original artwork). */
function Cube() {
  const id = useId().replace(/:/g, '');
  // faces are drawn in a 100×100 square and mapped onto the cube with affine matrices
  const faces = [
    { m: 'matrix(1.06 .61 -1.06 .61 106 0)', g: 'top', icon: 'M47 18c6 15 22 22 21 41-1 15-10 23-19 23-11 0-20-8-19-21 1-11 8-15 10-22 3 7 6 10 9 12 2-11 0-22-2-33z' },
    { m: 'matrix(1.06 .61 0 1.11 0 61)', g: 'left', icon: 'M50 80C22 62 20 36 34 31c8-3 13 2 16 8 3-6 8-11 16-8 14 5 12 31-16 49z' },
    { m: 'matrix(1.06 -.61 0 1.11 106 122)', g: 'right', icon: 'M60 14 33 55h17l-9 33 28-45H52z' },
  ];
  return (
    <svg className="cube" viewBox="-6 -6 224 245" aria-hidden>
      <defs>
        <linearGradient id={`top${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff7f73" />
          <stop offset=".55" stopColor="#ff6a4f" />
          <stop offset="1" stopColor="#ff4a1c" />
        </linearGradient>
        <linearGradient id={`left${id}`} x1="0" y1="0" x2=".4" y2="1">
          <stop offset="0" stopColor="#c7a2ff" />
          <stop offset=".5" stopColor="#8f9bff" />
          <stop offset="1" stopColor="#3f8cff" />
        </linearGradient>
        <linearGradient id={`right${id}`} x1="0" y1="0" x2=".3" y2="1">
          <stop offset="0" stopColor="#3b9f3f" />
          <stop offset="1" stopColor="#219a35" />
        </linearGradient>
        <linearGradient id={`rim${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ff3ff" />
          <stop offset=".35" stopColor="#ff9ad5" />
          <stop offset=".7" stopColor="#ffe9a8" />
          <stop offset="1" stopColor="#6fb6ff" />
        </linearGradient>
        <radialGradient id={`gloss${id}`} cx=".3" cy=".25" r=".9">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M106 -3 215 59v116l-109 61L-3 175V59z" fill="#0c0c0f" stroke="#0c0c0f" strokeWidth="6" strokeLinejoin="round" />
      {faces.map((f) => (
        <g key={f.g} transform={f.m}>
          <rect x="2.5" y="2.5" width="95" height="95" rx="15" fill={`url(#${f.g}${id})`} stroke={`url(#rim${id})`} strokeWidth="1.6" />
          <rect x="2.5" y="2.5" width="95" height="95" rx="15" fill={`url(#gloss${id})`} />
          <path d={f.icon} fill="#08080a" stroke={`url(#rim${id})`} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}

function Status({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  return (
    <Frame ref={ref} d={d} ink={INK.lavender} bg={bgStatus} className="s-status">
      <p className="st-head">
        <W>{fill(d.status.headline, d)}</W>
      </p>
      <h2 className="st-title">
        <W>{d.status.title}</W>
      </h2>
      <Cube />
      <p className="st-desc">
        <Rich text={d.status.description} d={d} />
      </p>
    </Frame>
  );
}

/* ───────────────────────── 6 · top song ───────────────────────── */
function TopSong({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const s = d.topSongs.items[0];
  return (
    <Frame ref={ref} d={d} ink={INK.salmon} bg={bgTopSong} className="s-topsong">
      {s && (
        <>
          <Cover src={s.cover} label={s.title} className="ts-cover" />
          <div className="ts-text">
            <p className="t-head">
              <W>{fill(d.topSong.headline, d)}</W>
            </p>
            <h2 className="t-title">
              <W>{s.title}</W>
            </h2>
            <p className="ts-artist">{s.artist}</p>
            <p className="ts-label">{t.card.totalPlays}</p>
            <p className="ts-plays">
              <W>{fmt(s.plays)}</W>
            </p>
            {d.topSong.note && <p className="ts-note">{fill(d.topSong.note, d)}</p>}
          </div>
        </>
      )}
    </Frame>
  );
}

/* ───────────────────── 7 · top songs / 9 · top artists ───────────────────── */
function Ladder({ items, round }: { items: { title: string; sub?: string; img: string | null }[]; round?: boolean }) {
  return (
    <ol className={`ladder ${round ? 'round' : ''}`}>
      {items.map((it, i) => (
        <li key={i} style={{ '--s': `${81.67 - i * 8}px` } as CSSProperties}>
          <span className="lad-n">{i + 1}</span>
          <Cover src={it.img} label={it.title} round={round} className="lad-cover" />
          <div className="lad-meta">
            <strong>
              <W>{it.title}</W>
            </strong>
            {it.sub && <span>{it.sub}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function TopSongs({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const items = d.topSongs.items.slice(0, 5).map((s: Track) => ({ title: s.title, sub: s.artist, img: s.cover }));
  return (
    <Frame ref={ref} d={d} ink={INK.salmon} bg={bgTopSongs} className="s-ladder">
      <p className="lad-head">
        <W>{fill(d.topSongs.headline, d)}</W>
      </p>
      <Ladder items={items} />
    </Frame>
  );
}

/* ───────────────────────── 8 · top artist card ───────────────────────── */
function ArtistCard({ d, a, n }: { d: Data; a: Artist; n: number }) {
  const { t, fill, fmt } = useCardText();
  const gid = useId().replace(/:/g, '');
  const serial = 100 + (hash(a.name || '?') % 900);
  const spine = fill(d.topArtist.spine, d).replace(/\{n\}/g, String(n));
  return (
    <div className="ac">
      <svg className="ac-shape" viewBox="0 0 300 418.3" aria-hidden>
        <defs>
          <linearGradient id={`sp${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9cbfee" />
            <stop offset=".2" stopColor="#a9c4e6" />
            <stop offset=".5" stopColor="#c6c4b0" />
            <stop offset=".75" stopColor="#e2c28c" />
            <stop offset="1" stopColor="#f4c25f" />
          </linearGradient>
        </defs>
        {/* body: big rounded top-left corner, its right side hides under the spine */}
        <path d="M70 1.2H285V406.3A12 12 0 0 1 273 418.3H12A12 12 0 0 1 0 406.3V71.2A70 70 0 0 1 70 1.2Z" fill="#121212" />
        {/* spine: wide tab on top, S-curve, narrow strip below */}
        <path d="M253.5 0H288A12 12 0 0 1 300 12V406.3A12 12 0 0 1 288 418.3H274.7A8 8 0 0 1 266.7 410.3V190C266.7 172 245.5 176 245.5 158V8A8 8 0 0 1 253.5 0Z" fill={`url(#sp${gid})`} />
      </svg>
      <div className="ac-photo">
        <Cover src={a.image} label={a.name || '?'} round className={d.topArtist.grayscale ? 'bw' : ''} />
      </div>
      <strong className="ac-name">
        <W>{a.name || t.card.artist}</W>
      </strong>
      <div className="ac-rule" />
      <div className="ac-stats">
        <div>
          <span className="ac-label">
            <W>{t.card.topFan}</W>
          </span>
          <span className="ac-value">
            <W>{a.fanPercent}</W>
          </span>
        </div>
        <div>
          <span className="ac-label">
            <W>{t.card.globalFan}</W>
          </span>
          <span className="ac-value">
            <W>{fmt(a.fanRank)}</W>
          </span>
          {a.tied && <span className="ac-tied">{t.card.tied}</span>}
        </div>
      </div>
      <div className="ac-brand">
        {fill(d.topArtist.brand, d)}
        <b>{d.profile.year}</b>
      </div>
      <div className="ac-spine">{spine}</div>
      <div className="ac-tick" />
      <div className="ac-serial">{serial}</div>
    </div>
  );
}

function TopArtist({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const a = d.topArtists.items[0];
  return (
    <Frame ref={ref} d={d} ink={INK.sky} bg={bgTopArtist} className="s-topartist">
      <p className="ta-head">
        <W>{fill(d.topArtist.headline, d)}</W>
      </p>
      {a && <ArtistCard d={d} a={a} n={1} />}
    </Frame>
  );
}

/* ───────────────────────── 9 · top artists ───────────────────────── */
function TopArtists({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const items = d.topArtists.items.slice(0, 5).map((a) => ({ title: a.name, img: a.image }));
  return (
    <Frame ref={ref} d={d} ink={INK.lavender} bg={bgStatus} className="s-ladder s-artists">
      <p className="lad-head">
        <W>{fill(d.topArtists.headline, d)}</W>
      </p>
      <Ladder items={items} round />
    </Frame>
  );
}

/* ───────────────────────── 10 · summary ───────────────────────── */
function Summary({ d }: SlideProps, ref: React.Ref<HTMLDivElement>) {
  const { t, fill, fmt } = useCardText();
  const top = d.topArtists.items[0];
  return (
    <Frame ref={ref} d={d} ink={INK.salmon} bg={bgSummary} className="s-summary">
      <Cover src={top?.image ?? null} label={top?.name ?? d.profile.name} className="sum-photo" />
      <div className="sum-grid">
        <div>
          <span className="sum-label">{fill(d.summary.artistsLabel, d)}</span>
          <ol>
            {d.topArtists.items.slice(0, 5).map((a, i) => (
              <li key={i}>
                <span>{i + 1}</span>
                {a.name}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <span className="sum-label">{fill(d.summary.songsLabel, d)}</span>
          <ol>
            {d.topSongs.items.slice(0, 5).map((s, i) => (
              <li key={i}>
                <span>{i + 1}</span>
                {s.title}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <span className="sum-label">{t.card.minutes}</span>
          <strong>{fmt(d.minutes.minutes)}</strong>
        </div>
        <div>
          <span className="sum-label">{t.card.genre}</span>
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
