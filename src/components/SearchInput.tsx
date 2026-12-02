import { useEffect, useId, useRef, useState } from 'react';
import { search, type Hit, type Kind, type Source } from '../spotify';

const EMPTY_LABEL: Record<Kind, string> = {
  artist: 'Nenhum artista encontrado',
  album: 'Nenhum álbum encontrado',
  track: 'Nenhuma música encontrada',
};

/**
 * Text input with Spotify-powered suggestions. Typing works as a plain input;
 * picking a suggestion calls `onPick` so the caller can fill related fields.
 */
export function SearchInput({
  type,
  value,
  onChange,
  onPick,
  placeholder,
  busy,
}: {
  type: Kind;
  value: string;
  onChange: (v: string) => void;
  onPick: (hit: Hit) => void;
  placeholder?: string;
  busy?: boolean;
}) {
  const [items, setItems] = useState<Hit[]>([]);
  const [source, setSource] = useState<Source>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<'ok' | 'not_configured' | 'rate_limited' | 'error'>('ok');
  const typed = useRef(false); // only search after the user types, not on external value changes
  const listId = useId();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!typed.current) return;
    const q = value.trim();
    if (q.length < 2) {
      setItems([]);
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const r = await search(type, q, ctrl.signal);
        if (r.ok) {
          setItems(r.items);
          setSource(r.source);
          setStatus('ok');
        } else {
          setItems([]);
          setStatus(r.reason);
        }
        setActive(-1);
        setLoading(false);
      } catch {
        /* aborted */
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value, type]);

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const choose = (h: Hit) => {
    typed.current = false;
    setOpen(false);
    setItems([]);
    onPick(h);
  };

  const showList = open && value.trim().length >= 2 && (loading || items.length > 0 || status !== 'ok' || typed.current);

  return (
    <div className="search" ref={wrap}>
      <input
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          typed.current = true;
          setOpen(true);
          onChange(e.target.value);
        }}
        onFocus={() => items.length && setOpen(true)}
        onKeyDown={(e) => {
          if (!showList || !items.length) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => (a + 1) % items.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
          } else if (e.key === 'Enter' && active >= 0) {
            e.preventDefault();
            choose(items[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
      />
      {(busy || loading) && <span className="search-spin" aria-hidden />}
      {showList && (
        <ul className="search-list" id={listId} role="listbox">
          {status === 'not_configured' && <li className="search-msg">Busca indisponível neste site.</li>}
          {status === 'rate_limited' && <li className="search-msg">Muitas buscas seguidas. Tenta de novo em alguns segundos.</li>}
          {status === 'error' && <li className="search-msg">Não consegui buscar agora.</li>}
          {status === 'ok' && !loading && items.length === 0 && <li className="search-msg">{EMPTY_LABEL[type]}</li>}
          {items.map((h, i) => (
            <li
              key={h.id}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'on' : ''}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(h)}
              onMouseEnter={() => setActive(i)}
            >
              {h.thumb ? <img src={h.thumb} alt="" className={type === 'artist' ? 'round' : ''} /> : <span className={`ph ${type === 'artist' ? 'round' : ''}`} />}
              <span className="search-txt">
                <strong>{h.name}</strong>
                {h.subtitle && <small>{h.subtitle}</small>}
              </span>
            </li>
          ))}
          {items.length > 0 && source && <li className="search-attr">Resultados do {source === 'deezer' ? 'Deezer' : 'Spotify'}</li>}
        </ul>
      )}
    </div>
  );
}
