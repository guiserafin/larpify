export type Kind = 'artist' | 'album' | 'track';

export interface Hit {
  id: string;
  kind: Kind;
  name: string;
  subtitle: string;
  image: string | null;
  thumb: string | null;
  url: string | null;
}

export type Source = 'spotify' | 'deezer' | null;

export type SearchResult = { ok: true; items: Hit[]; source: Source } | { ok: false; reason: 'not_configured' | 'rate_limited' | 'error' };

const cache = new Map<string, { items: Hit[]; source: Source }>();

export async function search(type: Kind, q: string, signal?: AbortSignal): Promise<SearchResult> {
  const key = `${type}:${q.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit) return { ok: true, ...hit };
  try {
    const res = await fetch(`/api/search?type=${type}&q=${encodeURIComponent(q)}`, { signal });
    if (res.status === 503) return { ok: false, reason: 'not_configured' };
    if (res.status === 429) return { ok: false, reason: 'rate_limited' };
    if (!res.ok) return { ok: false, reason: 'error' };
    const { items, source } = (await res.json()) as { items: Hit[]; source: Source };
    cache.set(key, { items, source });
    return { ok: true, items, source };
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    return { ok: false, reason: 'error' };
  }
}
