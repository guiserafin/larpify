// Deezer public search API (no key needed). Used when Spotify refuses a request.
import type { Hit, Kind } from './_spotify.js';

const PATH: Record<Kind, string> = { artist: 'search/artist', album: 'search/album', track: 'search/track' };

// Deezer returns a generic silhouette URL (empty hash: ".../artist//...") when there is no picture.
const img = (u: unknown): string | null => (typeof u === 'string' && u && !/\/images\/\w+\/\//.test(u) ? u : null);

export async function deezerSearch(kind: Kind, q: string): Promise<Hit[]> {
  const url = new URL(`https://api.deezer.com/${PATH[kind]}`);
  url.searchParams.set('q', q);
  url.searchParams.set('limit', '8');
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`deezer ${res.status}`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const j: any = await res.json();
  if (j?.error) throw new Error(`deezer ${j.error.code ?? ''} ${j.error.message ?? ''}`.trim());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any[] = Array.isArray(j?.data) ? j.data : [];
  return data.filter(Boolean).map((it): Hit => {
    if (kind === 'artist') {
      return {
        id: `dz-${it.id}`,
        kind,
        name: it.name,
        subtitle: it.nb_fan ? `${new Intl.NumberFormat('pt-BR').format(it.nb_fan)} fãs` : '',
        image: img(it.picture_xl) ?? img(it.picture_big),
        thumb: img(it.picture_medium) ?? img(it.picture_small),
        url: it.link ?? null,
      };
    }
    if (kind === 'album') {
      return {
        id: `dz-${it.id}`,
        kind,
        name: it.title,
        subtitle: it.artist?.name ?? '',
        image: img(it.cover_xl) ?? img(it.cover_big),
        thumb: img(it.cover_medium) ?? img(it.cover_small),
        url: it.link ?? null,
      };
    }
    return {
      id: `dz-${it.id}`,
      kind,
      name: it.title,
      subtitle: it.artist?.name ?? '',
      image: img(it.album?.cover_xl) ?? img(it.album?.cover_big),
      thumb: img(it.album?.cover_medium) ?? img(it.album?.cover_small),
      url: it.link ?? null,
    };
  });
}
