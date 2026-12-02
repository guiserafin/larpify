/** Read an uploaded file and downscale it to a square-ish JPEG data URL. */
export function fileToDataUrl(file: File, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida'));
      img.onload = () => {
        // center-crop to a square so covers and avatars line up
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const out = Math.min(max, side);
        const c = document.createElement('canvas');
        c.width = c.height = out;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
        resolve(c.toDataURL('image/jpeg', 0.88));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
