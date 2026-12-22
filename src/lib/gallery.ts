// Decentralized Community Theme Gallery:
// 1. Official themes from Harmony-NG/harmony-ng-remote-plugins
// 2. Automatic GitHub topic discovery (topic:harmony-ng-theme)
// 3. Automatic live 240x320 thumbnail rendering when preview.png is missing
import JSZip from 'jszip';
import { CLASSIC_PALETTE, parseThemeJson } from './theme';
import { renderMock, SCREEN_H, SCREEN_W } from './preview';
import { loadSource } from './image';

export interface GalleryThemeItem {
  key: string;
  id: string;
  name: string;
  author: string;
  description: string;
  source: 'official' | 'community';
  repoFullName: string;
  repoUrl: string;
  branch: string;
  subPath: string;
  previewUrl: string | null;
  stars?: number;
}

const OFFICIAL_REPO = 'Harmony-NG/harmony-ng-remote-plugins';
const OFFICIAL_BRANCH = 'main';
const GH_API = 'https://api.github.com';
const GH_RAW = 'https://raw.githubusercontent.com';

export function rawUrl(repo: string, branch: string, path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `${GH_RAW}/${repo}/${branch}/${clean}`;
}

/** Renders a 240x320 preview PNG data URL from a theme's theme.json (and optional wallpaper/tile) */
export async function renderRepoThumbnail(item: GalleryThemeItem): Promise<string | null> {
  try {
    const base = item.subPath ? item.subPath.replace(/^\/+|\/+$/g, '') + '/' : '';
    const jsonRes = await fetch(rawUrl(item.repoFullName, item.branch, `${base}theme.json`));
    if (!jsonRes.ok) return null;
    const parsed = parseThemeJson(await jsonRes.text());

    const palette = { ...CLASSIC_PALETTE, ...parsed.palette };
    let wpSource = null;
    if (parsed.wallpaper && parsed.wallpaper !== 'none') {
      try {
        const wpRes = await fetch(rawUrl(item.repoFullName, item.branch, `${base}${parsed.wallpaper}`));
        if (wpRes.ok) wpSource = await loadSource(await wpRes.blob());
      } catch {
        // Ignore optional wallpaper error
      }
    }

    let tileImg: HTMLImageElement | null = null;
    if (parsed.gridStyle === 'textured') {
      try {
        const tRes = await fetch(rawUrl(item.repoFullName, item.branch, `${base}grid/tile.png`));
        if (tRes.ok) {
          const url = URL.createObjectURL(await tRes.blob());
          tileImg = await new Promise<HTMLImageElement | null>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = url;
          });
        }
      } catch {
        // Ignore optional tile error
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    renderMock(
      canvas,
      {
        palette,
        layout: parsed.layout ?? 'list',
        navigation: parsed.navigation ?? 'default',
        rows: parsed.rows ?? 'default',
        wallpaper: {
          source: wpSource,
          crop: { cx: 0.5, cy: 0.5, zoom: 1 },
          dim: 0,
          png: wpSource !== null,
        },
        footerOpacity: parsed.footerOpacity ?? 100,
        textured: tileImg
          ? {
              tile: tileImg,
              offsetY: parsed.gridIconOffsetY ?? 0,
              uppercase: parsed.gridUppercase ?? false,
              labels: Object.fromEntries(parsed.gridLabels.map((l) => [l.id, l.label])),
            }
          : null,
        icons: {},
      },
      { view: 'activities', select: 0, battery: 85 },
    );

    if (tileImg?.src.startsWith('blob:')) URL.revokeObjectURL(tileImg.src);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

/** Fetches official themes from Harmony-NG/harmony-ng-remote-plugins */
export async function fetchOfficialThemes(): Promise<GalleryThemeItem[]> {
  const treeRes = await fetch(
    `${GH_API}/repos/${OFFICIAL_REPO}/git/trees/${OFFICIAL_BRANCH}?recursive=1`,
  );
  if (!treeRes.ok) return [];
  const treeData = (await treeRes.json()) as { tree?: { path: string; type: string }[] };
  const entries = treeData.tree ?? [];

  const themeDirs = new Set<string>();
  const fileSet = new Set<string>();
  for (const e of entries) {
    if (e.type === 'blob') fileSet.add(e.path);
    const m = /^themes\/([^/]+)\/theme\.json$/.exec(e.path);
    if (m) themeDirs.add(m[1]);
  }

  const items: GalleryThemeItem[] = [];
  for (const dir of [...themeDirs].sort()) {
    const base = `themes/${dir}`;
    let name = dir;
    let description = 'Official Harmony-NG theme';
    let author = 'Harmony-NG';

    if (fileSet.has(`${base}/manifest.json`)) {
      try {
        const mRes = await fetch(rawUrl(OFFICIAL_REPO, OFFICIAL_BRANCH, `${base}/manifest.json`));
        if (mRes.ok) {
          const mf = (await mRes.json()) as Record<string, unknown>;
          if (typeof mf.name === 'string' && mf.name.trim()) name = mf.name.trim();
          if (typeof mf.description === 'string' && mf.description.trim()) description = mf.description.trim();
          if (typeof mf.author === 'string' && mf.author.trim()) author = mf.author.trim();
        }
      } catch {
        // Ignore optional metadata fetch error
      }
    }

    const previewUrl = fileSet.has(`${base}/preview.png`)
      ? rawUrl(OFFICIAL_REPO, OFFICIAL_BRANCH, `${base}/preview.png`)
      : null;

    items.push({
      key: `official:${dir}`,
      id: dir,
      name,
      author,
      description,
      source: 'official',
      repoFullName: OFFICIAL_REPO,
      repoUrl: `https://github.com{OFFICIAL_REPO}/tree/${OFFICIAL_BRANCH}/${base}`,
      branch: OFFICIAL_BRANCH,
      subPath: base,
      previewUrl,
    });
  }
  return items;
}

/** Searches public GitHub repositories tagged with topic:harmony-ng-theme */
export async function fetchCommunityTopicThemes(query = ''): Promise<GalleryThemeItem[]> {
  const qParts = ['topic:harmony-ng-theme'];
  if (query.trim()) qParts.push(query.trim());
  const url = `${GH_API}/search/repositories?q=${encodeURIComponent(qParts.join(' '))}&sort=updated&per_page=100`;

  const res = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    if (res.status === 403) throw new Error('GitHub API-Rate-Limit erreicht – bitte kurz warten.');
    return [];
  }
  const data = (await res.json()) as {
    items?: {
      full_name: string;
      name: string;
      html_url: string;
      description: string | null;
      default_branch: string;
      stargazers_count: number;
      owner: { login: string };
    }[];
  };

  return (data.items ?? []).map((repo) => ({
    key: `gh:${repo.full_name}`,
    id: repo.name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 16) || 'theme',
    name: repo.name,
    author: repo.owner.login,
    description: repo.description || 'Community theme repository',
    source: 'community',
    repoFullName: repo.full_name,
    repoUrl: repo.html_url,
    branch: repo.default_branch || 'main',
    subPath: '',
    previewUrl: rawUrl(repo.full_name, repo.default_branch || 'main', 'preview.png'),
    stars: repo.stargazers_count,
  }));
}

export function parseRepoInput(input: string): { repoFullName: string; subPath: string; branch?: string } {
  const trimmed = input.trim().replace(/\/+$/, '');
  const urlMatch = /^https?:\/\/github\.com\/([^/]+\/[^/]+)(?:\/tree\/([^/]+)(?:\/(.+))?)?$/i.exec(trimmed);
  if (urlMatch) {
    return {
      repoFullName: urlMatch[1],
      branch: urlMatch[2],
      subPath: urlMatch[3] ?? '',
    };
  }
  const slugMatch = /^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)(?:\/(.+))?$/.exec(trimmed);
  if (slugMatch) {
    return {
      repoFullName: slugMatch[1],
      subPath: slugMatch[2] ?? '',
    };
  }
  throw new Error('Bitte ein gültiges GitHub-Repository angeben (z. B. benutzer/mein-theme oder https://github.com).');
}

/** Downloads all files of a theme from a public GitHub repo and builds an in-memory ZIP Blob for studio.importTheme() */
export async function downloadThemeFromGitHub(opts: {
  repoFullName: string;
  branch?: string;
  subPath?: string;
}): Promise<Blob> {
  let branch = opts.branch;
  if (!branch) {
    const repoRes = await fetch(`${GH_API}/repos/${opts.repoFullName}`);
    if (!repoRes.ok) throw new Error(`Repository „${opts.repoFullName}“ wurde nicht gefunden.`);
    const repoJson = (await repoRes.json()) as { default_branch?: string };
    branch = repoJson.default_branch || 'main';
  }

  const treeRes = await fetch(
    `${GH_API}/repos/${opts.repoFullName}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
  );
  if (!treeRes.ok) throw new Error('Dateiliste konnte nicht von GitHub geladen werden.');
  const treeData = (await treeRes.json()) as { tree?: { path: string; type: string }[] };
  const blobs = (treeData.tree ?? []).filter((e) => e.type === 'blob');

  const requestedPrefix = opts.subPath ? opts.subPath.replace(/^\/+|\/+$/g, '') + '/' : '';
  const themeJsons = blobs
    .map((b) => b.path)
    .filter((p) => p.startsWith(requestedPrefix) && /(^|\/)theme\.json$/.test(p))
    .sort((a, b) => a.split('/').length - b.split('/').length);

  const themeJsonPath = themeJsons[0];
  if (!themeJsonPath) {
    throw new Error('Keine theme.json in diesem Repository-Pfad gefunden.');
  }

  const basePrefix = themeJsonPath.slice(0, themeJsonPath.length - 'theme.json'.length);
  const folderName =
    basePrefix.replace(/\/$/, '').split('/').pop() ||
    opts.repoFullName.split('/').pop() ||
    'imported';

  const allowedFiles = blobs
    .map((b) => b.path)
    .filter((p) => {
      if (!p.startsWith(basePrefix)) return false;
      const rel = p.slice(basePrefix.length);
      if (!rel || rel.startsWith('.')) return false;
      if (rel === 'manifest.json' || rel === 'preview.png' || rel === 'README.md') return false;
      return /\.(json|png|faa|md)$/i.test(rel);
    });

  if (allowedFiles.length > 160) {
    throw new Error('Zu viele Dateien im Theme-Ordner (max. 160).');
  }

  const zip = new JSZip();
  await Promise.all(
    allowedFiles.map(async (fullPath) => {
      const rel = fullPath.slice(basePrefix.length);
      const fileRes = await fetch(rawUrl(opts.repoFullName, branch!, fullPath));
      if (!fileRes.ok) return;
      const buf = await fileRes.arrayBuffer();
      zip.file(`${folderName}/${rel}`, buf);
    }),
  );

  return zip.generateAsync({ type: 'blob' });
}
