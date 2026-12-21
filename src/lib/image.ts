// Image processing: sharp downscaling with pica (Lanczos) and lossless PNG encoding with upng-js.
import createPica from 'pica';
import UPNG from 'upng-js';

// pica 10 premultiplies alpha by itself when the source has transparent pixels
const pica = createPica();

export type Source = ImageBitmap | HTMLImageElement;

export const WALLPAPER_W = 240;
export const WALLPAPER_H = 320;
export const ICON_LARGE = 70;
export const ICON_SMALL = 40;

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function sourceSize(src: Source): { w: number; h: number } {
  if (src instanceof HTMLImageElement) return { w: src.naturalWidth || 300, h: src.naturalHeight || 300 };
  return { w: src.width, h: src.height };
}

export async function loadSource(file: Blob): Promise<Source> {
  if (file.type !== 'image/svg+xml') return createImageBitmap(file);
  // createImageBitmap is unreliable for SVG, an <img> is not
  const img = new Image();
  img.src = URL.createObjectURL(file);
  await img.decode();
  return img;
}

function toPng(data: ImageData, colors: number): Uint8Array {
  const copy = data.data.slice().buffer as ArrayBuffer;
  return new Uint8Array(UPNG.encode([copy], data.width, data.height, colors));
}

export function imageDataOf(canvas: HTMLCanvasElement): ImageData {
  return canvas.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, canvas.width, canvas.height);
}

// ---------------------------------------------------------------- icons

export interface IconOptions {
  /** share of the icon left empty on each side, 0 to 0.3 */
  padding: number;
  /** unsharp mask strength after scaling, 0 = off */
  sharpen: number;
  /** 0 = lossless truecolour PNG, else the number of palette colours (smaller files) */
  colors: number;
}

/** The icon centred in a square canvas of `size`, scaled with Lanczos from a larger rendering */
export async function renderIcon(src: Source, size: number, o: IconOptions): Promise<Uint8Array> {
  const { w, h } = sourceSize(src);
  const inner = 1 - 2 * o.padding;
  // Work at the source's own resolution when it has more than 4x the target; vector sources
  // are rendered at this size, so they come out sharp as well
  const hi = Math.min(2048, Math.max(size * 4, Math.ceil(Math.max(w, h) / inner)));
  const big = makeCanvas(hi, hi);
  const ctx = big.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  const scale = (hi * inner) / Math.max(w, h);
  const dw = w * scale;
  const dh = h * scale;
  ctx.drawImage(src, (hi - dw) / 2, (hi - dh) / 2, dw, dh);

  const out = makeCanvas(size, size);
  await pica.resize(big, out, {
    filter: 'lanczos3',
    unsharpAmount: o.sharpen,
    unsharpRadius: 0.6,
    unsharpThreshold: 2,
  });
  return toPng(imageData(out), o.colors);
}

function imageData(c: HTMLCanvasElement): ImageData {
  return imageDataOf(c);
}

// ------------------------------------------------------------ wallpaper

export interface Crop {
  /** centre of the visible area as a share of the source, 0 to 1 */
  cx: number;
  cy: number;
  /** 1 = the 3:4 frame just covers the image, larger = zoomed in */
  zoom: number;
}

export function cropRect(sw: number, sh: number, crop: Crop): { x: number; y: number; w: number; h: number } {
  const aspect = WALLPAPER_W / WALLPAPER_H;
  let w = sw;
  let h = sw / aspect;
  if (h > sh) {
    h = sh;
    w = sh * aspect;
  }
  w /= crop.zoom;
  h /= crop.zoom;
  const x = Math.min(Math.max(crop.cx * sw - w / 2, 0), sw - w);
  const y = Math.min(Math.max(crop.cy * sh - h / 2, 0), sh - h);
  return { x, y, w, h };
}

/** Fast preview for dragging: the crop drawn into a 240x320 canvas, dimmed */
export function drawWallpaperPreview(canvas: HTMLCanvasElement, src: Source, crop: Crop, dim: number): void {
  const { w, h } = sourceSize(src);
  const r = cropRect(w, h, crop);
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, canvas.width, canvas.height);
  if (dim > 0) {
    ctx.fillStyle = `rgba(0,0,0,${dim})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

/** Floyd-Steinberg dithering to the RGB565 levels the remote's display has, which avoids
 *  visible banding in gradients. */
function ditherTo565(px: Uint8ClampedArray, w: number, h: number): void {
  const f = new Float32Array(w * h * 3);
  for (let i = 0, j = 0; i < px.length; i += 4, j += 3) {
    f[j] = px[i];
    f[j + 1] = px[i + 1];
    f[j + 2] = px[i + 2];
  }
  const spread = (x: number, y: number, c: number, e: number, k: number) => {
    if (x < 0 || x >= w || y >= h) return;
    f[(y * w + x) * 3 + c] += e * k;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let c = 0; c < 3; c++) {
        const i = (y * w + x) * 3 + c;
        const old = Math.min(255, Math.max(0, f[i]));
        const levels = c === 1 ? 63 : 31;
        const nv = (Math.round((old / 255) * levels) / levels) * 255;
        const err = old - nv;
        f[i] = nv;
        spread(x + 1, y, c, err, 7 / 16);
        spread(x - 1, y + 1, c, err, 3 / 16);
        spread(x, y + 1, c, err, 5 / 16);
        spread(x + 1, y + 1, c, err, 1 / 16);
      }
    }
  }
  for (let i = 0, j = 0; i < px.length; i += 4, j += 3) {
    px[i] = Math.round(f[j]);
    px[i + 1] = Math.round(f[j + 1]);
    px[i + 2] = Math.round(f[j + 2]);
    px[i + 3] = 255;
  }
}

export interface WallpaperOptions {
  crop: Crop;
  /** 0 to 0.8, share of black laid over the image so text and icons stay readable */
  dim: number;
  dither: boolean;
  colors: number;
}

/** wallpaper.png: exactly 240x320, as load_wallpaper_asset() requires, opaque */
export async function renderWallpaper(src: Source, o: WallpaperOptions): Promise<Uint8Array> {
  const { w, h } = sourceSize(src);
  const r = cropRect(w, h, o.crop);
  const part = makeCanvas(r.w, r.h);
  part.getContext('2d')!.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, part.width, part.height);
  const out = makeCanvas(WALLPAPER_W, WALLPAPER_H);
  await pica.resize(part, out, { filter: 'lanczos3' });

  const img = imageData(out);
  const px = img.data;
  const k = 1 - o.dim;
  for (let i = 0; i < px.length; i += 4) {
    px[i] = px[i] * k;
    px[i + 1] = px[i + 1] * k;
    px[i + 2] = px[i + 2] * k;
    px[i + 3] = 255;
  }
  if (o.dither) ditherTo565(px, WALLPAPER_W, WALLPAPER_H);
  return toPng(img, o.colors);
}

export function pngUrl(bytes: Uint8Array): string {
  return URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/png' }));
}

// -------------------------------------------------- tiles and per-item artwork

export const TILE_W = 112;
export const TILE_H = 86;

/** grid/tile.png and grid/tile_active_overlay.png: the native tile size, alpha kept. A source of another
 *  aspect ratio is cropped around its centre. */
export async function renderTile(src: Source, colors: number): Promise<Uint8Array> {
  const { w, h } = sourceSize(src);
  const scale = Math.max(TILE_W / w, TILE_H / h);
  const cw = TILE_W / scale;
  const ch = TILE_H / scale;
  const part = makeCanvas(cw, ch);
  part.getContext('2d')!.drawImage(src, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, part.width, part.height);
  const out = makeCanvas(TILE_W, TILE_H);
  await pica.resize(part, out, { filter: 'lanczos3' });
  return toPng(imageData(out), colors);
}

/** A logo scaled to fit a box, aspect ratio kept (what the remote does with a wide logo: it fits it into
 *  58 px width and the free height). The output has the fitted size, not the box size. */
export async function renderLogo(src: Source, maxW: number, maxH: number, o: IconOptions): Promise<Uint8Array> {
  const { w, h } = sourceSize(src);
  const scale = Math.min(maxW / w, maxH / h);
  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));
  const hw = Math.min(2048, Math.max(w, tw * 4));
  const hh = Math.max(1, Math.round((hw * h) / w));
  const big = makeCanvas(hw, hh);
  const ctx = big.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, big.width, big.height);
  const out = makeCanvas(tw, th);
  await pica.resize(big, out, {
    filter: 'lanczos3',
    unsharpAmount: o.sharpen,
    unsharpRadius: 0.6,
    unsharpThreshold: 2,
  });
  return toPng(imageData(out), o.colors);
}
