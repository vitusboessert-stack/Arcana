import { useEffect, useState } from 'react';

const pixelatedCache = new Map<string, string>();

/**
 * Downsamples an image onto an offscreen canvas with smoothing disabled and
 * re-exports a crisp quantized PNG data URL so `image-rendering: pixelated`
 * produces authentic chunky pixel blocks instead of high-res painterly shading.
 */
export function usePixelatedSrc(src: string, pixelWidth: number, pixelHeight?: number): string {
  const cacheKey = `${src}|${pixelWidth}x${pixelHeight ?? 'auto'}`;
  const [pixelSrc, setPixelSrc] = useState<string>(() => pixelatedCache.get(cacheKey) ?? src);

  useEffect(() => {
    const cached = pixelatedCache.get(cacheKey);
    if (cached) {
      setPixelSrc(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled || !img.naturalWidth || !img.naturalHeight) return;
      const w = Math.max(8, Math.round(pixelWidth));
      const h = Math.max(8, Math.round(pixelHeight ?? (w * img.naturalHeight) / img.naturalWidth));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      // Subtle color-step quantization so smooth gradients snap into crisp retro pixel clusters
      try {
        const frame = ctx.getImageData(0, 0, w, h);
        const data = frame.data;
        const step = 12;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 24) {
            data[i + 3] = 0;
            continue;
          }
          data[i + 3] = 255;
          data[i] = Math.min(255, Math.round(data[i] / step) * step);
          data[i + 1] = Math.min(255, Math.round(data[i + 1] / step) * step);
          data[i + 2] = Math.min(255, Math.round(data[i + 2] / step) * step);
        }
        ctx.putImageData(frame, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        if (pixelatedCache.size >= 48) pixelatedCache.delete(pixelatedCache.keys().next().value!);
        pixelatedCache.set(cacheKey, dataUrl);
        if (!cancelled) setPixelSrc(dataUrl);
      } catch {
        // Fallback if canvas tainted
        if (!cancelled) setPixelSrc(src);
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
      img.onload = null;
    };
  }, [cacheKey, pixelHeight, pixelWidth, src]);

  return pixelSrc;
}
