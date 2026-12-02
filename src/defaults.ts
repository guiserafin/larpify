import type { Data } from './types';
import { STRINGS, type Lang, type Strings } from './i18n';

export function defaultData(lang: Lang): Data {
  const s = STRINGS[lang].data;
  const preset = s.statusPresets[0];
  return {
    enabled: {
      introTrack: true,
      minutes: true,
      age: true,
      genres: true,
      status: true,
      topSong: true,
      topSongs: true,
      topArtist: true,
      topArtists: true,
      summary: true,
    },
    profile: { name: 'Gui', year: 2026, footer: 'made by larpify' },
    introTrack: {
      headline: s.introHeadline,
      date: s.introDate,
      track: { title: 'Fogos de Neon', artist: 'Lua Vermelha', cover: null, plays: 0 },
    },
    minutes: { headline: s.minutes, minutes: 48213, note: '', peakDay: '', peakMinutes: 0 },
    age: { headline: s.age, age: 31, lastYear: 27, note: '' },
    genres: { headline: s.genres, items: [...s.genreItems], note: '' },
    status: { headline: s.status, title: preset.title, description: preset.description, styles: 36 },
    topSong: { headline: s.topSong, note: '' },
    topSongs: {
      headline: s.topSongs,
      items: [
        { title: 'Céu de Fevereiro', artist: 'Os Cometas, Marina Duna', cover: null, plays: 287 },
        { title: 'Sinal Fechado no Leblon', artist: 'Marina Duna', cover: null, plays: 214 },
        { title: 'Glitter na Calçada', artist: 'Bando Elétrico, Teo Sal', cover: null, plays: 198 },
        { title: 'Última Linha do Metrô', artist: 'Lua Vermelha', cover: null, plays: 176 },
        { title: 'Mapa sem Norte', artist: 'Teo Sal', cover: null, plays: 151 },
      ],
    },
    topArtist: { headline: s.topArtist, brand: s.brand, spine: s.spine, grayscale: false },
    topArtists: {
      headline: s.topArtists,
      items: [
        { name: 'Os Cometas', image: null, fanPercent: '4%', fanRank: 412905, tied: false },
        { name: 'Marina Duna', image: null, fanPercent: '12%', fanRank: 1873220, tied: true },
        { name: 'Lua Vermelha', image: null, fanPercent: '2%', fanRank: 96340, tied: false },
        { name: 'Bando Elétrico', image: null, fanPercent: '19%', fanRank: 2250117, tied: false },
        { name: 'Teo Sal', image: null, fanPercent: '7%', fanRank: 530884, tied: false },
      ],
    },
    summary: { artistsLabel: s.artistsLabel, songsLabel: s.songsLabel },
  };
}

/**
 * Moves texts that are still a sample/default in another language over to `lang`.
 * Anything the person typed themselves is left alone.
 */
export function localizeData(d: Data, lang: Lang): Data {
  const to = STRINGS[lang].data;
  const others = (Object.keys(STRINGS) as Lang[]).filter((l) => l !== lang).map((l) => STRINGS[l].data);
  type D = Strings['data'];
  type K = { [k in keyof D]: D[k] extends string ? k : never }[keyof D];
  const swap = (value: string, key: K) => (others.some((o) => o[key] === value) ? to[key] : value);
  const swapGenre = (g: string) => {
    for (const o of others) {
      const i = o.genreItems.indexOf(g);
      if (i >= 0) return to.genreItems[i];
    }
    return g;
  };
  let status = d.status;
  for (const o of others) {
    const i = o.statusPresets.findIndex((p) => p.title === d.status.title);
    if (i < 0) continue;
    const p = o.statusPresets[i];
    status = {
      ...status,
      title: to.statusPresets[i].title,
      description: d.status.description === p.description ? to.statusPresets[i].description : d.status.description,
    };
    break;
  }
  return {
    ...d,
    introTrack: { ...d.introTrack, headline: swap(d.introTrack.headline, 'introHeadline'), date: swap(d.introTrack.date, 'introDate') },
    minutes: { ...d.minutes, headline: swap(d.minutes.headline, 'minutes') },
    age: { ...d.age, headline: swap(d.age.headline, 'age') },
    genres: { ...d.genres, headline: swap(d.genres.headline, 'genres'), items: d.genres.items.map(swapGenre) },
    status: { ...status, headline: swap(status.headline, 'status') },
    topSong: { ...d.topSong, headline: swap(d.topSong.headline, 'topSong') },
    topSongs: { ...d.topSongs, headline: swap(d.topSongs.headline, 'topSongs') },
    topArtist: { ...d.topArtist, headline: swap(d.topArtist.headline, 'topArtist'), brand: swap(d.topArtist.brand, 'brand'), spine: swap(d.topArtist.spine, 'spine') },
    topArtists: { ...d.topArtists, headline: swap(d.topArtists.headline, 'topArtists') },
    summary: { artistsLabel: swap(d.summary.artistsLabel, 'artistsLabel'), songsLabel: swap(d.summary.songsLabel, 'songsLabel') },
  };
}

/** Replaces {nome}/{name} and {ano}/{year} in any text. */
export function fill(text: string, d: Data, t: Strings): string {
  return text
    .replace(/\{(nome|name)\}/gi, d.profile.name || t.card.you)
    .replace(/\{(ano|year)\}/gi, String(d.profile.year));
}

/** Placeholder for the number of styles in the status description, in either language. */
export const STYLES_TOKEN = /\{(estilos|styles)\}/i;

export const fmt = (n: number, t: Strings) => new Intl.NumberFormat(t.locale).format(Math.round(n || 0));
