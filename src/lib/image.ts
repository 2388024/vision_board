/** Read an image file and downscale it to a JPEG/PNG data URL so it fits in localStorage. */
export function fileToDataUrl(file: File, maxSize = 1600, quality = 0.85): Promise<{ src: string; w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        const keepAlpha = file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/gif';
        resolve({ src: canvas.toDataURL(keepAlpha ? 'image/png' : 'image/jpeg', quality), w, h });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const isImageFile = (f: File) => f.type.startsWith('image/');
