<script lang="ts">
  import Preview from './components/Preview.svelte';
  import Palette from './components/Palette.svelte';
  import LayoutOptions from './components/LayoutOptions.svelte';
  import Wallpaper from './components/Wallpaper.svelte';
  import Tiles from './components/Tiles.svelte';
  import Icons from './components/Icons.svelte';
  import Export from './components/Export.svelte';
  import Budget from './components/Budget.svelte';
  import LanguageSelect from './components/LanguageSelect.svelte';
  import { getMessages, loadLocale, formatMsg } from './lib/i18n';
  import {
    clearHubConfigStorage,
    fetchHubConfig,
    loadHubConfig,
    parseHubConfig,
    saveHubConfig,
    type HubConfig,
  } from './lib/hubConfig';

  let locale = $state(loadLocale());
  const m = $derived(getMessages(locale));

  let hub = $state<HubConfig>(loadHubConfig());
  let hubHost = $state('192.168.178.160:8089');
  let hubBusy = $state(false);
  let hubError = $state('');

  const tabs = $derived([
    { id: 'colors', label: m.tabs.colors },
    { id: 'layout', label: m.tabs.layout },
    { id: 'tiles', label: m.tabs.tiles },
    { id: 'wallpaper', label: m.tabs.wallpaper },
    { id: 'icons', label: m.tabs.icons },
    { id: 'export', label: m.tabs.export },
  ] as const);

  let tab = $state<'colors' | 'layout' | 'tiles' | 'wallpaper' | 'icons' | 'export'>('colors');

  async function onJsonUpload(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    hubError = '';
    try {
      const parsed = parseHubConfig(await file.text());
      hub = parsed;
      saveHubConfig(parsed);
    } catch {
      hubError = m.hub.parseError;
    }
  }

  async function onFetchHub() {
    hubBusy = true;
    hubError = '';
    try {
      const parsed = await fetchHubConfig(hubHost);
      hub = parsed;
      saveHubConfig(parsed);
    } catch (err) {
      hubError =
        err instanceof Error && err.message === 'MIXED_CONTENT'
          ? m.hub.httpsFallback
          : m.hub.fetchError;
    } finally {
      hubBusy = false;
    }
  }

  function onClearHub() {
    hub = { activities: [], devices: [] };
    hubError = '';
    clearHubConfigStorage();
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
    <input type="text" bind:value={hubHost} placeholder={m.hub.hostPlaceholder} />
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
<!-- Rest von main & style wie in deiner Datei[cite: 2] -->