<script lang="ts">
  import Preview from './components/Preview.svelte';
  import Palette from './components/Palette.svelte';
  import LayoutOptions from './components/LayoutOptions.svelte';
  import Wallpaper from './components/Wallpaper.svelte';
  import Tiles from './components/Tiles.svelte';
  import Icons from './components/Icons.svelte';
  import Export from './components/Export.svelte';
  import Gallery from './components/Gallery.svelte';
  import Budget from './components/Budget.svelte';
  import LanguageSelect from './components/LanguageSelect.svelte';
  import { getMessages, loadLocale, formatMsg } from './lib/i18n';
  import {
    clearHubConfigStorage,
    DEFAULT_HUB_HOST,
    fetchHubConfig,
    loadHubConfig,
    loadHubHost,
    loadHubToken,
    parseHubConfig,
    saveHubConfig,
    saveHubHost,
    saveHubToken,
    type HubConfig,
  } from './lib/hubConfig';

  let locale = $state(loadLocale());
  const m = $derived(getMessages(locale));

  let hub = $state<HubConfig>(loadHubConfig());
  let hubHost = $state(loadHubHost());
  let hubToken = $state(loadHubToken());
  let hubBusy = $state(false);
  let hubError = $state('');

  const tabs = $derived([
    { id: 'colors', label: m.tabs.colors },
    { id: 'layout', label: m.tabs.layout },
    { id: 'tiles', label: m.tabs.tiles },
    { id: 'wallpaper', label: m.tabs.wallpaper },
    { id: 'icons', label: m.tabs.icons },
    { id: 'gallery', label: m.tabs.gallery },
    { id: 'export', label: m.tabs.export },
  ] as const);

  let tab = $state<'colors' | 'layout' | 'tiles' | 'wallpaper' | 'icons' | 'gallery' | 'export'>('colors');

  async function onJsonUpload(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    hubError = '';
    try {
      const parsed = parseHubConfig(await file.text(), hub);
      hub = parsed;
      saveHubConfig(parsed);
    } catch {
      hubError = m.hub.parseError;
    }
  }

  async function onFetchHub() {
    hubBusy = true;
    hubError = '';
    saveHubHost(hubHost);
    saveHubToken(hubToken);
    try {
      const parsed = await fetchHubConfig(hubHost, hubToken);
      hub = parsed;
      saveHubConfig(parsed);
    } catch (err) {
      if (err instanceof Error && err.message === 'MIXED_CONTENT') {
        hubError = m.hub.httpsFallback;
      } else {
        const detail = err instanceof Error ? err.message : String(err);
        hubError = `${m.hub.fetchError} (${detail})`;
      }
    } finally {
      hubBusy = false;
    }
  }

  function onHostChange() {
    saveHubHost(hubHost);
  }

  function onClearHub() {
    hub = { activities: [], devices: [] };
    hubError = '';
    clearHubConfigStorage();
  }

  function onClearToken() {
    hubToken = '';
    saveHubToken('');
  }
</script>

<header>
  <div class="header-top">
    <h1>{m.appTitle}</h1>
    <LanguageSelect bind:value={locale} label={m.languageLabel} />
  </div>
  <p class="muted small">{m.appSubtitle}</p>

  <div class="hub-bar">
    <label class="pick-btn">
      {m.hub.uploadJson}
      <input type="file" accept=".json,application/json" hidden onchange={onJsonUpload} />
    </label>
    <input
      type="text"
      bind:value={hubHost}
      onchange={onHostChange}
      placeholder={DEFAULT_HUB_HOST}
    />
    <input type="password" class="auth-input" bind:value={hubToken} placeholder="Zugriffstoken" />
    {#if hubToken}
      <button type="button" onclick={onClearToken}>Token löschen</button>
    {/if}
    <button disabled={hubBusy} onclick={onFetchHub}>
      {hubBusy ? m.hub.loading : m.hub.fetchLive}
    </button>
    {#if hub.activities.length || hub.devices.length}
      <span class="muted small">
        {formatMsg(m.hub.loaded, { activities: hub.activities.length, devices: hub.devices.length })}
      </span>
      <button onclick={onClearHub}>{m.hub.clear}</button>
    {/if}
  </div>
  {#if hubError}<p class="problem small">{hubError}</p>{/if}
</header>

<main>
  <aside>
    <Preview {hub} {locale} />
    <Budget {locale} />
  </aside>

  <section class="panel">
    <div class="tabs" role="tablist">
      {#each tabs as t (t.id)}
        <button role="tab" aria-selected={tab === t.id} class:active={tab === t.id} onclick={() => (tab = t.id)}>
          {t.label}
        </button>
      {/each}
    </div>

    {#if tab === 'colors'}
      <Palette {locale} />
    {:else if tab === 'layout'}
      <LayoutOptions {locale} />
    {:else if tab === 'tiles'}
      <Tiles hubActivities={hub.activities} {locale} />
    {:else if tab === 'wallpaper'}
      <Wallpaper {locale} />
    {:else if tab === 'icons'}
      <Icons hubActivities={hub.activities} hubDevices={hub.devices} {locale} />
    {:else if tab === 'gallery'}
      <Gallery {locale} onImported={() => (tab = 'colors')} />
    {:else}
      <Export {locale} />
    {/if}
  </section>
</main>

<style>
  header {
    padding: 16px 20px 0;
    max-width: 1200px;
    margin: 0 auto;
  }

  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  h1 {
    font-size: 20px;
    margin-bottom: 4px;
  }

  .hub-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
  }

  .hub-bar input[type='text'] {
    width: 190px;
  }

  .hub-bar input.auth-input {
    width: 220px;
  }

  .pick-btn {
    display: inline-flex;
    align-items: center;
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--line);
    background: var(--card, #1e222a);
    cursor: pointer;
    font-size: 13px;
  }

  .pick-btn:hover {
    border-color: var(--accent);
  }

  main {
    display: grid;
    grid-template-columns: 300px minmax(0, 1fr);
    gap: 16px;
    max-width: 1200px;
    margin: 0 auto;
    padding: 16px 20px 40px;
    align-items: start;
  }

  aside {
    position: sticky;
    top: 12px;
    display: grid;
    gap: 12px;
  }

  .tabs {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid var(--line);
    margin-bottom: 16px;
    flex-wrap: wrap;
  }

  .tabs button {
    border: 0;
    border-bottom: 2px solid transparent;
    border-radius: 0;
    background: none;
    padding: 8px 12px;
  }

  .tabs button.active {
    border-bottom-color: var(--accent);
    font-weight: 600;
  }

  @media (max-width: 760px) {
    main {
      grid-template-columns: 1fr;
      padding: 12px 16px 32px;
    }

    header {
      padding: 12px 16px 0;
    }

    aside {
      position: static;
    }
  }
</style>