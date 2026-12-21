// Export (ZIP with the theme folder and install scripts) and import of an existing theme ZIP.
// Kept apart from the editor so it can later be adapted to the v4.1 remote plugin format.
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
  // The tar goes through a file and Start-Process redirection: PowerShell 5.1 pipes would
  // re-encode binary data
  return `# Installiert das Theme "${dir}" auf der Fernbedienung (nach /data/themes/${dir}).
# Aufruf: .\\install_theme.ps1 -HostAddress <ADRESSE-DER-FERNBEDIENUNG>
param([Parameter(Mandatory = $true)][string]$HostAddress)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$tar = Join-Path $env:TEMP 'harmony_theme_${dir}.tar'
tar -cf $tar '${dir}'
$remote = '"${REMOTE_CMD}"'
$p = Start-Process -FilePath ssh -ArgumentList @("root@$HostAddress", $remote) -RedirectStandardInput $tar -NoNewWindow -Wait -PassThru
Remove-Item $tar
if ($p.ExitCode -ne 0) { throw "ssh endete mit Code $($p.ExitCode)" }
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
