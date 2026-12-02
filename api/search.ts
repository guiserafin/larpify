import { ConfigError, getToken, json, normalize, resetToken, type Kind } from './_spotify.js';

const KINDS: Kind[] = ['artist', 'album', 'track'];

export async function GET(request: Request) {
  const u = new URL(request.url);
  const q = (u.searchParams.get('q') ?? '').trim().slice(0, 100);
  const type = u.searchParams.get('type') as Kind;
  if (!KINDS.includes(type)) return json({ error: 'type inválido' }, 400);
  if (q.length < 2) return json({ items: [] });

  try {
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
    if (res.status === 429) return json({ error: 'rate_limited' }, 429, { 'Retry-After': res.headers.get('Retry-After') ?? '5' });
    if (!res.ok) {
      console.error('spotify search failed', res.status, (await res.text()).slice(0, 300));
      return json({ error: `spotify ${res.status}` }, 502);
    }
    // identical queries are served from Vercel's CDN for a day
    return json({ items: normalize(type, await res.json()) }, 200, {
      'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=86400',
    });
  } catch (e) {
    if (e instanceof ConfigError) return json({ error: 'not_configured' }, 503);
    console.error('search error', e);
    return json({ error: 'upstream', detail: String((e as Error).message ?? e).slice(0, 200) }, 502);
  }
}
