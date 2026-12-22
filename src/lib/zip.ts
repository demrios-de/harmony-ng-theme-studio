// Export (USB-ZIP with install scripts AND v4.1+ wireless Hub .tar.gz plugin package) and import.
import JSZip from 'jszip';
import { parseThemeJson, type ParsedTheme } from './theme';

export interface ThemeFile {
  path: string;
  data: Uint8Array;
}

const REMOTE_CMD = '/data/busybox mkdir -p /data/themes && cd /data/themes && /data/busybox tar -xf -';

export function installScriptSh(dir: string): string {
  return `#!/bin/sh
# Installiert das Theme "${dir}" auf der Fernbedienung (nach /data/themes/${dir}).
# Aufruf: ./install_theme.sh <ADRESSE-DER-FERNBEDIENUNG>
set -eu
HOST="\${1:?Aufruf: $0 <Adresse der Fernbedienung>}"
cd "$(dirname "$0")"
tar -cf - "${dir}" | ssh "root@$HOST" '${REMOTE_CMD}'
echo "Theme ${dir} installiert. In den Einstellungen der Fernbedienung auswählen."
`;
}

export function installScriptPs1(dir: string): string {
  return `# Installiert das Theme "${dir}" auf der Fernbedienung (nach /data/themes/${dir}).
# Hinweis: Falls Windows Smart App Control das Skript blockiert:
#   Get-Content .\\install_theme.ps1 -Raw | Invoke-Expression
param([string]$HostAddress = "192.168.2.1")
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$tar = Join-Path $env:TEMP 'harmony_theme_${dir}.tar'
tar.exe -cf $tar -C '${dir}' .
scp.exe -O $tar "root@\${HostAddress}:/tmp/harmony_theme_${dir}.tar"
Remove-Item $tar
ssh.exe "root@$HostAddress" "mkdir -p /data/themes/${dir} && tar -xf /tmp/harmony_theme_${dir}.tar -C /data/themes/${dir} && rm -f /tmp/harmony_theme_${dir}.tar && sync"
Write-Host "Theme ${dir} installiert. In den Einstellungen der Fernbedienung auswählen."
`;
}

export async function buildZip(dir: string, files: ThemeFile[]): Promise<Blob> {
  const zip = new JSZip();
  for (const f of files) zip.file(`${dir}/${f.path}`, f.data);
  zip.file('install_theme.sh', installScriptSh(dir), { unixPermissions: 0o755 });
  zip.file('install_theme.ps1', installScriptPs1(dir));
  return zip.generateAsync({
    type: 'blob',
    platform: 'UNIX',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });
}

// ----------------------------------------------------------------- v4.1+ Hub .tar.gz package

export const RESERVED_PLUGIN_IDS = new Set([
  'classic',
  'colourful',
  'dark',
  'light',
  'original',
  'icons',
  'custom',
  'aurora',
  'dusk',
  'tide',
  'original-aurora',
  'original-dusk',
  'original-tide',
]);

export const HUB_PKG_LIMITS = {
  maxCompressedBytes: 1024 * 1024, // 1 MB
  maxUnpackedBytes: 3 * 1024 * 1024, // 3 MB
  maxFiles: 160,
  maxJsonBytes: 64 * 1024,
} as const;

export function sanitizePluginId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 16)
    .replace(/-+$/g, '');
}

export function validatePluginPackage(
  id: string,
  name: string,
  version: string,
  files: ThemeFile[],
): string[] {
  const errors: string[] = [];
  if (!/^[a-z0-9](?:[a-z0-9-]{0,14}[a-z0-9])?$/.test(id)) {
    errors.push('Paket-ID muss 1–16 Zeichen lang sein (nur a–z, 0–9 und „-“, nicht am Anfang/Ende).');
  }
  if (RESERVED_PLUGIN_IDS.has(id)) {
    errors.push(`Die Paket-ID „${id}“ ist von der Firmware reserviert.`);
  }
  const nameBytes = new TextEncoder().encode(name.trim()).length;
  if (nameBytes < 1 || nameBytes > 40) {
    errors.push('Theme-Name muss 1–40 Bytes (UTF-8) lang sein.');
  }
  if (!/^(?:0|[1-9]\d{0,2})\.(?:0|[1-9]\d{0,2})\.(?:0|[1-9]\d{0,2})$/.test(version.trim())) {
    errors.push('Version muss das Format x.y.z haben (z. B. 1.0.0, Zahlen 0–255).');
  } else {
    const parts = version.trim().split('.').map(Number);
    if (parts.some((n) => n > 255)) errors.push('Versionsnummern dürfen maximal 255 sein.');
  }
  if (files.length > HUB_PKG_LIMITS.maxFiles) {
    errors.push(`Zu viele Dateien (${files.length} von max. ${HUB_PKG_LIMITS.maxFiles}).`);
  }
  const unpacked = files.reduce((sum, f) => sum + f.data.length, 0);
  if (unpacked > HUB_PKG_LIMITS.maxUnpackedBytes) {
    errors.push(`Entpackte Gesamtgröße überschreitet 3 MB (${(unpacked / 1024 / 1024).toFixed(2)} MB).`);
  }
  for (const f of files) {
    if (f.path.split('/').length > 4) {
      errors.push(`Pfad zu tief (max. 4 Ebenen): ${f.path}`);
    }
    if (f.path.endsWith('.json') && f.data.length > HUB_PKG_LIMITS.maxJsonBytes) {
      errors.push(`JSON-Datei größer als 64 KB: ${f.path}`);
    }
  }
  return errors;
}

function buildTar(entries: ThemeFile[]): Uint8Array {
  const enc = new TextEncoder();
  const blocks: Uint8Array[] = [];
  const dirSet = new Set<string>();

  for (const e of entries) {
    const parts = e.path.split('/');
    for (let i = 1; i < parts.length; i++) {
      dirSet.add(parts.slice(0, i).join('/') + '/');
    }
  }

  const writeHeader = (name: string, size: number, isDir: boolean) => {
    const hdr = new Uint8Array(512);
    const nameBytes = enc.encode(name);
    if (nameBytes.length > 99) throw new Error(`Dateipfad zu lang für TAR: ${name}`);
    hdr.set(nameBytes, 0);
    hdr.set(enc.encode(isDir ? '0000755\0' : '0000644\0'), 100);
    hdr.set(enc.encode('0000000\0'), 108);
    hdr.set(enc.encode('0000000\0'), 116);
    hdr.set(enc.encode(size.toString(8).padStart(11, '0') + '\0'), 124);
    const mtime = Math.floor(Date.now() / 1000);
    hdr.set(enc.encode(mtime.toString(8).padStart(11, '0') + '\0'), 136);
    hdr.set(enc.encode('        '), 148);
    hdr[156] = isDir ? 53 : 48;
    hdr.set(enc.encode('ustar\0'), 257);
    hdr.set(enc.encode('00'), 263);

    let sum = 0;
    for (let i = 0; i < 512; i++) sum += hdr[i];
    hdr.set(enc.encode(sum.toString(8).padStart(6, '0') + '\0 '), 148);
    blocks.push(hdr);
  };

  const writeFile = (e: ThemeFile) => {
    writeHeader(e.path, e.data.length, false);
    blocks.push(e.data);
    const rem = e.data.length % 512;
    if (rem !== 0) blocks.push(new Uint8Array(512 - rem));
  };

  // manifest.json must be the very first entry in the archive
  const manifestEntry = entries.find((e) => e.path === 'manifest.json');
  const otherEntries = entries.filter((e) => e.path !== 'manifest.json');

  if (manifestEntry) writeFile(manifestEntry);

  for (const d of [...dirSet].sort()) {
    writeHeader(d, 0, true);
  }
  for (const e of otherEntries) {
    writeFile(e);
  }
  blocks.push(new Uint8Array(1024));

  const total = blocks.reduce((n, b) => n + b.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const b of blocks) {
    out.set(b, off);
    off += b.length;
  }
  return out;
}

export async function buildHubTarGz(opts: {
  id: string;
  name: string;
  version: string;
  files: ThemeFile[];
  previewPng?: Uint8Array | null;
}): Promise<{ blob: Blob; size: number }> {
  const manifest = {
    target: 'remote',
    type: 'theme',
    api: 1,
    id: opts.id,
    name: opts.name.trim(),
    version: opts.version.trim(),
    theme_api: 1,
    min_harmony_version: '4.1.0',
  };

  const pkgFiles: ThemeFile[] = [
    { path: 'manifest.json', data: new TextEncoder().encode(JSON.stringify(manifest, null, 2) + '\n') },
    ...opts.files.filter((f) => f.path !== 'manifest.json' && f.path !== 'preview.png'),
  ];
  if (opts.previewPng) {
    pkgFiles.push({ path: 'preview.png', data: opts.previewPng });
  }

  const errors = validatePluginPackage(opts.id, opts.name, opts.version, pkgFiles);
  if (errors.length) throw new Error(errors.join(' '));

  if (typeof CompressionStream === 'undefined') {
    throw new Error('Dieser Browser unterstützt CompressionStream("gzip") nicht.');
  }

  const tarBytes = buildTar(pkgFiles);
  const cs = new CompressionStream('gzip');
  const gzPromise = new Response(cs.readable).arrayBuffer();
  const writer = cs.writable.getWriter();
  void writer.write(tarBytes as unknown as BufferSource);
  void writer.close();
  const gzBuf = await gzPromise;

  if (gzBuf.byteLength > HUB_PKG_LIMITS.maxCompressedBytes) {
    throw new Error(
      `Das fertige .tar.gz ist ${(gzBuf.byteLength / 1024).toFixed(0)} KB groß – maximal erlaubt sind 1.024 KB (1 MB) für die Funkübertragung.`,
    );
  }

  return {
    blob: new Blob([gzBuf], { type: 'application/gzip' }),
    size: gzBuf.byteLength,
  };
}

// ----------------------------------------------------------------- ZIP import

export interface ImportedTheme {
  dir: string;
  theme: ParsedTheme;
  files: Map<string, Uint8Array>;
}

/** Reads a theme ZIP: the folder holding theme.json may be the root or one level down */
export async function importZip(file: Blob): Promise<ImportedTheme> {
  const zip = await JSZip.loadAsync(file);
  const jsonPaths = Object.keys(zip.files).filter((p) => /(^|\/)theme\.json$/.test(p) && !zip.files[p].dir);
  jsonPaths.sort((a, b) => a.split('/').length - b.split('/').length);
  const jsonPath = jsonPaths[0];
  if (!jsonPath) throw new Error('Keine theme.json im Archiv gefunden.');
  const prefix = jsonPath.slice(0, jsonPath.length - 'theme.json'.length);
  const files = new Map<string, Uint8Array>();
  for (const [path, entry] of Object.entries(zip.files)) {
    if (entry.dir || !path.startsWith(prefix)) continue;
    files.set(path.slice(prefix.length), await entry.async('uint8array'));
  }
  const text = new TextDecoder().decode(files.get('theme.json'));
  const dir = prefix.replace(/\/$/, '').split('/').pop() || 'imported';
  return { dir, theme: parseThemeJson(text), files };
}
