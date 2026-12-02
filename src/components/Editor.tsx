import { useRef, type ReactNode } from 'react';
import type { Artist, Data, Img, SlideId, Track } from '../types';
import { SLIDE_LABELS, STATUS_PRESETS } from '../defaults';
import { THEMES } from '../art';
import { fileToDataUrl } from '../images';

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

function TrackRow({ track, onChange, index, onMove, playsLabel = 'Plays', showPlays = true }: { track: Track; onChange: (t: Track) => void; index?: number; onMove?: (dir: -1 | 1) => void; playsLabel?: string; showPlays?: boolean }) {
  return (
    <div className="row-item">
      {index !== undefined && <span className="row-num">{index + 1}</span>}
      <ImagePick label="Capa" value={track.cover} onChange={(cover) => onChange({ ...track, cover })} />
      <div className="row-fields">
        <input type="text" placeholder="Título" value={track.title} onChange={(e) => onChange({ ...track, title: e.target.value })} />
        <input type="text" placeholder="Artista" value={track.artist} onChange={(e) => onChange({ ...track, artist: e.target.value })} />
        {showPlays && (
          <input type="number" placeholder={playsLabel} aria-label={playsLabel} value={track.plays} onChange={(e) => onChange({ ...track, plays: Number(e.target.value) })} />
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

function ArtistRow({ artist, onChange, index, onMove }: { artist: Artist; onChange: (a: Artist) => void; index: number; onMove: (dir: -1 | 1) => void }) {
  return (
    <div className="row-item">
      <span className="row-num">{index + 1}</span>
      <ImagePick label="Foto" round value={artist.image} onChange={(image) => onChange({ ...artist, image })} />
      <div className="row-fields">
        <input type="text" placeholder="Nome" value={artist.name} onChange={(e) => onChange({ ...artist, name: e.target.value })} />
        <input type="number" placeholder="Minutos" aria-label="Minutos" value={artist.minutes} onChange={(e) => onChange({ ...artist, minutes: Number(e.target.value) })} />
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

  const profile = p('profile');
  const intro = p('intro');
  const it = p('introTrack');
  const mn = p('minutes');
  const gn = p('genres');
  const ts = p('topSongs');
  const t1 = p('topSong');
  const ta = p('topArtists');
  const a1 = p('topArtist');
  const al = p('album');
  const ag = p('age');
  const st = p('status');
  const tw = p('twin');
  const sm = p('summary');

  return (
    <div className="editor">
      <Section title="Você e o visual" d={d} update={update} open>
        <div className="row-item plain">
          <ImagePick label="Sua foto" round value={d.profile.avatar} onChange={(avatar) => profile({ avatar })} />
          <div className="row-fields">
            <Text label="Seu nome" value={d.profile.name} onChange={(name) => profile({ name })} />
            <Num label="Ano" value={d.profile.year} onChange={(year) => profile({ year })} />
          </div>
        </div>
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

      <Section id="intro" title={SLIDE_LABELS.intro} d={d} update={update}>
        <Text label="Título" area value={d.intro.headline} onChange={(headline) => intro({ headline })} />
        <Text label="Subtítulo" value={d.intro.sub} onChange={(sub) => intro({ sub })} />
      </Section>

      <Section id="introTrack" title={SLIDE_LABELS.introTrack} d={d} update={update}>
        <Text label="Título" value={d.introTrack.headline} onChange={(headline) => it({ headline })} />
        <TrackRow track={d.introTrack.track} showPlays={false} onChange={(track) => it({ track })} />
        <Text label="Quando" value={d.introTrack.date} onChange={(date) => it({ date })} />
      </Section>

      <Section id="minutes" title={SLIDE_LABELS.minutes} d={d} update={update}>
        <Text label="Título" value={d.minutes.headline} onChange={(headline) => mn({ headline })} />
        <Num label="Minutos ouvidos" value={d.minutes.minutes} onChange={(minutes) => mn({ minutes })} />
        <Text label="Frase de destaque" area value={d.minutes.percentile} onChange={(percentile) => mn({ percentile })} />
        <div className="two">
          <Text label="Dia mais intenso" value={d.minutes.peakDay} onChange={(peakDay) => mn({ peakDay })} />
          <Num label="Minutos nesse dia" value={d.minutes.peakMinutes} onChange={(peakMinutes) => mn({ peakMinutes })} />
        </div>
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
        <Text label="Rodapé" value={d.genres.note} onChange={(note) => gn({ note })} />
      </Section>

      <Section id="topSongs" title={SLIDE_LABELS.topSongs} d={d} update={update}>
        <Text label="Título" value={d.topSongs.headline} onChange={(headline) => ts({ headline })} />
        {d.topSongs.items.map((s, i) => (
          <TrackRow
            key={i}
            index={i}
            track={s}
            onChange={(n) => ts({ items: d.topSongs.items.map((x, j) => (j === i ? n : x)) })}
            onMove={(dir) => ts({ items: move(d.topSongs.items, i, dir) })}
          />
        ))}
      </Section>

      <Section id="topSong" title={SLIDE_LABELS.topSong} d={d} update={update}>
        <p className="hint">Usa a música nº 1 da lista acima.</p>
        <Text label="Título" value={d.topSong.headline} onChange={(headline) => t1({ headline })} />
        <Text label="Frase" area value={d.topSong.note} onChange={(note) => t1({ note })} />
      </Section>

      <Section id="topArtists" title={SLIDE_LABELS.topArtists} d={d} update={update}>
        <Text label="Título" value={d.topArtists.headline} onChange={(headline) => ta({ headline })} />
        {d.topArtists.items.map((a, i) => (
          <ArtistRow
            key={i}
            index={i}
            artist={a}
            onChange={(n) => ta({ items: d.topArtists.items.map((x, j) => (j === i ? n : x)) })}
            onMove={(dir) => ta({ items: move(d.topArtists.items, i, dir) })}
          />
        ))}
      </Section>

      <Section id="topArtist" title={SLIDE_LABELS.topArtist} d={d} update={update}>
        <p className="hint">Usa o artista nº 1 da lista acima.</p>
        <Text label="Título" value={d.topArtist.headline} onChange={(headline) => a1({ headline })} />
        <Text label="Ranking de fã" value={d.topArtist.fanPercent} onChange={(fanPercent) => a1({ fanPercent })} />
        <Text label="Complemento" value={d.topArtist.note} onChange={(note) => a1({ note })} />
      </Section>

      <Section id="album" title={SLIDE_LABELS.album} d={d} update={update}>
        <Text label="Título" value={d.album.headline} onChange={(headline) => al({ headline })} />
        <div className="row-item plain">
          <ImagePick label="Capa" value={d.album.cover} onChange={(cover) => al({ cover })} />
          <div className="row-fields">
            <input type="text" placeholder="Álbum" value={d.album.title} onChange={(e) => al({ title: e.target.value })} />
            <input type="text" placeholder="Artista" value={d.album.artist} onChange={(e) => al({ artist: e.target.value })} />
            <input type="number" placeholder="Faixas tocadas" aria-label="Faixas tocadas" value={d.album.plays} onChange={(e) => al({ plays: Number(e.target.value) })} />
          </div>
        </div>
        <Text label="Frase" area value={d.album.note} onChange={(note) => al({ note })} />
      </Section>

      <Section id="age" title={SLIDE_LABELS.age} d={d} update={update}>
        <Text label="Título" value={d.age.headline} onChange={(headline) => ag({ headline })} />
        <div className="two">
          <Num label="Idade musical" value={d.age.age} onChange={(age) => ag({ age })} />
          <Num label="Ano passado" value={d.age.lastYear} onChange={(lastYear) => ag({ lastYear })} />
        </div>
        <Text label="Frase" area value={d.age.note} onChange={(note) => ag({ note })} />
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
        <Text label="Descrição" area value={d.status.description} onChange={(description) => st({ description })} />
      </Section>

      <Section id="twin" title={SLIDE_LABELS.twin} d={d} update={update}>
        <Text label="Título" value={d.twin.headline} onChange={(headline) => tw({ headline })} />
        <div className="two">
          <Text label="Cidade" value={d.twin.city} onChange={(city) => tw({ city })} />
          <Text label="País" value={d.twin.country} onChange={(country) => tw({ country })} />
        </div>
        <Text label="Frase" area value={d.twin.note} onChange={(note) => tw({ note })} />
        <span className="field-label">Música de presente</span>
        <TrackRow track={d.twin.gift} showPlays={false} onChange={(gift) => tw({ gift })} />
      </Section>

      <Section id="summary" title={SLIDE_LABELS.summary} d={d} update={update}>
        <Text label="Título" value={d.summary.headline} onChange={(headline) => sm({ headline })} />
        <p className="hint">O resumo junta tudo que você preencheu nos outros slides.</p>
      </Section>
    </div>
  );
}
