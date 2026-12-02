import { useRef, useState, type ReactNode } from 'react';
import type { Artist, Data, Img, SlideId, Track } from '../types';
import { SLIDE_LABELS, STATUS_PRESETS } from '../defaults';
import { THEMES } from '../art';
import { fileToDataUrl, remoteToDataUrl } from '../images';
import { SearchInput } from './SearchInput';
import type { Hit } from '../spotify';

type Update = (fn: (d: Data) => Data) => void;

function Text({ label, value, onChange, area, hint }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      {area ? (
        <textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Num({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" inputMode="numeric" value={Number.isFinite(value) ? value : 0} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function ImagePick({ label, value, onChange, round }: { label: string; value: Img; onChange: (v: Img) => void; round?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="img-pick">
      <button type="button" className={`thumb ${round ? 'round' : ''}`} onClick={() => ref.current?.click()} title={label} aria-label={label}>
        {value ? <img src={value} alt="" /> : <span>+</span>}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            onChange(await fileToDataUrl(f));
          } catch {
            alert('Não consegui ler essa imagem.');
          }
        }}
      />
      {value && (
        <button type="button" className="link" onClick={() => onChange(null)}>
          remover
        </button>
      )}
    </div>
  );
}

function Section({ id, title, d, update, children, open }: { id?: SlideId; title: string; d: Data; update: Update; children: ReactNode; open?: boolean }) {
  return (
    <details className="section" open={open}>
      <summary>
        <span className="sec-title">{title}</span>
        {id && (
          <label className="toggle" onClick={(e) => e.stopPropagation()} title="Mostrar este slide">
            <input
              type="checkbox"
              checked={d.enabled[id]}
              onChange={(e) => update((x) => ({ ...x, enabled: { ...x.enabled, [id]: e.target.checked } }))}
            />
            <span />
          </label>
        )}
      </summary>
      <div className="sec-body">{children}</div>
    </details>
  );
}

function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const out = [...arr];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Fills names right away, then downloads the cover and patches it in. */
function usePick<T>(onPatch: (p: Partial<T>) => void, toPatch: (h: Hit) => Partial<T>, imageKey: keyof T) {
  const [busy, setBusy] = useState(false);
  const pick = async (h: Hit) => {
    onPatch(toPatch(h));
    if (!h.image) return;
    setBusy(true);
    try {
      onPatch({ [imageKey]: await remoteToDataUrl(h.image) } as Partial<T>);
    } catch {
      /* keep the placeholder cover */
    } finally {
      setBusy(false);
    }
  };
  return [pick, busy] as const;
}


function TrackRow({ track, onPatch, index, onMove, playsLabel = 'Plays', showPlays = true }: { track: Track; onPatch: (p: Partial<Track>) => void; index?: number; onMove?: (dir: -1 | 1) => void; playsLabel?: string; showPlays?: boolean }) {
  const [pick, busy] = usePick<Track>(onPatch, (h) => ({ title: h.name, artist: h.subtitle }), 'cover');
  return (
    <div className="row-item">
      {index !== undefined && <span className="row-num">{index + 1}</span>}
      <ImagePick label="Capa" value={track.cover} onChange={(cover) => onPatch({ cover })} />
      <div className="row-fields">
        <SearchInput type="track" placeholder="Título (busque no Spotify)" value={track.title} busy={busy} onChange={(title) => onPatch({ title })} onPick={pick} />
        <SearchInput type="artist" placeholder="Artista (busque no Spotify)" value={track.artist} onChange={(artist) => onPatch({ artist })} onPick={(h) => onPatch({ artist: h.name })} />
        {showPlays && (
          <input type="number" placeholder={playsLabel} aria-label={playsLabel} value={track.plays} onChange={(e) => onPatch({ plays: Number(e.target.value) })} />
        )}
      </div>
      {onMove && (
        <div className="row-move">
          <button type="button" onClick={() => onMove(-1)} aria-label="Subir">↑</button>
          <button type="button" onClick={() => onMove(1)} aria-label="Descer">↓</button>
        </div>
      )}
    </div>
  );
}

function ArtistRow({ artist, onPatch, index, onMove }: { artist: Artist; onPatch: (p: Partial<Artist>) => void; index: number; onMove: (dir: -1 | 1) => void }) {
  const [pick, busy] = usePick<Artist>(onPatch, (h) => ({ name: h.name }), 'image');
  return (
    <div className="row-item">
      <span className="row-num">{index + 1}</span>
      <ImagePick label="Foto" round value={artist.image} onChange={(image) => onPatch({ image })} />
      <div className="row-fields">
        <SearchInput type="artist" placeholder="Nome (busque no Spotify)" value={artist.name} busy={busy} onChange={(name) => onPatch({ name })} onPick={pick} />
        <div className="two">
          <input type="text" placeholder="Top fã %" aria-label="Top fã %" value={artist.fanPercent} onChange={(e) => onPatch({ fanPercent: e.target.value })} />
          <input type="number" placeholder="Fã global #" aria-label="Fã global #" value={artist.fanRank} onChange={(e) => onPatch({ fanRank: Number(e.target.value) })} />
        </div>
        <label className="check">
          <input type="checkbox" checked={artist.tied} onChange={(e) => onPatch({ tied: e.target.checked })} />
          Selo “Empate”
        </label>
      </div>
      <div className="row-move">
        <button type="button" onClick={() => onMove(-1)} aria-label="Subir">↑</button>
        <button type="button" onClick={() => onMove(1)} aria-label="Descer">↓</button>
      </div>
    </div>
  );
}

export function Editor({ d, update }: { d: Data; update: Update }) {
  // section patch helper
  const p = <K extends keyof Data>(k: K) => (patch: Partial<Data[K]>) =>
    update((x) => ({ ...x, [k]: { ...(x[k] as object), ...patch } }));

  // functional updates so async patches (cover downloads) never overwrite newer edits
  const songAt = (i: number) => (patch: Partial<Track>) =>
    update((x) => ({ ...x, topSongs: { ...x.topSongs, items: x.topSongs.items.map((t, j) => (j === i ? { ...t, ...patch } : t)) } }));
  const artistAt = (i: number) => (patch: Partial<Artist>) =>
    update((x) => ({ ...x, topArtists: { ...x.topArtists, items: x.topArtists.items.map((t, j) => (j === i ? { ...t, ...patch } : t)) } }));
  const introTrack = (patch: Partial<Track>) =>
    update((x) => ({ ...x, introTrack: { ...x.introTrack, track: { ...x.introTrack.track, ...patch } } }));

  const profile = p('profile');
  const it = p('introTrack');
  const mn = p('minutes');
  const ag = p('age');
  const gn = p('genres');
  const st = p('status');
  const t1 = p('topSong');
  const ts = p('topSongs');
  const a1 = p('topArtist');
  const ta = p('topArtists');
  const sm = p('summary');

  return (
    <div className="editor">
      <Section title="Você e o visual" d={d} update={update} open>
        <div className="two">
          <Text label="Seu nome" value={d.profile.name} onChange={(name) => profile({ name })} />
          <Num label="Ano" value={d.profile.year} onChange={(year) => profile({ year })} />
        </div>
        <Text label="Rodapé dos cards" value={d.profile.footer} onChange={(footer) => profile({ footer })} hint="Aparece embaixo de todos os cards. Deixe vazio para esconder." />
        <div className="field">
          <span>Paleta</span>
          <div className="swatches">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`swatch ${d.theme === t.id ? 'on' : ''}`}
                onClick={() => update((x) => ({ ...x, theme: t.id }))}
                style={{ background: t.bg }}
                title={t.name}
              >
                {t.accents.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
                <b>{t.name}</b>
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="btn ghost" onClick={() => update((x) => ({ ...x, seed: Math.floor(Math.random() * 100000) }))}>
          ↻ Gerar novas formas
        </button>
        <p className="hint">Dica: use <code>{'{nome}'}</code> e <code>{'{ano}'}</code> em qualquer texto.</p>
      </Section>

      <Section id="introTrack" title={SLIDE_LABELS.introTrack} d={d} update={update}>
        <Text label="Título" value={d.introTrack.headline} onChange={(headline) => it({ headline })} />
        <TrackRow track={d.introTrack.track} showPlays={false} onPatch={introTrack} />
        <Text label="Data e hora" value={d.introTrack.date} onChange={(date) => it({ date })} />
      </Section>

      <Section id="minutes" title={SLIDE_LABELS.minutes} d={d} update={update}>
        <Text label="Título" value={d.minutes.headline} onChange={(headline) => mn({ headline })} />
        <Num label="Minutos ouvidos" value={d.minutes.minutes} onChange={(minutes) => mn({ minutes })} />
        <Text label="Frase extra (opcional)" area value={d.minutes.note} onChange={(note) => mn({ note })} />
        <div className="two">
          <Text label="Dia mais intenso (opcional)" value={d.minutes.peakDay} onChange={(peakDay) => mn({ peakDay })} />
          <Num label="Minutos nesse dia" value={d.minutes.peakMinutes} onChange={(peakMinutes) => mn({ peakMinutes })} />
        </div>
      </Section>

      <Section id="age" title={SLIDE_LABELS.age} d={d} update={update}>
        <Text label="Título" value={d.age.headline} onChange={(headline) => ag({ headline })} />
        <div className="two">
          <Num label="Idade musical" value={d.age.age} onChange={(age) => ag({ age })} />
          <Num label="Ano passado" value={d.age.lastYear} onChange={(lastYear) => ag({ lastYear })} />
        </div>
        <p className="hint">A frase “São X anos a mais que no ano passado” é calculada sozinha.</p>
        <Text label="Frase extra (opcional)" area value={d.age.note} onChange={(note) => ag({ note })} />
      </Section>

      <Section id="genres" title={SLIDE_LABELS.genres} d={d} update={update}>
        <Text label="Título" value={d.genres.headline} onChange={(headline) => gn({ headline })} />
        {d.genres.items.map((g, i) => (
          <div className="row-item plain" key={i}>
            <span className="row-num">{i + 1}</span>
            <div className="row-fields">
              <input type="text" value={g} onChange={(e) => gn({ items: d.genres.items.map((x, j) => (j === i ? e.target.value : x)) })} />
            </div>
            <div className="row-move">
              <button type="button" onClick={() => gn({ items: move(d.genres.items, i, -1) })} aria-label="Subir">↑</button>
              <button type="button" onClick={() => gn({ items: move(d.genres.items, i, 1) })} aria-label="Descer">↓</button>
            </div>
          </div>
        ))}
        <Text label="Frase extra (opcional)" value={d.genres.note} onChange={(note) => gn({ note })} />
      </Section>

      <Section id="status" title={SLIDE_LABELS.status} d={d} update={update}>
        <Text label="Título" value={d.status.headline} onChange={(headline) => st({ headline })} />
        <div className="presets">
          {STATUS_PRESETS.map((s) => (
            <button key={s.title} type="button" className={`chip-btn ${d.status.title === s.title ? 'on' : ''}`} onClick={() => st(s)}>
              {s.title}
            </button>
          ))}
        </div>
        <Text label="Status" value={d.status.title} onChange={(title) => st({ title })} />
        <Num label="Estilos musicais ouvidos" value={d.status.styles} onChange={(styles) => st({ styles })} />
        <Text label="Descrição" area value={d.status.description} onChange={(description) => st({ description })} hint="Use {estilos} para inserir o número em destaque." />
      </Section>

      <Section id="topSong" title={SLIDE_LABELS.topSong} d={d} update={update}>
        <p className="hint">Usa a música nº 1 da lista de “Músicas mais ouvidas” (nome, capa e reproduções).</p>
        <Text label="Título" value={d.topSong.headline} onChange={(headline) => t1({ headline })} />
        <Text label="Frase extra (opcional)" area value={d.topSong.note} onChange={(note) => t1({ note })} />
      </Section>

      <Section id="topSongs" title={SLIDE_LABELS.topSongs} d={d} update={update}>
        <Text label="Título" value={d.topSongs.headline} onChange={(headline) => ts({ headline })} />
        {d.topSongs.items.map((s, i) => (
          <TrackRow
            key={i}
            index={i}
            track={s}
            playsLabel="Reproduções"
            onPatch={songAt(i)}
            onMove={(dir) => update((x) => ({ ...x, topSongs: { ...x.topSongs, items: move(x.topSongs.items, i, dir) } }))}
          />
        ))}
      </Section>

      <Section id="topArtist" title={SLIDE_LABELS.topArtist} d={d} update={update}>
        <p className="hint">Usa o artista nº 1 da lista de “Top 5 artistas” (nome, foto, top fã % e fã global #).</p>
        <Text label="Título" value={d.topArtist.headline} onChange={(headline) => a1({ headline })} />
        <Text label="Texto da lateral" value={d.topArtist.spine} onChange={(spine) => a1({ spine })} hint="Use {n} para a posição do artista." />
        <label className="check">
          <input type="checkbox" checked={d.topArtist.grayscale} onChange={(e) => a1({ grayscale: e.target.checked })} />
          Fotos em preto e branco
        </label>
      </Section>

      <Section id="topArtists" title={SLIDE_LABELS.topArtists} d={d} update={update}>
        <Text label="Título" value={d.topArtists.headline} onChange={(headline) => ta({ headline })} />
        {d.topArtists.items.map((a, i) => (
          <ArtistRow
            key={i}
            index={i}
            artist={a}
            onPatch={artistAt(i)}
            onMove={(dir) => update((x) => ({ ...x, topArtists: { ...x.topArtists, items: move(x.topArtists.items, i, dir) } }))}
          />
        ))}
      </Section>

      <Section id="summary" title={SLIDE_LABELS.summary} d={d} update={update}>
        <Text label="Título" value={d.summary.headline} onChange={(headline) => sm({ headline })} />
        <p className="hint">O resumo junta artistas, músicas, minutos e gênero favorito dos outros slides.</p>
      </Section>
    </div>
  );
}
