export interface HubEntry {
  id: string;
  label: string;
}

export interface HubConfig {
  activities: HubEntry[];
  devices: HubEntry[];
}

const STORAGE_KEY = 'harmony_theme_studio_hub_v1';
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

export function parseHubConfig(input: unknown): HubConfig {
  const data = typeof input === 'string' ? JSON.parse(input) : input;
  const activities = dedupeSort(
    pickArray(data, ['activities', 'activity'])
      .map((x) => toEntry(x, true))
      .filter((x): x is HubEntry => x !== null),
  );
  const devices = dedupeSort(
    pickArray(data, ['devices', 'device'])
      .map((x) => toEntry(x, false))
      .filter((x): x is HubEntry => x !== null),
  );
  return { activities, devices };
}

export function saveHubConfig(cfg: HubConfig): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  }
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
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function normalizeHubUrl(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '');
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  const url = new URL(withScheme);
  if (!url.port) url.port = '8089';
  return url.toString().replace(/\/+$/, '');
}

export async function fetchHubConfig(hostInput: string): Promise<HubConfig> {
  const base = normalizeHubUrl(hostInput);
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    base.startsWith('http://')
  ) {
    throw new Error('MIXED_CONTENT');
  }

  try {
    const res = await fetch(`${base}/api/config`, { signal: AbortSignal.timeout(4000) });
    if (res.ok) return parseHubConfig(await res.json());
  } catch {
    // Fallback auf Einzelendpunkte
  }

  const [actRes, devRes] = await Promise.all([
    fetch(`${base}/api/activities`, { signal: AbortSignal.timeout(4000) }),
    fetch(`${base}/api/devices`, { signal: AbortSignal.timeout(4000) }),
  ]);
  if (!actRes.ok && !devRes.ok) throw new Error('FETCH_FAILED');

  return parseHubConfig({
    activities: actRes.ok ? pickArray(await actRes.json(), ['activities', 'items']) : [],
    devices: devRes.ok ? pickArray(await devRes.json(), ['devices', 'items']) : [],
  });
}