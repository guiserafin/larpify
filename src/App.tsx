import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import JSZip from 'jszip';
import { DEFAULT_DATA, SLIDE_LABELS } from './defaults';
import { SLIDE_IDS, type Data, type SlideId } from './types';
import { SLIDES } from './components/Slides';
import { Editor } from './components/Editor';
import { cardToBlob, download, shareOrDownload } from './exporter';
import { CARD_BG, INK, Mark } from './art';

const KEY = 'larpify:v1';
const CARD_W = 360;
const CARD_H = 640;

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_DATA;
    const saved = JSON.parse(raw) as Partial<Data>;
    const out = { ...DEFAULT_DATA, ...saved } as Record<string, unknown>;
    // merge each section with its defaults so fields added in new versions get a value
    for (const [k, v] of Object.entries(DEFAULT_DATA)) {
      const sv = (saved as Record<string, unknown>)[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && sv && typeof sv === 'object') out[k] = { ...v, ...sv };
    }
    // artists saved before fan stats existed get default values
    const ta = out.topArtists as Data['topArtists'];
    ta.items = ta.items.map((a, i) => ({ ...DEFAULT_DATA.topArtists.items[i % DEFAULT_DATA.topArtists.items.length], ...a, name: a.name, image: a.image }));
    return out as unknown as Data;
  } catch {
    return DEFAULT_DATA;
  }
}

/** Renders a card at its native 360×640 size, visually scaled to fit `maxW`/`maxH`. */
function Scaled({ maxW, maxH, children }: { maxW: number; maxH?: number; children: ReactNode }) {
  const s = Math.min(1.6, maxW / CARD_W, maxH ? maxH / CARD_H : Infinity);
  return (
    <div className="scaled" style={{ width: CARD_W * s, height: CARD_H * s }}>
      <div style={{ transform: `scale(${s})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }}>{children}</div>
    </div>
  );
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function useViewport() {
  const [v, setV] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => setV({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return v;
}

const STORY_MS = 6000;
const COFFEE_URL = 'https://buymeacoffee.com/guiserafin';

function CoffeeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <path d="M6 2v2M10 2v2M14 2v2" />
    </svg>
  );
}

type CoffeeReason = 'story' | 'download';

const COFFEE_COPY: Record<CoffeeReason, { title: string; text: string }> = {
  story: {
    title: 'Curtiu sua retrospectiva?',
    text: 'O Larpify é gratuito e feito por uma pessoa só. Se ele te divertiu, que tal me pagar um café?',
  },
  download: {
    title: 'Seu card tá pronto!',
    text: 'Bora postar! E se o Larpify te ajudou, você pode me apoiar com um café. Ajuda muito a manter o projeto no ar.',
  },
};

function CoffeePopup({ reason, onClose }: { reason: CoffeeReason; onClose: () => void }) {
  const copy = COFFEE_COPY[reason];
  useEffect(() => {
    // capture phase so Escape closes only the popup, not the story behind it
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', on, true);
    return () => window.removeEventListener('keydown', on, true);
  }, [onClose]);
  return (
    <div className="coffee-overlay" onClick={onClose}>
      <div className="coffee-pop" role="dialog" aria-modal="true" aria-labelledby="coffee-title" onClick={(e) => e.stopPropagation()}>
        <button className="coffee-x" onClick={onClose} aria-label="Fechar">
          ✕
        </button>
        <div className="coffee-cup">
          <CoffeeIcon size={26} />
        </div>
        <h3 id="coffee-title">{copy.title}</h3>
        <p>{copy.text}</p>
        <a className="btn coffee" href={COFFEE_URL} target="_blank" rel="noopener noreferrer" onClick={onClose}>
          <CoffeeIcon /> Me paga um café
        </a>
        <button className="link coffee-later" onClick={onClose}>
          Agora não
        </button>
      </div>
    </div>
  );
}

function Story({ d, ids, start, onClose, onEnd, onSaved }: { d: Data; ids: SlideId[]; start: number; onClose: () => void; onEnd: () => void; onSaved: () => void }) {
  const [i, setI] = useState(start);
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const vp = useViewport();

  const ended = useRef(false);
  const last = i >= ids.length - 1;
  const finish = useCallback(() => {
    if (ended.current) return;
    ended.current = true;
    onEnd();
  }, [onEnd]);
  const next = useCallback(() => {
    if (last) finish();
    else setI((x) => Math.min(ids.length - 1, x + 1));
  }, [last, finish, ids.length]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);

  useEffect(() => {
    if (paused || (last && ended.current)) return;
    const t = setTimeout(next, STORY_MS);
    return () => clearTimeout(t);
  }, [i, paused, last, next]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === ' ') setPaused((p) => !p);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [next, prev, onClose]);

  const id = ids[i];
  const Slide = SLIDES[id];

  return (
    <div className="story" style={{ background: CARD_BG }}>
      <div className="story-stage">
        <div className="story-bars">
          {ids.map((_, j) => (
            <span key={j}>
              <i
                className={j < i ? 'done' : j === i ? (paused ? 'run paused' : 'run') : ''}
                style={{ animationDuration: `${STORY_MS}ms` }}
                key={j === i ? `run-${i}` : j}
              />
            </span>
          ))}
        </div>
        <div className="story-card" onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)}>
          <Scaled maxW={Math.min(vp.w, 520)} maxH={vp.h - 96}>
            <Slide ref={cardRef} d={d} idx={i} />
          </Scaled>
          <button className="tap left" onClick={prev} aria-label="Anterior" />
          <button className="tap right" onClick={next} aria-label="Próximo" />
        </div>
        <div className="story-actions">
          <button className="btn ghost" onClick={onClose}>
            ✕ Fechar
          </button>
          <button
            className="btn"
            disabled={busy}
            onClick={async () => {
              if (!cardRef.current) return;
              setBusy(true);
              setPaused(true);
              try {
                await shareOrDownload(await cardToBlob(cardRef.current), `larpify-${String(i + 1).padStart(2, '0')}-${id}.png`);
                onSaved();
              } catch (e) {
                alert((e as Error).message);
              } finally {
                setBusy(false);
                setPaused(false);
              }
            }}
          >
            {busy ? 'Gerando…' : '↓ Salvar este'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [d, setD] = useState<Data>(load);
  const [tab, setTab] = useState<'edit' | 'view'>('edit');
  const [story, setStory] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [saveWarn, setSaveWarn] = useState(false);
  const refs = useRef<Partial<Record<SlideId, HTMLDivElement | null>>>({});
  const [galleryRef, galleryW] = useWidth<HTMLDivElement>();

  const update = useCallback((fn: (d: Data) => Data) => setD(fn), []);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(d));
        setSaveWarn(false);
      } catch {
        setSaveWarn(true);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [d]);

  const ids = useMemo(() => SLIDE_IDS.filter((id) => d.enabled[id]), [d.enabled]);
  const cols = galleryW > 1120 ? 3 : galleryW > 700 ? 2 : 1;
  const cardW = Math.min(CARD_W, (galleryW - (cols - 1) * 24) / cols);

  const [coffee, setCoffee] = useState<CoffeeReason | null>(null);
  const askedAfterDownload = useRef(false);
  const closeCoffee = useCallback(() => setCoffee(null), []);
  const onStoryEnd = useCallback(() => setCoffee('story'), []);
  // shown once per visit, right after the first image is saved
  const afterDownload = useCallback(() => {
    if (askedAfterDownload.current) return;
    askedAfterDownload.current = true;
    setCoffee('download');
  }, []);

  const saveOne = async (id: SlideId, n: number) => {
    const node = refs.current[id];
    if (!node) return;
    setBusy(id);
    try {
      await shareOrDownload(await cardToBlob(node), `larpify-${String(n + 1).padStart(2, '0')}-${id}.png`);
      afterDownload();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const saveAll = async () => {
    setBusy('all');
    try {
      const zip = new JSZip();
      for (const [n, id] of ids.entries()) {
        const node = refs.current[id];
        if (node) zip.file(`larpify-${String(n + 1).padStart(2, '0')}-${id}.png`, await cardToBlob(node));
      }
      download(await zip.generateAsync({ type: 'blob' }), `larpify-${d.profile.year}.zip`);
      afterDownload();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="app" data-tab={tab}>
      <header className="topbar">
        <div className="logo">
          <Mark color={INK.salmon} size={20} />
          <span>Larpify</span>
          <em>retrospectiva musical do jeito que você quiser</em>
        </div>
        <div className="top-actions">
          <a className="btn coffee" href={COFFEE_URL} target="_blank" rel="noopener noreferrer" title="Apoie o Larpify no Buy Me a Coffee">
            <CoffeeIcon /> <span className="coffee-label">Me paga um café</span>
          </a>
          <button className="btn ghost" onClick={() => confirm('Voltar tudo para os dados de exemplo?') && setD(DEFAULT_DATA)}>
            Resetar
          </button>
          <button className="btn ghost" onClick={() => ids.length && setStory(0)}>
            ▶ Assistir
          </button>
          <button className="btn" onClick={saveAll} disabled={busy !== null || !ids.length}>
            {busy === 'all' ? 'Gerando…' : '↓ Baixar todos'}
          </button>
        </div>
      </header>

      <nav className="tabs">
        <button className={tab === 'edit' ? 'on' : ''} onClick={() => setTab('edit')}>
          Editar
        </button>
        <button className={tab === 'view' ? 'on' : ''} onClick={() => setTab('view')}>
          Ver slides ({ids.length})
        </button>
      </nav>

      <main className="layout">
        <aside className="pane-edit">
          {saveWarn && <p className="warn">As imagens ficaram grandes demais pra salvar no navegador. Seus dados continuam aqui, mas podem se perder se você recarregar a página.</p>}
          <Editor d={d} update={update} />
          <p className="disclaimer">
            Larpify é um projeto de fã para brincar, sem afiliação com nenhuma plataforma de streaming. Os números são só o que você digitar. Nomes e capas sugeridos na busca vêm das APIs do Spotify e do Deezer.
          </p>
        </aside>
        <section className="pane-view" ref={galleryRef}>
          {galleryW > 0 && (
            <div className="gallery" style={{ gridTemplateColumns: `repeat(${cols}, ${cardW}px)` }}>
              {ids.map((id, n) => {
                const Slide = SLIDES[id];
                return (
                  <figure key={id} className="tile">
                    <div className="tile-card" onClick={() => setStory(n)}>
                      <Scaled maxW={cardW}>
                        <Slide d={d} idx={n} ref={(el) => (refs.current[id] = el)} />
                      </Scaled>
                    </div>
                    <figcaption>
                      <span>
                        {n + 1}. {SLIDE_LABELS[id]}
                      </span>
                      <button className="link" disabled={busy !== null} onClick={() => saveOne(id, n)}>
                        {busy === id ? 'gerando…' : '↓ PNG'}
                      </button>
                    </figcaption>
                  </figure>
                );
              })}
              {!ids.length && <p className="hint">Todos os slides estão desligados. Ligue algum no editor.</p>}
            </div>
          )}
        </section>
      </main>

      {story !== null && <Story d={d} ids={ids} start={story} onClose={() => setStory(null)} onEnd={onStoryEnd} onSaved={afterDownload} />}
      {coffee && <CoffeePopup reason={coffee} onClose={closeCoffee} />}
    </div>
  );
}
