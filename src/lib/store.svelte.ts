// Editor state (Svelte 5 runes). Everything the exported theme contains is derived from here.
import {
  buildThemeJson, CLASSIC_PALETTE, DARK_PALETTE, validate,
  type GridLabel, type GridStyle, type Keypad, type Layout, type Navigation, type Palette, type Rows,
} from './theme';
import {
  ICON_LARGE, ICON_SMALL, loadSource, pngUrl, renderIcon, renderLogo, renderTile, renderWallpaper,
  type Crop, type Source,
} from './image';
import { importZip, type ThemeFile } from './zip';

export interface IconEntry {
  keyword: string;
  large: Uint8Array | null;
  small: Uint8Array | null;
  url: string;
}

export interface FontEntry {
  path: string;
  /** null when the theme names a font it does not bring along (it comes from a sibling via `assets`) */
  data: Uint8Array | null;
}

export interface PngEntry {
  png: Uint8Array;
  url: string;
}

export type ArtKind = 'activities' | 'devices';

export interface ArtworkEntry extends PngEntry {
  kind: ArtKind;
  id: string;
}

const enc = new TextEncoder();

function readLimit(): number {
  try {
    return Number(localStorage.getItem('theme-studio.limitKb')) || 0;
  } catch {
    return 0;
  }
}

class Studio {
  dir = $state('mytheme');
  label = $state('Mein Theme');
  palette = $state<Palette>({ ...DARK_PALETTE });
  layout = $state<Layout>('list');
  navigation = $state<Navigation>('default');
  keypad = $state<Keypad>('default');
  rows = $state<Rows>('default');
  lineArt = $state('#F5F5FA');
  footerOpacity = $state(100);

  // Textured grid (grid_style "textured") and its options
  gridStyle = $state<GridStyle>('default');
  gridIconOffsetY = $state(0);
  gridUppercase = $state(false);
  gridArtOutline = $state(false);
  gridLabels = $state<GridLabel[]>([]);
  gridWideIcons = $state<string[]>([]);
  tiles = $state<{ tile: PngEntry | null; overlay: PngEntry | null }>({ tile: null, overlay: null });

  largeText = $state<string[]>([]);

  /** <kind>/<id>.png: artwork for one activity or device */
  artwork = $state<ArtworkEntry[]>([]);

  /** What an imported theme.json holds that the editor has no field for, written back unchanged */
  extra = $state<Record<string, unknown>>({});
  paletteExtra = $state<Record<string, string>>({});
  paletteRoles = $state<string[] | null>(null);
  wallpaperFallback = $state<string | null>('none');
  keyOrder = $state<string[]>([]);

  fonts = $state<Record<string, FontEntry>>({});
  extras = $state<ThemeFile[]>([]);
  licenses = $state<string | null>(null);
  icons = $state<IconEntry[]>([]);

  // Image processing settings
  padding = $state(0.08);
  sharpen = $state(30);
  /** 0 = lossless truecolour PNG, else palette colours */
  colors = $state(0);

  wallpaper = $state({
    source: null as Source | null,
    png: null as Uint8Array | null,
    url: '',
    cx: 0.5,
    cy: 0.5,
    zoom: 1,
    dim: 0.3,
    dither: false,
    busy: false,
  });

  limitKb = $state(readLimit());

  #wpTimer: ReturnType<typeof setTimeout> | undefined;
  #wpSeq = 0;

  themeJson = $derived.by(() => {
    const fontPaths: Record<string, string> = {};
    for (const [k, f] of Object.entries(this.fonts)) fontPaths[k] = f.path;
    return buildThemeJson({
      label: this.label,
      palette: this.palette,
      paletteExtra: this.paletteExtra,
      paletteRoles: this.paletteRoles,
      layout: this.layout,
      navigation: this.navigation,
      keypad: this.keypad,
      rows: this.rows,
      lineArt: this.lineArt,
      footerOpacity: this.footerOpacity,
      gridStyle: this.gridStyle,
      gridIconOffsetY: this.gridIconOffsetY,
      gridUppercase: this.gridUppercase,
      gridArtOutline: this.gridArtOutline,
      gridLabels: this.gridLabels,
      gridWideIcons: this.gridWideIcons,
      largeText: this.largeText,
      fontPaths,
      hasWallpaper: this.wallpaper.png !== null,
      wallpaperFallback: this.wallpaperFallback,
      extra: this.extra,
      keyOrder: this.keyOrder,
    });
  });

  files = $derived.by((): ThemeFile[] => {
    const out: ThemeFile[] = [{ path: 'theme.json', data: enc.encode(this.themeJson) }];
    if (this.wallpaper.png) out.push({ path: 'wallpaper.png', data: this.wallpaper.png });
    for (const i of this.icons) {
      if (i.large) out.push({ path: `icons/${i.keyword}.png`, data: i.large });
      if (i.small) out.push({ path: `icons/${i.keyword}_small.png`, data: i.small });
    }
    if (this.tiles.tile) out.push({ path: 'grid/tile.png', data: this.tiles.tile.png });
    if (this.tiles.overlay) out.push({ path: 'grid/tile_active_overlay.png', data: this.tiles.overlay.png });
    for (const a of this.artwork) out.push({ path: `${a.kind}/${a.id}.png`, data: a.png });
    for (const f of Object.values(this.fonts)) if (f.data) out.push({ path: f.path, data: f.data });
    if (this.licenses) out.push({ path: 'LICENSES.md', data: enc.encode(this.licenses) });
    out.push(...this.extras);
    return out;
  });

  /** Bytes by kind, as the remote stores them (PNG and fonts are not compressed any further) */
  sizes = $derived.by(() => {
    const sum = (f: (p: string) => boolean) =>
      this.files.filter((x) => f(x.path)).reduce((n, x) => n + x.data.length, 0);
    const wallpaper = sum((p) => p === 'wallpaper.png');
    const icons = sum((p) => p.startsWith('icons/') || p.startsWith('grid/') || /^(activities|devices)\//.test(p));
    const fonts = sum((p) => p.startsWith('fonts/'));
    const total = sum(() => true);
    return { wallpaper, icons, fonts, other: total - wallpaper - icons - fonts, total };
  });

  check = $derived(
    validate({
      dir: this.dir,
      label: this.label,
      keywords: this.icons.map((i) => i.keyword),
      layout: this.layout,
      gridStyle: this.gridStyle,
      hasTile: this.tiles.tile !== null,
      gridLabels: this.gridLabels,
      gridWideIcons: this.gridWideIcons,
      artworkIds: this.artwork.map((a) => a.id),
    }),
  );
  problems = $derived(this.check.problems);
  warnings = $derived(this.check.warnings);

  setLimit(kb: number): void {
    this.limitKb = kb;
    try {
      localStorage.setItem('theme-studio.limitKb', String(kb));
    } catch {
      /* private mode: the limit just isn't remembered */
    }
  }

  applyPreset(p: 'dark' | 'classic'): void {
    this.palette = { ...(p === 'dark' ? DARK_PALETTE : CLASSIC_PALETTE) };
    this.lineArt = '#F5F5FA';
  }

  // ---------------------------------------------------------------- icons

  /** Originals of the icons added in this session, so changed settings can process them again */
  #iconSources = new Map<string, Source>();

  async #processIcon(keyword: string, src: Source): Promise<void> {
    const o = { padding: this.padding, sharpen: this.sharpen, colors: this.colors };
    const [large, small] = await Promise.all([
      renderIcon(src, ICON_LARGE, o),
      renderIcon(src, ICON_SMALL, o),
    ]);
    this.#putIcon({ keyword, large, small, url: pngUrl(small) });
  }

  async addIcon(file: Blob, keyword: string): Promise<void> {
    const src = await loadSource(file);
    this.#iconSources.set(keyword, src);
    await this.#processIcon(keyword, src);
  }

  /** Icons that still have their original (not those from an imported theme) */
  get reprocessable(): number {
    return this.icons.filter((i) => this.#iconSources.has(i.keyword)).length;
  }

  async reprocessIcons(): Promise<void> {
    for (const [keyword, src] of this.#iconSources) {
      if (this.icons.some((i) => i.keyword === keyword)) await this.#processIcon(keyword, src);
    }
  }

  #putIcon(entry: IconEntry): void {
    const at = this.icons.findIndex((i) => i.keyword === entry.keyword);
    if (at >= 0) {
      URL.revokeObjectURL(this.icons[at].url);
      this.icons[at] = entry;
    } else {
      this.icons.push(entry);
      this.icons.sort((a, b) => a.keyword.localeCompare(b.keyword));
    }
  }

  removeIcon(keyword: string): void {
    const at = this.icons.findIndex((i) => i.keyword === keyword);
    if (at < 0) return;
    URL.revokeObjectURL(this.icons[at].url);
    this.icons.splice(at, 1);
    this.#iconSources.delete(keyword);
  }

  // ------------------------------------------------------------ wallpaper

  async setWallpaperSource(file: Blob): Promise<void> {
    this.wallpaper.source = await loadSource(file);
    this.wallpaper.cx = 0.5;
    this.wallpaper.cy = 0.5;
    this.wallpaper.zoom = 1;
    this.scheduleWallpaper();
  }

  scheduleWallpaper(): void {
    const w = this.wallpaper;
    if (!w.source) return;
    w.busy = true;
    clearTimeout(this.#wpTimer);
    this.#wpTimer = setTimeout(async () => {
      const seq = ++this.#wpSeq;
      const crop: Crop = { cx: w.cx, cy: w.cy, zoom: w.zoom };
      const png = await renderWallpaper(w.source!, { crop, dim: w.dim, dither: w.dither, colors: this.colors });
      if (seq !== this.#wpSeq) return;
      if (w.url) URL.revokeObjectURL(w.url);
      w.png = png;
      w.url = pngUrl(png);
      w.busy = false;
    }, 250);
  }

  /** The user takes the wallpaper away: the theme says "none" and the remote paints the Background colour */
  clearWallpaper(): void {
    this.#dropWallpaper();
    this.wallpaperFallback = 'none';
  }

  #dropWallpaper(): void {
    clearTimeout(this.#wpTimer);
    this.#wpSeq++;
    if (this.wallpaper.url) URL.revokeObjectURL(this.wallpaper.url);
    Object.assign(this.wallpaper, { source: null, png: null, url: '', busy: false });
  }

  // ------------------------------------------------- tiles and artwork

  async setTile(kind: 'tile' | 'overlay', file: Blob): Promise<void> {
    const png = await renderTile(await loadSource(file), this.colors);
    const old = this.tiles[kind];
    if (old) URL.revokeObjectURL(old.url);
    this.tiles[kind] = { png, url: pngUrl(png) };
  }

  clearTile(kind: 'tile' | 'overlay'): void {
    const old = this.tiles[kind];
    if (old) URL.revokeObjectURL(old.url);
    this.tiles[kind] = null;
  }

  /** square: 44x44, as the remote draws a row or tile icon. wide: fitted into 58 px width, for grid_wide_icons. */
  async addArtwork(kind: ArtKind, id: string, file: Blob, mode: 'square' | 'wide'): Promise<void> {
    const src = await loadSource(file);
    const o = { padding: this.padding, sharpen: this.sharpen, colors: this.colors };
    const png = mode === 'wide' ? await renderLogo(src, 58, 44, o) : await renderIcon(src, 44, o);
    const at = this.artwork.findIndex((a) => a.kind === kind && a.id === id);
    const entry = { kind, id, png, url: pngUrl(png) };
    if (at >= 0) {
      URL.revokeObjectURL(this.artwork[at].url);
      this.artwork[at] = entry;
    } else {
      this.artwork.push(entry);
      this.artwork.sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));
    }
  }

  removeArtwork(kind: ArtKind, id: string): void {
    const at = this.artwork.findIndex((a) => a.kind === kind && a.id === id);
    if (at < 0) return;
    URL.revokeObjectURL(this.artwork[at].url);
    this.artwork.splice(at, 1);
  }

  // --------------------------------------------------------------- import

  async importTheme(file: Blob): Promise<void> {
    const { dir, theme, files } = await importZip(file);
    this.dir = dir.replace(/[^A-Za-z0-9._-]/g, '_').replace(/^[._-]+/, '').slice(0, 31) || 'imported';
    this.label = (theme.label ?? this.dir).slice(0, 23);
    // Roles a theme leaves out come from Classic, as in the firmware
    this.palette = { ...CLASSIC_PALETTE, ...theme.palette };
    this.layout = theme.layout ?? 'list';
    this.navigation = theme.navigation ?? 'default';
    this.keypad = theme.keypad ?? 'default';
    this.rows = theme.rows ?? 'default';
    this.lineArt = theme.lineArt ?? '#F5F5FA';
    this.footerOpacity = theme.footerOpacity ?? 100;
    this.gridStyle = theme.gridStyle ?? 'default';
    this.gridIconOffsetY = theme.gridIconOffsetY ?? 0;
    this.gridUppercase = theme.gridUppercase ?? false;
    this.gridArtOutline = theme.gridArtOutline ?? false;
    this.gridLabels = theme.gridLabels;
    this.gridWideIcons = theme.gridWideIcons;
    this.largeText = theme.largeText;
    this.paletteExtra = theme.paletteExtra;
    this.paletteRoles = theme.paletteRoles;
    this.extra = theme.extra;
    this.keyOrder = theme.keyOrder;

    const used = new Set<string>(['theme.json']);
    this.fonts = {};
    for (const [role, path] of Object.entries(theme.fontPaths)) {
      // a font the theme names but does not bring (it comes from a sibling via "assets") stays named
      const data = files.get(path) ?? null;
      this.fonts[role] = { path, data };
      if (data) used.add(path);
    }

    for (const kind of ['tile', 'overlay'] as const) this.clearTile(kind);
    for (const [kind, path] of [['tile', 'grid/tile.png'], ['overlay', 'grid/tile_active_overlay.png']] as const) {
      const png = files.get(path);
      if (png) {
        this.tiles[kind] = { png, url: pngUrl(png) };
        used.add(path);
      }
    }

    for (const a of this.artwork) URL.revokeObjectURL(a.url);
    this.artwork = [];
    for (const [path, png] of files) {
      const m = /^(activities|devices)\/([0-9A-Za-z_-]+)\.png$/.exec(path);
      if (!m) continue;
      used.add(path);
      this.artwork.push({ kind: m[1] as ArtKind, id: m[2], png, url: pngUrl(png) });
    }
    this.artwork.sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));

    this.#dropWallpaper();
    const wp = theme.wallpaper && theme.wallpaper !== 'none' ? files.get(theme.wallpaper) : undefined;
    if (wp && theme.wallpaper) {
      used.add(theme.wallpaper);
      this.wallpaper.source = await loadSource(new Blob([wp as BlobPart], { type: 'image/png' }));
      this.wallpaper.dim = 0;
      this.wallpaper.png = wp;
      this.wallpaper.url = pngUrl(wp);
    }
    // No image: write back what the import said (or nothing, when it said nothing)
    this.wallpaperFallback = wp ? 'none' : (theme.wallpaper ?? null);

    for (const i of this.icons) URL.revokeObjectURL(i.url);
    this.#iconSources.clear();
    const byKeyword = new Map<string, IconEntry>();
    for (const [path, data] of files) {
      const m = /^icons\/([^/]+?)(_small)?\.png$/.exec(path);
      if (!m) continue;
      used.add(path);
      const e = byKeyword.get(m[1]) ?? { keyword: m[1], large: null, small: null, url: '' };
      if (m[2]) e.small = data;
      else e.large = data;
      byKeyword.set(m[1], e);
    }
    this.icons = [...byKeyword.values()]
      .map((e) => ({ ...e, url: pngUrl((e.small ?? e.large)!) }))
      .sort((a, b) => a.keyword.localeCompare(b.keyword));

    const lic = files.get('LICENSES.md');
    this.licenses = lic ? new TextDecoder().decode(lic) : null;
    if (lic) used.add('LICENSES.md');

    // Whatever else the package holds (stock/ replacements, sources.json, ...) travels along
    this.extras = [...files].filter(([p]) => !used.has(p)).map(([path, data]) => ({ path, data }));
  }
}

export const studio = new Studio();
