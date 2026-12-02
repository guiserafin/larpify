import { useRef, useState, type ReactNode } from 'react';
import type { Artist, Data, Img, SlideId, Track } from '../types';
import { useI18n } from '../i18n';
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
  const { t } = useI18n();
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
            alert(t.editor.badImage);
          }
        }}
      />
      {value && (
        <button type="button" className="link" onClick={() => onChange(null)}>
          {t.editor.remove}
        </button>
      )}
    </div>
  );
}

function Section({ id, title, d, update, children, open }: { id?: SlideId; title: string; d: Data; update: Update; children: ReactNode; open?: boolean }) {
  const { t } = useI18n();
  const e = t.editor;
  return (
    <details className="section" open={open}>
      <summary>
        <span className="sec-title">{title}</span>
        {id && (
          <label className="toggle" onClick={(e) => e.stopPropagation()} title={e.showSlide}>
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


function TrackRow({ track, onPatch, index, onMove, playsLabel, showPlays = true }: { track: Track; onPatch: (p: Partial<Track>) => void; index?: number; onMove?: (dir: -1 | 1) => void; playsLabel?: string; showPlays?: boolean }) {
  const { t } = useI18n();
  const e = t.editor;
  const [pick, busy] = usePick<Track>(onPatch, (h) => ({ title: h.name, artist: h.subtitle }), 'cover');
  return (
    <div className="row-item">
      {index !== undefined && <span className="row-num">{index + 1}</span>}
      <ImagePick label={e.cover} value={track.cover} onChange={(cover) => onPatch({ cover })} />
      <div className="row-fields">
        <SearchInput type="track" placeholder={e.trackTitle} value={track.title} busy={busy} onChange={(title) => onPatch({ title })} onPick={pick} />
        <SearchInput type="artist" placeholder={e.trackArtist} value={track.artist} onChange={(artist) => onPatch({ artist })} onPick={(h) => onPatch({ artist: h.name })} />
        {showPlays && (
          <input type="number" placeholder={playsLabel ?? e.plays} aria-label={playsLabel ?? e.plays} value={track.plays} onChange={(e) => onPatch({ plays: Number(e.target.value) })} />
        )}
      </div>
      {onMove && (
        <div className="row-move">
          <button type="button" onClick={() => onMove(-1)} aria-label={e.up}>↑</button>
          <button type="button" onClick={() => onMove(1)} aria-label={e.down}>↓</button>
        </div>
      )}
    </div>
  );
}

function ArtistRow({ artist, onPatch, index, onMove }: { artist: Artist; onPatch: (p: Partial<Artist>) => void; index: number; onMove: (dir: -1 | 1) => void }) {
  const { t } = useI18n();
  const e = t.editor;
  const [pick, busy] = usePick<Artist>(onPatch, (h) => ({ name: h.name }), 'image');
  return (
    <div className="row-item">
      <span className="row-num">{index + 1}</span>
      <ImagePick label={e.photo} round value={artist.image} onChange={(image) => onPatch({ image })} />
      <div className="row-fields">
        <SearchInput type="artist" placeholder={e.artistName} value={artist.name} busy={busy} onChange={(name) => onPatch({ name })} onPick={pick} />
        <div className="two">
          <input type="text" placeholder={e.topFan} aria-label={e.topFan} value={artist.fanPercent} onChange={(e) => onPatch({ fanPercent: e.target.value })} />
          <input type="number" placeholder={e.globalFan} aria-label={e.globalFan} value={artist.fanRank} onChange={(e) => onPatch({ fanRank: Number(e.target.value) })} />
        </div>
        <label className="check">
          <input type="checkbox" checked={artist.tied} onChange={(e) => onPatch({ tied: e.target.checked })} />
          {e.tied}
        </label>
      </div>
      <div className="row-move">
        <button type="button" onClick={() => onMove(-1)} aria-label={e.up}>↑</button>
        <button type="button" onClick={() => onMove(1)} aria-label={e.down}>↓</button>
      </div>
    </div>
  );
}

export function Editor({ d, update }: { d: Data; update: Update }) {
  const { t } = useI18n();
  const e = t.editor;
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
      <Section title={e.you} d={d} update={update} open>
        <div className="two">
          <Text label={e.yourName} value={d.profile.name} onChange={(name) => profile({ name })} />
          <Num label={e.year} value={d.profile.year} onChange={(year) => profile({ year })} />
        </div>
        <Text label={e.footer} value={d.profile.footer} onChange={(footer) => profile({ footer })} hint={e.footerHint} />
        <p className="hint">
          {e.tip[0]}
          <code>{e.tokName}</code>
          {e.tip[1]}
          <code>{e.tokYear}</code>
          {e.tip[2]}
        </p>
      </Section>

      <Section id="introTrack" title={t.slideLabels.introTrack} d={d} update={update}>
        <Text label={e.title} value={d.introTrack.headline} onChange={(headline) => it({ headline })} />
        <TrackRow track={d.introTrack.track} showPlays={false} onPatch={introTrack} />
        <Text label={e.dateTime} value={d.introTrack.date} onChange={(date) => it({ date })} />
      </Section>

      <Section id="minutes" title={t.slideLabels.minutes} d={d} update={update}>
        <Text label={e.title} value={d.minutes.headline} onChange={(headline) => mn({ headline })} />
        <Num label={e.minutes} value={d.minutes.minutes} onChange={(minutes) => mn({ minutes })} />
        <Text label={e.extra} area value={d.minutes.note} onChange={(note) => mn({ note })} />
        <div className="two">
          <Text label={e.peakDay} value={d.minutes.peakDay} onChange={(peakDay) => mn({ peakDay })} />
          <Num label={e.peakMinutes} value={d.minutes.peakMinutes} onChange={(peakMinutes) => mn({ peakMinutes })} />
        </div>
      </Section>

      <Section id="age" title={t.slideLabels.age} d={d} update={update}>
        <Text label={e.title} value={d.age.headline} onChange={(headline) => ag({ headline })} />
        <div className="two">
          <Num label={e.age} value={d.age.age} onChange={(age) => ag({ age })} />
          <Num label={e.lastYear} value={d.age.lastYear} onChange={(lastYear) => ag({ lastYear })} />
        </div>
        <p className="hint">{e.ageHint}</p>
        <Text label={e.extra} area value={d.age.note} onChange={(note) => ag({ note })} />
      </Section>

      <Section id="genres" title={t.slideLabels.genres} d={d} update={update}>
        <Text label={e.title} value={d.genres.headline} onChange={(headline) => gn({ headline })} />
        {d.genres.items.map((g, i) => (
          <div className="row-item plain" key={i}>
            <span className="row-num">{i + 1}</span>
            <div className="row-fields">
              <input type="text" value={g} onChange={(e) => gn({ items: d.genres.items.map((x, j) => (j === i ? e.target.value : x)) })} />
            </div>
            <div className="row-move">
              <button type="button" onClick={() => gn({ items: move(d.genres.items, i, -1) })} aria-label={e.up}>↑</button>
              <button type="button" onClick={() => gn({ items: move(d.genres.items, i, 1) })} aria-label={e.down}>↓</button>
            </div>
          </div>
        ))}
        <Text label={e.extra} value={d.genres.note} onChange={(note) => gn({ note })} />
      </Section>

      <Section id="status" title={t.slideLabels.status} d={d} update={update}>
        <Text label={e.title} value={d.status.headline} onChange={(headline) => st({ headline })} />
        <div className="presets">
          {t.data.statusPresets.map((s) => (
            <button key={s.title} type="button" className={`chip-btn ${d.status.title === s.title ? 'on' : ''}`} onClick={() => st(s)}>
              {s.title}
            </button>
          ))}
        </div>
        <Text label={e.status} value={d.status.title} onChange={(title) => st({ title })} />
        <Num label={e.styles} value={d.status.styles} onChange={(styles) => st({ styles })} />
        <Text label={e.description} area value={d.status.description} onChange={(description) => st({ description })} hint={e.stylesHint(e.tokStyles)} />
      </Section>

      <Section id="topSong" title={t.slideLabels.topSong} d={d} update={update}>
        <p className="hint">{e.topSongHint}</p>
        <Text label={e.title} value={d.topSong.headline} onChange={(headline) => t1({ headline })} />
        <Text label={e.extra} area value={d.topSong.note} onChange={(note) => t1({ note })} />
      </Section>

      <Section id="topSongs" title={t.slideLabels.topSongs} d={d} update={update}>
        <Text label={e.title} value={d.topSongs.headline} onChange={(headline) => ts({ headline })} />
        {d.topSongs.items.map((s, i) => (
          <TrackRow
            key={i}
            index={i}
            track={s}
            playsLabel={e.plays}
            onPatch={songAt(i)}
            onMove={(dir) => update((x) => ({ ...x, topSongs: { ...x.topSongs, items: move(x.topSongs.items, i, dir) } }))}
          />
        ))}
      </Section>

      <Section id="topArtist" title={t.slideLabels.topArtist} d={d} update={update}>
        <p className="hint">{e.topArtistHint}</p>
        <Text label={e.title} value={d.topArtist.headline} onChange={(headline) => a1({ headline })} />
        <Text label={e.brand} value={d.topArtist.brand} onChange={(brand) => a1({ brand })} hint={e.brandHint} />
        <Text label={e.spine} value={d.topArtist.spine} onChange={(spine) => a1({ spine })} hint={e.spineHint} />
        <label className="check">
          <input type="checkbox" checked={d.topArtist.grayscale} onChange={(e) => a1({ grayscale: e.target.checked })} />
          {e.grayscale}
        </label>
      </Section>

      <Section id="topArtists" title={t.slideLabels.topArtists} d={d} update={update}>
        <Text label={e.title} value={d.topArtists.headline} onChange={(headline) => ta({ headline })} />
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

      <Section id="summary" title={t.slideLabels.summary} d={d} update={update}>
        <div className="two">
          <Text label={e.artistsLabel} value={d.summary.artistsLabel} onChange={(artistsLabel) => sm({ artistsLabel })} />
          <Text label={e.songsLabel} value={d.summary.songsLabel} onChange={(songsLabel) => sm({ songsLabel })} />
        </div>
        <p className="hint">{e.summaryHint}</p>
      </Section>
    </div>
  );
}
