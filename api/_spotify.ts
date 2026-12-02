// Shared Spotify Web API helpers (Client Credentials flow).
// Files starting with "_" inside /api are not exposed as routes by Vercel.

let cached: { token: string; exp: number } | null = null;

export class ConfigError extends Error {}

export async function getToken(): Promise<string> {
  if (cached && Date.now() < cached.exp) return cached.token;
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new ConfigError('SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET não configurados');
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error(`token ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000 };
  return j.access_token;
}

export function resetToken() {
  cached = null;
}

export type Kind = 'artist' | 'album' | 'track';

export interface Hit {
  id: string;
  kind: Kind;
  name: string;
  subtitle: string;
  image: string | null; // largest
  thumb: string | null; // small, for the dropdown
  url: string | null; // open.spotify.com link (attribution)
}

interface SImage { url: string; width?: number | null; height?: number | null }
interface SNamed { name: string }

function pick(images: SImage[] | undefined) {
  const list = [...(images ?? [])].sort((a, b) => (b.width ?? 0) - (a.width ?? 0));
  const image = list[0]?.url ?? null;
  const thumb = [...list].reverse().find((i) => (i.width ?? 0) >= 64)?.url ?? image;
  return { image, thumb };
}

const names = (a: SNamed[] | undefined) => (a ?? []).map((x) => x.name).join(', ');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalize(kind: Kind, json: any): Hit[] {
  const items: any[] = json?.[`${kind}s`]?.items ?? [];
  return items.filter(Boolean).map((it) => {
    if (kind === 'artist') {
      return { id: it.id, kind, name: it.name, subtitle: (it.genres ?? []).slice(0, 2).join(', '), ...pick(it.images), url: it.external_urls?.spotify ?? null };
    }
    if (kind === 'album') {
      const year = String(it.release_date ?? '').slice(0, 4);
      return { id: it.id, kind, name: it.name, subtitle: [names(it.artists), year].filter(Boolean).join(' · '), ...pick(it.images), url: it.external_urls?.spotify ?? null };
    }
    return { id: it.id, kind, name: it.name, subtitle: names(it.artists), ...pick(it.album?.images), url: it.external_urls?.spotify ?? null };
  });
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
  });
}
