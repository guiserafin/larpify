import { ConfigError, getToken, json, normalize, resetToken, type Hit, type Kind } from './_spotify.js';
import { deezerSearch } from './_deezer.js';

const KINDS: Kind[] = ['artist', 'album', 'track'];

// After Spotify refuses (e.g. 403 "premium required"), skip it for a while on this
// instance instead of paying a failed round-trip on every keystroke.
let spotifyDownUntil = 0;
const COOLDOWN_MS = 10 * 60 * 1000;

const CACHE = { 'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=86400' };

async function spotifySearch(type: Kind, q: string): Promise<Hit[]> {
  const call = async () => {
    const api = new URL('https://api.spotify.com/v1/search');
    api.searchParams.set('q', q);
    api.searchParams.set('type', type);
    api.searchParams.set('limit', '8');
    api.searchParams.set('market', 'BR');
    return fetch(api, { headers: { Authorization: `Bearer ${await getToken()}` } });
  };
  let res = await call();
  if (res.status === 401) {
    resetToken();
    res = await call();
  }
  if (!res.ok) throw new Error(`spotify ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return normalize(type, await res.json());
}

export async function GET(request: Request) {
  const u = new URL(request.url);
  const q = (u.searchParams.get('q') ?? '').trim().slice(0, 100);
  const type = u.searchParams.get('type') as Kind;
  if (!KINDS.includes(type)) return json({ error: 'type inválido' }, 400);
  if (q.length < 2) return json({ items: [], source: null });

  if (Date.now() >= spotifyDownUntil) {
    try {
      const items = await spotifySearch(type, q);
      return json({ items, source: 'spotify' }, 200, CACHE);
    } catch (e) {
      if (!(e instanceof ConfigError)) {
        spotifyDownUntil = Date.now() + COOLDOWN_MS;
        console.error('spotify refused, falling back to deezer:', (e as Error).message);
      }
    }
  }

  try {
    const items = await deezerSearch(type, q);
    console.log(`search source=deezer type=${type} results=${items.length}`);
    return json({ items, source: 'deezer' }, 200, CACHE);
  } catch (e) {
    console.error('deezer error', (e as Error).message);
    return json({ error: 'upstream' }, 502);
  }
}
