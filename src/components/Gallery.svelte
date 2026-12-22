<script lang="ts">
  import { onMount } from 'svelte';
  import { studio } from '../lib/store.svelte';
  import {
    downloadThemeFromGitHub,
    fetchCommunityTopicThemes,
    fetchOfficialThemes,
    parseRepoInput,
    type GalleryThemeItem,
  } from '../lib/gallery';

  let { onImported }: { onImported?: () => void } = $props();

  let official = $state<GalleryThemeItem[]>([]);
  let community = $state<GalleryThemeItem[]>([]);
  let loadingOfficial = $state(true);
  let loadingCommunity = $state(true);
  let search = $state('');
  let customRepo = $state('');
  let busyKey = $state('');
  let status = $state('');
  let failed = $state(false);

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

  const filteredOfficial = $derived(
    official.filter(
      (t) =>
        !search.trim() ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.id.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase()),
    ),
  );

  const filteredCommunity = $derived(
    community.filter(
      (t) =>
        !search.trim() ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.author.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase()),
    ),
  );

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
    placeholder="Themes durchsuchen (Name, Autor, Stichwort) …"
    aria-label="Themes durchsuchen"
  />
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

<h3>Offizielle Themes (<code>Harmony-NG/harmony-ng-remote-plugins</code>)</h3>
{#if loadingOfficial}
  <p class="muted small">Lade offizielle Themes …</p>
{:else if filteredOfficial.length === 0}
  <p class="muted small">Keine passenden offiziellen Themes gefunden.</p>
{:else}
  <div class="cards">
    {#each filteredOfficial as item (item.key)}
      <article class="card">
        {#if item.previewUrl}
          <img
            class="thumb"
            src={item.previewUrl}
            alt={item.name}
            loading="lazy"
            onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
          />
        {/if}
        <div class="meta">
          <div class="title-row">
            <strong>{item.name}</strong>
            <span class="badge">Offiziell</span>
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
{/if}

<h3>Community-Themes (GitHub-Topic <code>harmony-ng-theme</code>)</h3>
<p class="muted small">
  Möchtest du dein eigenes Theme hier teilen? Veröffentliche es (mit selbst erstellten oder freien Grafiken) in einem
  öffentlichen GitHub-Repository und füge dort das Topic <code>harmony-ng-theme</code> hinzu – es erscheint hier
  automatisch.
</p>
{#if loadingCommunity}
  <p class="muted small">Suche Community-Repositories auf GitHub …</p>
{:else if filteredCommunity.length === 0}
  <p class="muted small">Noch keine weiteren öffentlichen Repositories mit Topic <code>harmony-ng-theme</code> gefunden.</p>
{:else}
  <div class="cards">
    {#each filteredCommunity as item (item.key)}
      <article class="card">
        {#if item.previewUrl}
          <img
            class="thumb"
            src={item.previewUrl}
            alt={item.name}
            loading="lazy"
            onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')}
          />
        {/if}
        <div class="meta">
          <div class="title-row">
            <strong>{item.name}</strong>
            <span class="muted small">von {item.author}</span>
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
{/if}

<style>
  .toolbar {
    display: flex;
    gap: 8px;
    margin-bottom: 10px;
  }

  .toolbar input[type='search'] {
    flex: 1;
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
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .card {
    border: 1px solid var(--line);
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: var(--bg);
  }

  .thumb {
    width: 100%;
    height: 150px;
    object-fit: cover;
    border-bottom: 1px solid var(--line);
    background: #000;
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
