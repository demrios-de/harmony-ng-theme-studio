// The theme.json format as payload/source/remote/remote_theme.c (theme_load) reads it.
import { rgb565ToHex } from './color';

export const PALETTE_KEYS = [
  'bg', 'card', 'card_sel', 'card_border', 'divider', 'outline',
  'text', 'text_muted', 'on_accent', 'accent',
  'success', 'danger', 'danger_dim', 'warning', 'warning_bg', 'info',
  'header', 'status_bg',
  'icon_well', 'icon_well_sel', 'icon_well_border', 'icon_outline',
] as const;

export type PaletteKey = (typeof PALETTE_KEYS)[number];
export type Palette = Record<PaletteKey, string>;

export interface PaletteRole {
  key: PaletteKey;
  label: string;
  hint: string;
}

// Hints follow the comments in remote_theme.h
export const PALETTE_GROUPS: { title: string; roles: PaletteRole[] }[] = [
  {
    title: 'Hintergrund und Karten',
    roles: [
      { key: 'bg', label: 'Hintergrund', hint: 'Bildschirmhintergrund, wenn kein Wallpaper gesetzt ist' },
      { key: 'card', label: 'Karte', hint: 'Listenkarte' },
      { key: 'card_sel', label: 'Karte (ausgewählt)', hint: 'Ausgewählte Karte' },
      { key: 'card_border', label: 'Kartenrand', hint: 'Rand von Karten und Panels' },
      { key: 'divider', label: 'Trennlinie', hint: '' },
      { key: 'outline', label: 'Umriss', hint: 'Umriss ruhender Karten, Rahmen der Fortschrittsleiste' },
      { key: 'header', label: 'Kopf-/Fußleiste', hint: 'Header und Footer in Overlays' },
      { key: 'status_bg', label: 'Statusleiste', hint: 'Statusleiste, wenn das Stock-Toolbar-Bild fehlt' },
    ],
  },
  {
    title: 'Text und Akzent',
    roles: [
      { key: 'text', label: 'Text', hint: '' },
      { key: 'text_muted', label: 'Text (gedämpft)', hint: '' },
      { key: 'accent', label: 'Akzent', hint: 'Auswahl und Hervorhebungen' },
      { key: 'on_accent', label: 'Zeichen auf Akzent', hint: 'Glyphen auf einem Akzent-Badge' },
    ],
  },
  {
    title: 'Status',
    roles: [
      { key: 'success', label: 'Erfolg', hint: '' },
      { key: 'warning', label: 'Warnung', hint: '' },
      { key: 'warning_bg', label: 'Warnung (Hintergrund)', hint: 'Karte, die auf eine Bestätigung wartet' },
      { key: 'danger', label: 'Gefahr', hint: '' },
      { key: 'danger_dim', label: 'Gefahr (gedämpft)', hint: 'Ruhender Umriss eines zerstörerischen Eintrags' },
      { key: 'info', label: 'Info', hint: '' },
    ],
  },
  {
    title: 'Icon-Felder',
    roles: [
      { key: 'icon_well', label: 'Icon-Feld', hint: 'Quadrat hinter einem Listen-Icon' },
      { key: 'icon_well_sel', label: 'Icon-Feld (ausgewählt)', hint: '' },
      { key: 'icon_well_border', label: 'Icon-Feld Rand', hint: '' },
      { key: 'icon_outline', label: 'Icon-Platzhalter', hint: 'Platzhalter, wenn ein Icon fehlt' },
    ],
  },
];

// Built-in Classic palette, RGB565 values from remote_theme.c (CLASSIC_PALETTE_INIT)
const CLASSIC_565: Record<PaletteKey, number> = {
  bg: 0x0000, card: 0x10a2, card_sel: 0x1945, card_border: 0x2965, divider: 0x2965,
  outline: 0x2945, text: 0xffff, text_muted: 0xd6da, on_accent: 0x0000, accent: 0x067a,
  success: 0x27e8, danger: 0xfa08, danger_dim: 0x8000, warning: 0xffe0, warning_bg: 0x2100,
  info: 0x2d7f, header: 0x0861, status_bg: 0x0841, icon_well: 0x18c3, icon_well_sel: 0x2125,
  icon_well_border: 0x31a6, icon_outline: 0x32a9,
};

export const CLASSIC_PALETTE = Object.fromEntries(
  PALETTE_KEYS.map((k) => [k, rgb565ToHex(CLASSIC_565[k])]),
) as Palette;

// The palette of the shipped "dark" theme (remote/themes/dark/theme.json)
export const DARK_PALETTE: Palette = {
  bg: '#0E1116', card: '#171B22', card_sel: '#1F2A36', card_border: '#2A303A', divider: '#2A303A',
  outline: '#262C35', text: '#F2F4F8', text_muted: '#B4BCC8', on_accent: '#0E1116', accent: '#5AA9FF',
  success: '#3DDC84', danger: '#FF5A5A', danger_dim: '#5A2328', warning: '#FFC857', warning_bg: '#3A2F12',
  info: '#5AA9FF', header: '#12161C', status_bg: '#12161C', icon_well: '#11151B', icon_well_sel: '#1B2633',
  icon_well_border: '#262C35', icon_outline: '#3A424E',
};

export type Layout = 'list' | 'grid' | 'carousel';
export type Navigation = 'default' | 'footer';
export type Keypad = 'default' | 'telephone';
export type Rows = 'default' | 'flat';
export type GridStyle = 'default' | 'textured';

/** Views a theme can switch to its large fonts (`large_text`), names as remote_theme.c reads them */
export const LARGE_TEXT_VIEWS = [
  { id: 'activities', label: 'Start (Aktionen)' },
  { id: 'activity', label: 'Laufende Aktion' },
  { id: 'devices', label: 'Geräteliste' },
  { id: 'device', label: 'Geräteseite' },
  { id: 'settings', label: 'Einstellungen' },
] as const;

// Buffer sizes in remote_theme.h: grid_wide_icons[16][32], grid_labels[16] { id[32], label[48] }
export const LIMITS = { gridEntries: 16, idChars: 31, labelBytes: 47, offsetMax: 12 } as const;

export const TILE_SIZE = { w: 112, h: 86 } as const;

export interface GridLabel {
  id: string;
  label: string;
}

export interface ThemeFields {
  label: string;
  palette: Palette;
  /** palette roles this version does not know, passed through */
  paletteExtra: Record<string, string>;
  /** roles an imported theme.json named; those at the Classic default are written only for these. null = all (new theme) */
  paletteRoles: string[] | null;
  layout: Layout;
  navigation: Navigation;
  keypad: Keypad;
  rows: Rows;
  lineArt: string;
  footerOpacity: number;
  gridStyle: GridStyle;
  gridIconOffsetY: number;
  gridUppercase: boolean;
  gridArtOutline: boolean;
  gridLabels: GridLabel[];
  gridWideIcons: string[];
  largeText: string[];
  /** font role -> path inside the theme, for every role the theme names */
  fontPaths: Record<string, string>;
  hasWallpaper: boolean;
  /** what "wallpaper" says when the theme has no wallpaper image: "none", or what an import said; null = leave the key out */
  wallpaperFallback: string | null;
  /** every other top-level key of an imported theme.json, kept as it was */
  extra: Record<string, unknown>;
  /** key order of the imported theme.json, so an unchanged theme comes back as it was */
  keyOrder: string[];
}

const DEFAULT_LINE_ART = '#F5F5FA';

/**
 * theme.json text. Keys the editor models are written from the editor's state; everything else of an
 * imported file (`extra`) is written back unchanged. A modelled option at its default is left out, so
 * what the imported file said about it (an explicit default, or a value this version cannot model)
 * stays.
 */
export function buildThemeJson(t: ThemeFields): string {
  // A role at its Classic default is left out when the import did not name it: a variant theme that only
  // lists the roles it changes must not suddenly override its parent's other roles
  const palette: Record<string, string> = {};
  for (const k of PALETTE_KEYS) {
    const named = t.paletteRoles === null || t.paletteRoles.includes(k);
    if (named || t.palette[k].toUpperCase() !== CLASSIC_PALETTE[k].toUpperCase()) palette[k] = t.palette[k];
  }
  const v: Record<string, unknown> = { name: t.label, palette: { ...palette, ...t.paletteExtra } };
  if (Object.keys(t.fontPaths).length) v.fonts = { ...t.fontPaths };
  if (t.layout !== 'list') v.layout = t.layout;
  if (t.rows === 'flat') v.rows = 'flat';
  if (t.keypad === 'telephone') v.keypad = 'telephone';
  if (t.navigation === 'footer') v.navigation = 'footer';
  // #F5F5FA is what the firmware uses when the key is missing
  if (t.lineArt.toUpperCase() !== DEFAULT_LINE_ART) v.line_art = t.lineArt;
  if (t.footerOpacity !== 100) v.footer_opacity = t.footerOpacity;
  if (t.gridStyle === 'textured') v.grid_style = 'textured';
  if (t.gridIconOffsetY > 0) v.grid_icon_offset_y = t.gridIconOffsetY;
  if (t.gridUppercase) v.grid_uppercase = true;
  if (t.gridArtOutline) v.grid_art_outline = true;
  const labels = t.gridLabels.filter((l) => l.id && l.label);
  if (labels.length) v.grid_labels = Object.fromEntries(labels.map((l) => [l.id, l.label]));
  const wide = t.gridWideIcons.filter(Boolean);
  if (wide.length) v.grid_wide_icons = wide;
  if (t.largeText.length) v.large_text = [...t.largeText];
  if (t.hasWallpaper) v.wallpaper = 'wallpaper.png';
  else if (t.wallpaperFallback !== null) v.wallpaper = t.wallpaperFallback;

  for (const [k, val] of Object.entries(t.extra)) if (!(k in v)) v[k] = val;

  const out: Record<string, unknown> = {};
  for (const k of [...t.keyOrder, ...Object.keys(v)]) if (k in v && !(k in out)) out[k] = v[k];
  return JSON.stringify(out, null, 2) + '\n';
}

export interface ParsedTheme {
  label?: string;
  palette: Partial<Palette>;
  paletteRoles: string[];
  paletteExtra: Record<string, string>;
  layout?: Layout;
  navigation?: Navigation;
  keypad?: Keypad;
  rows?: Rows;
  lineArt?: string;
  footerOpacity?: number;
  gridStyle?: GridStyle;
  gridIconOffsetY?: number;
  gridUppercase?: boolean;
  gridArtOutline?: boolean;
  gridLabels: GridLabel[];
  gridWideIcons: string[];
  largeText: string[];
  fontPaths: Record<string, string>;
  wallpaper?: string;
  extra: Record<string, unknown>;
  keyOrder: string[];
}

const HEX = /^#[0-9a-f]{6}$/i;
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseThemeJson(text: string): ParsedTheme {
  const j: unknown = JSON.parse(text);
  if (!isObject(j)) throw new Error('theme.json ist kein JSON-Objekt.');
  const extra: Record<string, unknown> = { ...j };
  const take = (k: string) => {
    delete extra[k];
  };
  const t: ParsedTheme = {
    palette: {},
    paletteRoles: [],
    paletteExtra: {},
    gridLabels: [],
    gridWideIcons: [],
    largeText: [],
    fontPaths: {},
    extra,
    keyOrder: Object.keys(j),
  };

  if (typeof j.name === 'string') {
    t.label = j.name;
    take('name');
  }

  if (isObject(j.palette)) {
    const known = new Set<string>(PALETTE_KEYS);
    for (const [k, v] of Object.entries(j.palette)) {
      if (typeof v !== 'string') continue;
      if (!known.has(k)) t.paletteExtra[k] = v;
      else if (HEX.test(v)) {
        t.palette[k as PaletteKey] = v.toUpperCase();
        t.paletteRoles.push(k);
      }
    }
    take('palette');
  }

  if (isObject(j.fonts)) {
    for (const [k, v] of Object.entries(j.fonts)) if (typeof v === 'string') t.fontPaths[k] = v;
    take('fonts');
  }

  // "list" is the default and stays in `extra`, so a theme that says it explicitly keeps saying it
  if (j.layout === 'grid' || j.layout === 'carousel') {
    t.layout = j.layout;
    take('layout');
  }
  if (j.rows === 'flat') { t.rows = 'flat'; take('rows'); }
  if (j.keypad === 'telephone') { t.keypad = 'telephone'; take('keypad'); }
  if (j.navigation === 'footer') { t.navigation = 'footer'; take('navigation'); }

  if (typeof j.line_art === 'string' && HEX.test(j.line_art) && j.line_art.toUpperCase() !== DEFAULT_LINE_ART) {
    t.lineArt = j.line_art.toUpperCase();
    take('line_art');
  }
  if (typeof j.footer_opacity === 'number' && Number.isInteger(j.footer_opacity) && j.footer_opacity >= 0 && j.footer_opacity < 100) {
    t.footerOpacity = j.footer_opacity;
    take('footer_opacity');
  }
  if (j.grid_style === 'textured') { t.gridStyle = 'textured'; take('grid_style'); }
  if (typeof j.grid_icon_offset_y === 'number' && Number.isInteger(j.grid_icon_offset_y) &&
      j.grid_icon_offset_y >= 1 && j.grid_icon_offset_y <= LIMITS.offsetMax) {
    t.gridIconOffsetY = j.grid_icon_offset_y;
    take('grid_icon_offset_y');
  }
  if (j.grid_uppercase === true) { t.gridUppercase = true; take('grid_uppercase'); }
  if (j.grid_art_outline === true) { t.gridArtOutline = true; take('grid_art_outline'); }

  if (isObject(j.grid_labels)) {
    // the firmware skips entries with an empty id or text, so these hold nothing
    for (const [id, label] of Object.entries(j.grid_labels)) {
      if (id && typeof label === 'string' && label) t.gridLabels.push({ id, label });
    }
    if (t.gridLabels.length) take('grid_labels');
  }
  if (Array.isArray(j.grid_wide_icons)) {
    t.gridWideIcons = j.grid_wide_icons.filter((x): x is string => typeof x === 'string' && x !== '');
    if (t.gridWideIcons.length) take('grid_wide_icons');
  }
  if (Array.isArray(j.large_text)) {
    t.largeText = j.large_text.filter((x): x is string => typeof x === 'string');
    if (t.largeText.length) take('large_text');
  }

  if (typeof j.wallpaper === 'string') {
    t.wallpaper = j.wallpaper;
    take('wallpaper');
  }
  return t;
}

export interface CheckInput {
  dir: string;
  label: string;
  keywords: string[];
  layout: Layout;
  gridStyle: GridStyle;
  hasTile: boolean;
  gridLabels: GridLabel[];
  gridWideIcons: string[];
  /** ids of the per-item artwork */
  artworkIds: string[];
}

const utf8 = (s: string) => new TextEncoder().encode(s).length;
const ID_CHARS = /^[0-9A-Za-z_-]+$/;

/**
 * problems stop the export; warnings only say the theme will not look as expected.
 * Limits from remote_theme.c / remote_theme.h (name[32], label[24], grid_labels[16], grid_wide_icons[16]).
 */
export function validate(i: CheckInput): { problems: string[]; warnings: string[] } {
  const problems: string[] = [];
  const warnings: string[] = [];
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,30}$/.test(i.dir)) {
    problems.push('Ordnername: 1 bis 31 Zeichen aus Buchstaben, Ziffern, ".", "_" und "-", nicht mit "." beginnend.');
  }
  if (i.dir === 'classic') problems.push('Der Ordnername "classic" ist für das eingebaute Theme reserviert.');
  if (i.label.length < 1 || i.label.length > 23) problems.push('Anzeigename: 1 bis 23 Zeichen (Puffer der Firmware).');
  for (const k of i.keywords) {
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(k)) problems.push(`Icon-Stichwort "${k}": nur a–z, 0–9, "_" und "-".`);
  }

  const rows = i.gridLabels.filter((l) => l.id || l.label);
  if (rows.length > LIMITS.gridEntries) problems.push(`Kachel-Beschriftungen: höchstens ${LIMITS.gridEntries} Einträge.`);
  for (const l of rows) {
    if (!l.id) problems.push(`Kachel-Beschriftung "${l.label}": Aktions-ID fehlt.`);
    else if (l.id.length > LIMITS.idChars) problems.push(`Kachel-Beschriftung ${l.id}: ID länger als ${LIMITS.idChars} Zeichen.`);
    if (!l.label) problems.push(`Kachel-Beschriftung ${l.id}: Text fehlt. Ein leerer Text blendet nichts aus, die Firmware überspringt den Eintrag und zeigt den Aktionsnamen.`);
    else if (utf8(l.label) > LIMITS.labelBytes) problems.push(`Kachel-Beschriftung ${l.id}: höchstens ${LIMITS.labelBytes} Bytes (Umlaute zählen doppelt).`);
  }
  if (i.gridWideIcons.length > LIMITS.gridEntries) problems.push(`Breite Logos: höchstens ${LIMITS.gridEntries} IDs.`);
  for (const id of i.gridWideIcons) {
    if (id.length > LIMITS.idChars) problems.push(`Breites Logo ${id}: ID länger als ${LIMITS.idChars} Zeichen.`);
  }
  for (const id of i.artworkIds) {
    if (!ID_CHARS.test(id)) problems.push(`Artwork-ID "${id}": nur Buchstaben, Ziffern, "_" und "-" (sonst findet die Firmware die Datei nicht).`);
  }

  const gridFields = rows.length > 0 || i.gridWideIcons.length > 0;
  if (i.gridStyle === 'textured' && !i.hasTile) {
    warnings.push('Textur-Kacheln ohne grid/tile.png: die Fernbedienung zeichnet dann das normale Raster.');
  }
  if (i.gridStyle !== 'textured' && gridFields) {
    warnings.push('Die Kachel-Felder wirken nur mit dem Kachelstil „Textur“.');
  }
  if (i.gridStyle === 'textured' && i.layout === 'list') {
    warnings.push('Das Layout ist „Liste“: die Kacheln erscheinen nur, wenn der Nutzer auf der Fernbedienung Kacheln wählt.');
  }
  return { problems, warnings };
}
