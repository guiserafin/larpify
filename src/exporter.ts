import { toBlob } from 'html-to-image';

const OPTS = { pixelRatio: 3, cacheBust: true, skipAutoScale: true } as const;

export async function cardToBlob(node: HTMLElement): Promise<Blob> {
  await document.fonts.ready;
  // first pass warms up font/image embedding (Safari quirk), second is the real one
  await toBlob(node, OPTS).catch(() => null);
  const blob = await toBlob(node, OPTS);
  if (!blob) throw new Error('Falha ao gerar imagem');
  return blob;
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function shareOrDownload(blob: Blob, name: string, title = 'Larpify') {
  const file = new File([blob], name, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare && nav.canShare({ files: [file] })) {
    try {
      await nav.share({ files: [file], title });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  download(blob, name);
}

type ShareNav = Navigator & { canShare?: (d: ShareData) => boolean };

/**
 * Opens the phone's share sheet with only the image, which is what makes Instagram
 * offer "Stories" there (adding text can make it share as a message instead).
 * Returns 'unsupported' where files can't be shared (most desktop browsers).
 */
export async function shareImage(blob: Blob, name: string): Promise<'shared' | 'cancelled' | 'unsupported'> {
  const file = new File([blob], name, { type: 'image/png' });
  const nav = navigator as ShareNav;
  if (!nav.canShare?.({ files: [file] })) return 'unsupported';
  try {
    await nav.share({ files: [file] });
    return 'shared';
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'cancelled';
    return 'unsupported';
  }
}
