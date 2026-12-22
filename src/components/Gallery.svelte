<script lang="ts">
  import { onMount } from 'svelte';
  import { studio } from '../lib/store.svelte';
  import {
    downloadThemeFromGitHub,
    fetchCommunityTopicThemes,
    fetchOfficialThemes,
    parseRepoInput,
    renderRepoThumbnail,
    type GalleryThemeItem,
  } from '../lib/gallery';

  let { onImported }: { onImported?: () => void } = $props();

  let official = $state<GalleryThemeItem[]>([]);
  let community = $state<GalleryThemeItem[]>([]);
  let generatedThumbs = $state<Record<string, string>>({});
  let loadingOfficial = $state(true);
  let loadingCommunity = $state(true);
  let search = $state('');
  let filterSource = $state<'all' | 'official' | 'community'>('all');
  let pageSize = $state<number>(6);
  let page = $state<number>(1);
  let customRepo = $state('');
  let busyKey = $state('');
  let status = $state('');
  let failed = $state(false);

  const thumbStarted = new Set<string>();

  async function ensureThumbs(items: GalleryThemeItem[]): Promise<void> {
    for (const item of items) {
      if (item.previewUrl || thumbStarted.has(item.key)) continue;
      thumbStarted.add(item.key);
      renderRepoThumbnail(item).then((dataUrl) => {
        if (dataUrl) {
          generatedThumbs = { ...generatedThumbs, [item.key]: dataUrl };
        }
      });
    }
  }

  async function handleThumbError(item: GalleryThemeItem): Promise<void> {
    if (thumbStarted.has(item.key)) return;
    thumbStarted.add(item.key);
    const dataUrl = await renderRepoThumbnail(item);
    if (dataUrl) {
      generatedThumbs = { ...generatedThumbs, [item.key]: dataUrl };
    }
  }

  async function loadAll(): Promise<void> {
    loadingOfficial = true;
    loadingCommunity = true;
    failed = false;
    status = '';

    fetchOfficialThemes()
      .then((list) => {
        official = list;
      })
      .finally(() => {
        loadingOfficial = false;
      });

    fetchCommunityTopicThemes()
      .then((list) => {
        community = list;
      })
      .catch((e) => {
        failed = true;
        status = e instanceof Error ? e.message : String(e);
      })
      .finally(() => {
        loadingCommunity = false;
      });
  }

  onMount(loadAll);

  const allFiltered = $derived.by(() => {
    const combined =
      filterSource === 'official'
        ? official
        : filterSource === 'community'
          ? community
          : [...official, ...community];
    const q = search.trim().toLowerCase();
    if (!q) return combined;
    return combined.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.author.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    );
  });

  const totalPages = $derived(
    pageSize <= 0 ? 1 : Math.max(1, Math.ceil(allFiltered.length / pageSize)),
  );

  const safePage = $derived(Math.min(page, totalPages));

  const visibleItems = $derived.by(() => {
    if (pageSize <= 0) return allFiltered;
    const start = (safePage - 1) * pageSize;
    return allFiltered.slice(start, start + pageSize);
  });

  $effect(() => {
    void ensureThumbs(visibleItems);
  });

  async function openTheme(item: GalleryThemeItem): Promise<void> {
    busyKey = item.key;
    failed = false;
    status = '';
    try {
      const zipBlob = await downloadThemeFromGitHub({
        repoFullName: item.repoFullName,
        branch: item.branch,
        subPath: item.subPath,
      });
      await studio.importTheme(zipBlob);
      status = `„${studio.label}“ geladen – du kannst es jetzt bearbeiten oder exportieren.`;
      onImported?.();
    } catch (e) {
      failed = true;
      status = e instanceof Error ? e.message : String(e);
    } finally {
      busyKey = '';
    }
  }

  async function openCustomRepo(): Promise<void> {
    if (!customRepo.trim()) return;
    busyKey = 'custom';
    failed = false;
    status = '';
    try {
      const parsed = parseRepoInput(customRepo);
      const zipBlob = await downloadThemeFromGitHub(parsed);
      await studio.importTheme(zipBlob);
      status = `„${studio.label}“ aus ${parsed.repoFullName} geladen.`;
      customRepo = '';
      onImported?.();
    } catch (e) {
      failed = true;
      status = e instanceof Error ? e.message : String(e);
    } finally {
      busyKey = '';
    }
  }
</script>

<h2>Theme-Galerie</h2>
<p class="muted small">
  Lade offizielle Harmony-NG-Themes oder öffentliche Community-Themes (GitHub-Topic <code>harmony-ng-theme</code>) mit einem
  Klick direkt in den Editor und den Live-Simulator. Alle Dateien werden direkt im Browser aus dem jeweiligen öffentlichen
  GitHub-Repository des Autors geladen.
</p>

<div class="toolbar">
  <input
    type="search"
    bind:value={search}
    oninput={() => (page = 1)}
    placeholder="Themes durchsuchen (Name, Autor, Stichwort) …"
    aria-label="Themes durchsuchen"
  />
  <select
    bind:value={filterSource}
    onchange={() => (page = 1)}
    aria-label="Quelle filtern"
  >
    <option value="all">Alle ({official.length + community.length})</option>
    <option value="official">Offiziell ({official.length})</option>
    <option value="community">Community ({community.length})</option>
  </select>
  <select
    bind:value={pageSize}
    onchange={() => (page = 1)}
    aria-label="Themes pro Seite"
  >
    <option value={6}>6 pro Seite</option>
    <option value={12}>12 pro Seite</option>
    <option value={24}>24 pro Seite</option>
    <option value={0}>Alle anzeigen</option>
  </select>
  <button onclick={loadAll} disabled={loadingOfficial || loadingCommunity}>Aktualisieren</button>
</div>

<div class="direct-box">
  <label class="field" style="flex:1;margin:0">
    <span>Direkt aus einem öffentlichen GitHub-Repository laden</span>
    <input
      type="text"
      bind:value={customRepo}
      placeholder="z. B. benutzer/mein-theme oder https://github.com..."
      onkeydown={(e) => e.key === 'Enter' && openCustomRepo()}
    />
  </label>
  <button class="primary" disabled={!customRepo.trim() || busyKey !== ''} onclick={openCustomRepo}>
    {busyKey === 'custom' ? 'Lade …' : 'Laden'}
  </button>
</div>

{#if status}<p class:problem={failed} class:ok={!failed} class="small">{status}</p>{/if}

{#if loadingOfficial && loadingCommunity}
  <p class="muted small">Lade Themes von GitHub …</p>
{:else if visibleItems.length === 0}
  <p class="muted small">Keine passenden Themes gefunden.</p>
{:else}
  <div class="cards">
    {#each visibleItems as item (item.key)}
      {@const thumb = generatedThumbs[item.key] ?? item.previewUrl}
      <article class="card">
        <div class="thumb-wrap">
          {#if thumb}
            <img
              class="thumb"
              src={thumb}
              alt={item.name}
              loading="lazy"
              onerror={() => handleThumbError(item)}
            />
          {:else}
            <div class="thumb-placeholder muted small">Vorschau wird erzeugt …</div>
          {/if}
        </div>
        <div class="meta">
          <div class="title-row">
            <strong>{item.name}</strong>
            {#if item.source === 'official'}
              <span class="badge">Offiziell</span>
            {:else}
              <span class="muted small">von {item.author}</span>
            {/if}
          </div>
          <p class="muted small desc">{item.description}</p>
          <div class="actions">
            <button class="primary" disabled={busyKey !== ''} onclick={() => openTheme(item)}>
              {busyKey === item.key ? 'Lade …' : 'Im Studio öffnen'}
            </button>
            <a class="link small" href={item.repoUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          </div>
        </div>
      </article>
    {/each}
  </div>

  {#if pageSize > 0 && totalPages > 1}
    <nav class="pager" aria-label="Seitennavigation">
      <button disabled={safePage <= 1} onclick={() => (page = Math.max(1, safePage - 1))}>← Zurück</button>
      <span class="muted small">
        Seite {safePage} von {totalPages} ({allFiltered.length} Themes)
      </span>
      <button disabled={safePage >= totalPages} onclick={() => (page = Math.min(totalPages, safePage + 1))}>
        Weiter →
      </button>
    </nav>
  {/if}
{/if}

<p class="muted small" style="margin-top:12px">
  Möchtest du dein eigenes Theme hier teilen? Veröffentliche es (mit selbst erstellten oder freien Grafiken) in einem
  öffentlichen GitHub-Repository und füge dort das Topic <code>harmony-ng-theme</code> hinzu – es erscheint hier
  automatisch.
</p>

<style>
  .toolbar {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 10px;
  }

  .toolbar input[type='search'] {
    flex: 1;
    min-width: 180px;
  }

  .direct-box {
    display: flex;
    gap: 8px;
    align-items: end;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 10px 12px;
    margin-bottom: 12px;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 12px;
    margin-bottom: 14px;
  }

  .card {
    border: 1px solid var(--line);
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: var(--bg);
  }

  .thumb-wrap {
    width: 100%;
    height: 180px;
    background: #090b10;
    border-bottom: 1px solid var(--line);
    display: grid;
    place-items: center;
  }

  .thumb {
    width: 120px;
    height: 160px;
    object-fit: contain;
    border-radius: 6px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
  }

  .thumb-placeholder {
    padding: 8px;
    text-align: center;
  }

  .meta {
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
  }

  .title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .badge {
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 10px;
    border: 1px solid var(--accent);
    color: var(--accent);
    flex: none;
  }

  .desc {
    margin: 0;
    flex: 1;
  }

  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 4px;
  }

  .pager {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin: 8px 0;
  }

  .link {
    color: var(--accent);
    text-decoration: none;
  }

  .link:hover {
    text-decoration: underline;
  }

  code {
    font-size: 12px;
  }
</style>
