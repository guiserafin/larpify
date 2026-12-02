// Same-origin proxy for Spotify cover art, so images can be drawn on a canvas and
// exported as PNG without CORS issues. Only Spotify's and Deezer's image CDNs are allowed.
const ALLOWED = new Set([
  'i.scdn.co',
  'mosaic.scdn.co',
  'image-cdn-ak.spotifycdn.com',
  'image-cdn-fa.spotifycdn.com',
  'cdn-images.dzcdn.net',
  'e-cdns-images.dzcdn.net',
  'cdns-images.dzcdn.net',
]);

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get('url') ?? '';
  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return new Response('bad url', { status: 400 });
  }
  if (target.protocol !== 'https:' || !ALLOWED.has(target.hostname)) return new Response('host not allowed', { status: 400 });

  const res = await fetch(target, { redirect: 'error' }).catch(() => null);
  const type = res?.headers.get('Content-Type') ?? '';
  if (!res || !res.ok || !type.startsWith('image/')) return new Response('upstream', { status: 502 });
  return new Response(res.body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=604800, s-maxage=2592000, immutable',
    },
  });
}
