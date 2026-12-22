// Live preview. With the firmware's own renderer (remote_render.wasm, built from harmony-ng and put
// into public/wasm/) the screens are exact. Without it a simple canvas drawing shows the palette
// and layout approximately.
import { drawWallpaperPreview, type Crop, type Source } from './image';
import type { HubConfig } from './hubConfig';
import type { Layout, Navigation, Palette, Rows } from './theme';
import type { ThemeFile } from './zip';

export const SCREEN_W = 240;
export const SCREEN_H = 320;

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface WasmBackend {
  api: any;
  mod: any;
}

export type View = 'activities' | 'commands' | 'numpad' | 'devices' | 'settings';
export const VIEWS: { id: View; label: string }[] = [
  { id: 'activities', label: 'Start' },
  { id: 'commands', label: 'Aktion' },
  { id: 'numpad', label: 'Ziffernblock' },
  { id: 'devices', label: 'Geräte' },
  { id: 'settings', label: 'Einstellungen' },
];

export interface PreviewOptions {
  view: View;
  select: number;
  battery: number;
}

const DEMO = {
  activities: [
    { id: '10001', name: 'Watch TV', icon: 'watchtv' },
    { id: '10002', name: 'Listen to Music', icon: 'music' },
    { id: '10003', name: 'Play Xbox', icon: 'xbox' },
    { id: '10004', name: 'Lights', icon: 'light' },
  ],
  devices: [
    { id: '1', name: 'TV', type: 'Television' },
    { id: '2', name: 'Soundbar', type: 'Amplifier' },
  ],
  remoteMap: {},
};

function guessKeyword(label: string): string {
  const s = label.toLowerCase();
  if (s.includes('ps5') || s.includes('playstation')) return 'ps';
  if (s.includes('xbox')) return 'xbox';
  if (s.includes('switch')) return 'switch';
  if (s.includes('sky') || s.includes('sat')) return 'satellite';
  if (s.includes('dvd') || s.includes('bluray')) return 'bluray';
  if (s.includes('netflix')) return 'netflix';
  if (s.includes('musik') || s.includes('music') || s.includes('radio') || s.includes('sonos')) return 'music';
  if (s.includes('licht') || s.includes('light')) return 'light';
  return 'watchtv';
}

function guessDeviceType(label: string): string {
  const s = label.toLowerCase();
  if (s.includes('tv') || s.includes('fernseher') || s.includes('oled') || s.includes('lg') || s.includes('samsung') || s.includes('sony')) return 'Television';
  if (s.includes('avr') || s.includes('denon') || s.includes('yamaha') || s.includes('onkyo') || s.includes('soundbar') || s.includes('verstärker') || s.includes('amp')) return 'Amplifier';
  if (s.includes('ps5') || s.includes('playstation') || s.includes('xbox') || s.includes('switch') || s.includes('nintendo')) return 'GameConsole';
  if (s.includes('sky') || s.includes('vu+') || s.includes('dreambox') || s.includes('sat') || s.includes('receiver')) return 'SetTopBox';
  if (s.includes('dvd') || s.includes('bluray') || s.includes('blu-ray') || s.includes('apple') || s.includes('shield') || s.includes('fire')) return 'MediaPlayer';
  if (s.includes('hue') || s.includes('licht') || s.includes('light')) return 'Light';
  return 'Television';
}

function buildRemoteConfig(hub?: HubConfig) {
  if (!hub || (!hub.activities.length && !hub.devices.length)) return DEMO;
  const activities = hub.activities.length
    ? hub.activities.map((a) => ({ id: a.id, name: a.label, icon: guessKeyword(a.label) }))
    : DEMO.activities;
  const devices = hub.devices.length
    ? hub.devices.map((d) => ({ id: d.id, name: d.label, type: guessDeviceType(d.label) }))
    : DEMO.devices;
  return { activities, devices, remoteMap: {} };
}

/** Loads the WebAssembly renderer when public/wasm holds it; null otherwise */
export async function loadWasm(): Promise<WasmBackend | null> {
  try {
    const url = new URL(`${import.meta.env.BASE_URL}wasm/remote_preview.js`, document.baseURI).href;
    const head = await fetch(url, { method: 'HEAD' });
    if (!head.ok || !(head.headers.get('content-type') ?? '').includes('javascript')) return null;
    const api = await import(/* @vite-ignore */ url);
    const mod = await api.loadRenderer();
    return { api, mod };
  } catch (e) {
    console.warn('Theme Studio: WebAssembly renderer not available', e);
    return null;
  }
}

function rmTree(FS: any, path: string): void {
  let entries: string[];
  try {
    entries = FS.readdir(path);
  } catch {
    return;
  }
  for (const e of entries) {
    if (e === '.' || e === '..') continue;
    const p = `${path}/${e}`;
    if (FS.isDir(FS.stat(p).mode)) rmTree(FS, p);
    else FS.unlink(p);
  }
  FS.rmdir(path);
}

/** Writes the theme into the renderer's filesystem (where the remote has /data/themes) and draws */
export function renderWasm(
  b: WasmBackend,
  canvas: HTMLCanvasElement,
  dir: string,
  files: ThemeFile[],
  o: PreviewOptions,
  hub?: HubConfig,
): void {
  const cfg = buildRemoteConfig(hub);
  const root = `/data/themes/${dir}`;
  rmTree(b.mod.FS, `/r${root}`);
  for (const f of files) b.api.writeFile(b.mod, `${root}/${f.path}`, f.data);
  b.api.writeRemoteConfig(b.mod, cfg);
  b.api.render(b.mod, canvas, {
    view: o.view,
    select: o.select,
    active: o.view === 'commands' || o.view === 'numpad' ? (cfg.activities[0]?.id ?? '10001') : '',
    icons: 'classic',
    battery: o.battery,
    theme: dir,
    layout: 'theme',
  });
}

// ----------------------------------------------------------------- mock

export interface MockInput {
  palette: Palette;
  layout: Layout;
  navigation: Navigation;
  rows: Rows;
  wallpaper: { source: Source | null; crop: Crop; dim: number; png: boolean };
  footerOpacity: number;
  textured: null | {
    tile: HTMLImageElement;
    offsetY: number;
    uppercase: boolean;
    labels: Record<string, string>;
  };
  icons: Record<string, HTMLImageElement>;
}

const NAMES = ['Watch TV', 'Listen to Music', 'Play Xbox', 'Lights'];
const KEYWORDS = ['watchtv', 'music', 'xbox', 'light'];
export const DEMO_IDS = ['10001', '10002', '10003', '10004'];

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function renderMock(canvas: HTMLCanvasElement, m: MockInput, o: PreviewOptions): void {
  const ctx = canvas.getContext('2d')!;
  const p = m.palette;
  ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  if (m.wallpaper.png && m.wallpaper.source) {
    drawWallpaperPreview(canvas, m.wallpaper.source, m.wallpaper.crop, m.wallpaper.dim);
  }

  ctx.fillStyle = p.status_bg;
  ctx.fillRect(0, 0, SCREEN_W, 22);
  ctx.fillStyle = p.text;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('21:30', 8, 11);
  ctx.strokeStyle = p.text_muted;
  ctx.strokeRect(SCREEN_W - 32.5, 6.5, 22, 10);
  ctx.fillStyle = o.battery > 20 ? p.success : p.danger;
  ctx.fillRect(SCREEN_W - 31, 8, Math.max(1, (19 * o.battery) / 100), 7);

  const footer = m.navigation === 'footer';
  const bottom = SCREEN_H - (footer ? 40 : 0);

  if (o.view !== 'activities') {
    ctx.fillStyle = p.text;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Näherung: nur Start-Ansicht', SCREEN_W / 2, SCREEN_H / 2 - 8);
    ctx.fillStyle = p.text_muted;
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('Weitere Ansichten braucht remote_render.wasm', SCREEN_W / 2, SCREEN_H / 2 + 12);
  } else if (m.layout === 'list') {
    const h = 56;
    NAMES.forEach((name, i) => {
      const y = 32 + i * (h + 6);
      if (y + h > bottom) return;
      card(ctx, p, m, 8, y, SCREEN_W - 16, h, i === o.select);
      well(ctx, p, m, 16, y + 8, 40, i === o.select, m.icons[KEYWORDS[i]]);
      ctx.textAlign = 'left';
      ctx.fillStyle = p.text;
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(name, 66, y + h / 2 - 6);
      ctx.fillStyle = p.text_muted;
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('Aktivität', 66, y + h / 2 + 9);
    });
  } else if (m.layout === 'grid') {
    const tx = m.textured;
    const w = tx ? 112 : (SCREEN_W - 8 * 3) / 2;
    const h = tx ? 86 : 92;
    const gap = tx ? (SCREEN_W - 2 * w) / 3 : 8;
    NAMES.forEach((name, i) => {
      const x = gap + (i % 2) * (w + gap);
      const y = 32 + Math.floor(i / 2) * (h + 8);
      if (y + h > bottom) return;
      ctx.textAlign = 'center';
      if (tx) {
        ctx.drawImage(tx.tile, x, y, w, h);
        if (i === o.select) {
          ctx.strokeStyle = '#17b3a6';
          ctx.lineWidth = 2;
          ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
          ctx.lineWidth = 1;
        }
        const icon = m.icons[KEYWORDS[i]];
        const top = y + 6 + tx.offsetY;
        if (icon && icon.complete && icon.naturalWidth) ctx.drawImage(icon, x + (w - 40) / 2, top, 40, 40);
        let text = tx.labels[DEMO_IDS[i]] ?? name;
        if (tx.uppercase) text = text.replace(/[a-z]/g, (c) => c.toUpperCase());
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 12px system-ui, sans-serif';
        ctx.fillText(text, x + w / 2, y + h - 14);
        return;
      }
      card(ctx, p, m, x, y, w, h, i === o.select);
      well(ctx, p, m, x + (w - 44) / 2, y + 8, 44, i === o.select, m.icons[KEYWORDS[i]]);
      ctx.fillStyle = p.text;
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText(name, x + w / 2, y + h - 14);
    });
  } else {
    const w = SCREEN_W - 64;
    const h = Math.min(190, bottom - 70);
    card(ctx, p, m, 32, 42, w, h, true);
    well(ctx, p, m, SCREEN_W / 2 - 35, 62, 70, true, m.icons[KEYWORDS[o.select % NAMES.length]]);
    ctx.textAlign = 'center';
    ctx.fillStyle = p.text;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(NAMES[o.select % NAMES.length], SCREEN_W / 2, 62 + 70 + 28);
    NAMES.forEach((_, i) => {
      ctx.fillStyle = i === o.select % NAMES.length ? p.accent : p.outline;
      ctx.beginPath();
      ctx.arc(SCREEN_W / 2 + (i - 1.5) * 14, 42 + h + 18, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (footer) {
    ctx.globalAlpha = m.footerOpacity / 100;
    ctx.fillStyle = p.header;
    ctx.fillRect(0, bottom, SCREEN_W, 40);
    ctx.globalAlpha = 1;
    ctx.fillStyle = p.divider;
    ctx.fillRect(0, bottom, SCREEN_W, 1);
    ['◀', '●', '▶'].forEach((g, i) => {
      ctx.fillStyle = i === 1 ? p.accent : p.text_muted;
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g, SCREEN_W / 6 + (i * SCREEN_W) / 3, bottom + 21);
    });
  }
}

function card(
  ctx: CanvasRenderingContext2D, p: Palette, m: MockInput,
  x: number, y: number, w: number, h: number, selected: boolean,
): void {
  const flat = m.rows === 'flat';
  ctx.fillStyle = selected ? p.card_sel : p.card;
  if (flat) ctx.fillRect(x, y, w, h);
  else {
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
  }
  ctx.strokeStyle = selected ? p.accent : flat ? p.divider : p.outline;
  ctx.lineWidth = selected ? 2 : 1;
  if (flat) {
    ctx.beginPath();
    ctx.moveTo(x, y + h - 0.5);
    ctx.lineTo(x + w, y + h - 0.5);
    ctx.stroke();
  } else {
    rr(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 8);
    ctx.stroke();
  }
  ctx.lineWidth = 1;
}

function well(
  ctx: CanvasRenderingContext2D, p: Palette, m: MockInput,
  x: number, y: number, size: number, selected: boolean, icon?: HTMLImageElement,
): void {
  ctx.fillStyle = selected ? p.icon_well_sel : p.icon_well;
  rr(ctx, x, y, size, size, 6);
  ctx.fill();
  ctx.strokeStyle = p.icon_well_border;
  rr(ctx, x + 0.5, y + 0.5, size - 1, size - 1, 6);
  ctx.stroke();
  if (icon && icon.complete && icon.naturalWidth) {
    const s = Math.min(size - 8, 40);
    ctx.drawImage(icon, x + (size - s) / 2, y + (size - s) / 2, s, s);
  } else {
    ctx.strokeStyle = p.icon_outline;
    ctx.setLineDash([3, 3]);
    rr(ctx, x + 8.5, y + 8.5, size - 17, size - 17, 4);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

