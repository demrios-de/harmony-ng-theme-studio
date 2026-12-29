import { invoke } from '@tauri-apps/api/core';
import { fetch as tauriFetch } from '@tauri-apps/plugin-http';

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
const appFetch = isTauri ? tauriFetch : fetch;

export const DEFAULT_HUB_HOST = '192.168.1.100:8089';

export interface HubEntry {
  id: string;
  label: string;
}

export interface HubConfig {
  activities: HubEntry[];
  devices: HubEntry[];
}

const STORAGE_KEY = 'harmony_theme_studio_hub_v1';
const TOKEN_STORAGE_KEY = 'harmony_theme_studio_hub_token_v1';
const HOST_STORAGE_KEY = 'harmony_theme_studio_hub_host_v1';
const SKIP_IDS = new Set(['-1', 'poweroff', 'off']);
const SKIP_LABELS = new Set(['poweroff', 'power off', 'system']);

function toEntry(raw: unknown, isActivity: boolean): HubEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const idRaw = r.id ?? r.activityId ?? r.deviceId ?? r.slug ?? r.key;
  if (idRaw === undefined || idRaw === null) return null;
  const id = String(idRaw).trim();
  if (!id) return null;

  const labelRaw = r.label ?? r.name ?? r.title ?? r.activityName ?? r.deviceName ?? id;
  const label = String(labelRaw ?? id).trim() || id;

  if (isActivity && (SKIP_IDS.has(id.toLowerCase()) || SKIP_LABELS.has(label.toLowerCase()))) {
    return null;
  }
  return { id, label };
}

function looksLikeDeviceArray(arr: unknown[]): boolean {
  const first = arr.find((x) => x && typeof x === 'object') as Record<string, unknown> | undefined;
  if (!first) return false;
  return (
    'deviceType' in first ||
    'manufacturer' in first ||
    'model' in first ||
    'deviceId' in first ||
    'transport' in first
  );
}

function pickArray(obj: unknown, keys: string[]): unknown[] {
  if (Array.isArray(obj)) return obj;
  if (!obj || typeof obj !== 'object') return [];
  const rec = obj as Record<string, unknown>;
  for (const k of keys) {
    if (Array.isArray(rec[k])) return rec[k] as unknown[];
  }
  for (const wrapper of ['config', 'data', 'result']) {
    if (rec[wrapper] && typeof rec[wrapper] === 'object') {
      const found = pickArray(rec[wrapper], keys);
      if (found.length) return found;
    }
  }
  return [];
}

function dedupeSort(items: HubEntry[]): HubEntry[] {
  const map = new Map<string, HubEntry>();
  for (const item of items) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
}

export function saveHubToken(token: string): void {
  if (typeof localStorage === 'undefined') return;
  const trimmed = token.trim();
  if (trimmed) localStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
  else localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function loadHubToken(): string {
  if (typeof localStorage === 'undefined') return '';
  return localStorage.getItem(TOKEN_STORAGE_KEY) ?? '';
}

export function saveHubHost(host: string): void {
  if (typeof localStorage === 'undefined') return;
  const trimmed = host.trim();
  if (trimmed) localStorage.setItem(HOST_STORAGE_KEY, trimmed);
  else localStorage.removeItem(HOST_STORAGE_KEY);
}

export function loadHubHost(): string {
  if (typeof localStorage === 'undefined') return DEFAULT_HUB_HOST;
  const saved = (localStorage.getItem(HOST_STORAGE_KEY) ?? '').trim();
  return saved || DEFAULT_HUB_HOST;
}

export function parseHubConfig(input: unknown, existing?: HubConfig): HubConfig {
  const data = typeof input === 'string' ? JSON.parse(input) : input;

  let rawActs: unknown[] = [];
  let rawDevs: unknown[] = [];

  if (Array.isArray(data)) {
    if (looksLikeDeviceArray(data)) rawDevs = data;
    else rawActs = data;
  } else {
    rawActs = pickArray(data, ['activities', 'activity']);
    rawDevs = pickArray(data, ['devices', 'device']);
  }

  const parsedActs = dedupeSort(
    rawActs.map((x) => toEntry(x, true)).filter((x): x is HubEntry => x !== null),
  );
  const parsedDevs = dedupeSort(
    rawDevs.map((x) => toEntry(x, false)).filter((x): x is HubEntry => x !== null),
  );

  return {
    activities: parsedActs.length ? parsedActs : (existing?.activities ?? []),
    devices: parsedDevs.length ? parsedDevs : (existing?.devices ?? []),
  };
}

export function saveHubConfig(cfg: HubConfig): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

export function loadHubConfig(): HubConfig {
  if (typeof localStorage === 'undefined') return { activities: [], devices: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { activities: [], devices: [] };
    return parseHubConfig(raw);
  } catch {
    return { activities: [], devices: [] };
  }
}

export function clearHubConfigStorage(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function normalizeHubUrl(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '');
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  const url = new URL(withScheme);
  if (!url.port) url.port = '8089';
  return url.toString().replace(/\/+$/, '');
}

async function getEndpointJson(
  url: string,
  cleanToken: string,
): Promise<{ ok: boolean; status: number; bodyText: string }> {
  if (isTauri) {
    try {
      return await invoke<{ ok: boolean; status: number; bodyText: string }>('fetch_hub_api', {
        url,
        token: cleanToken || null,
      });
    } catch {
      // Fallback auf tauriFetch, falls das Rust-Command nicht genutzt wird
    }
  }

  const headers: Record<string, string> = {};
  if (cleanToken) headers['Authorization'] = `Bearer ${cleanToken}`;
  const res = await appFetch(url, Object.keys(headers).length ? { headers } : {});
  return {
    ok: res.ok,
    status: res.status,
    bodyText: await res.text(),
  };
}

export async function fetchHubConfig(
  hostInput: string,
  token?: string,
): Promise<HubConfig> {
  const base = normalizeHubUrl(hostInput);
  if (
    !isTauri &&
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    base.startsWith('http://')
  ) {
    throw new Error('MIXED_CONTENT');
  }

  const rawToken = (token ?? '').trim();
  const cleanToken = rawToken ? rawToken.replace(/^Bearer\s+/i, '').trim() : '';

  const [actRes, devRes] = await Promise.all([
    getEndpointJson(`${base}/api/activities`, cleanToken).catch((err) => ({
      ok: false,
      status: 0,
      bodyText: err instanceof Error ? err.message : String(err),
    })),
    getEndpointJson(`${base}/api/devices`, cleanToken).catch((err) => ({
      ok: false,
      status: 0,
      bodyText: err instanceof Error ? err.message : String(err),
    })),
  ]);

  if (!actRes.ok && !devRes.ok) {
    const failed = !actRes.ok ? actRes : devRes;
    if (failed.status > 0) {
      throw new Error(`HTTP_${failed.status}: ${failed.bodyText.trim().slice(0, 140)}`);
    }
    throw new Error(failed.bodyText || 'FETCH_FAILED');
  }

  const activities = actRes.ok
    ? pickArray(JSON.parse(actRes.bodyText), ['activities', 'items'])
    : [];
  const devices = devRes.ok
    ? pickArray(JSON.parse(devRes.bodyText), ['devices', 'items'])
    : [];

  return parseHubConfig({ activities, devices });
}