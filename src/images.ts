/** Downscale an image blob to a center-cropped square JPEG data URL. */
export function blobToDataUrl(blob: Blob, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Imagem inválida'));
    };
    img.onload = () => {
      URL.revokeObjectURL(url);
      // center-crop to a square so covers and avatars line up
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      const out = Math.min(max, side);
      const c = document.createElement('canvas');
      c.width = c.height = out;
      c.getContext('2d')!.drawImage(img, sx, sy, side, side, 0, 0, out, out);
      resolve(c.toDataURL('image/jpeg', 0.88));
    };
    img.src = url;
  });
}

export const fileToDataUrl = (file: File, max = 720) => blobToDataUrl(file, max);

/** Fetch a Spotify image through our same-origin proxy and return a data URL. */
export async function remoteToDataUrl(src: string): Promise<string> {
  const res = await fetch(`/api/image?url=${encodeURIComponent(src)}`);
  if (!res.ok) throw new Error('Falha ao baixar a imagem');
  return blobToDataUrl(await res.blob());
}
