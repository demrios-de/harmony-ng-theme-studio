<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { ICON_LARGE, ICON_SMALL } from '../lib/image';
  import type { HubEntry } from '../lib/hubConfig';
  import Artwork from './Artwork.svelte';

  let {
    hubActivities = [],
    hubDevices = [],
    locale = 'de',
  }: {
    hubActivities?: HubEntry[];
    hubDevices?: HubEntry[];
    locale?: string;
  } = $props();

  // Keywords the shipped dark theme has icons for
  const KNOWN = [
    'apple', 'bluray', 'fan', 'fireplace', 'firetv', 'game', 'hifi', 'light', 'movie', 'music', 'netflix',
    'night', 'pc', 'power', 'projector', 'ps', 'receiver', 'roku', 'satellite', 'shield', 'smarttv', 'sonos',
    'soundbar', 'sunrise', 'switch', 'watchtv', 'xbox',
  ];

  let keyword = $state('');
  let files = $state<File[]>([]);
  let busy = $state(false);
  let error = $state('');
  let over = $state(false);

  const slug = (name: string) =>
    name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');

  function pick(list: FileList | null | undefined): void {
    files = list ? [...list] : [];
    if (files.length === 1 && !keyword) keyword = slug(files[0].name);
  }

  async function add(): Promise<void> {
    error = '';
    busy = true;
    try {
      if (files.length === 1) {
        await studio.addIcon(files[0], keyword.trim());
      } else {
        for (const f of files) await studio.addIcon(f, slug(f.name));
      }
      files = [];
      keyword = '';
    } catch {
      error = 'Mindestens ein Bild konnte nicht gelesen werden.';
    } finally {
      busy = false;
    }
  }

  async function reprocess(): Promise<void> {
    busy = true;
    try {
      await studio.reprocessIcons();
    } finally {
      busy = false;
    }
  }

  const kb = (b: number | undefined) => (b ? (b / 1024).toFixed(1).replace('.', ',') : '–');
  const canAdd = $derived(files.length > 0 && (files.length > 1 || /^[a-z0-9][a-z0-9_-]*$/.test(keyword.trim())) && !busy);
</script>

<h2>Aktions-Icons</h2>
<p class="muted small">
  Pro Stichwort entstehen zwei Dateien: <code>stichwort.png</code> ({ICON_LARGE}×{ICON_LARGE}) und
  <code>stichwort_small.png</code> ({ICON_SMALL}×{ICON_SMALL}), beide mit Transparenz. PNG, JPG, WebP und SVG werden
  gelesen; SVG wird gleich in hoher Auflösung gezeichnet.
</p>

<div
  class="add"
  role="presentation"
  class:over
  ondragover={(e) => { e.preventDefault(); over = true; }}
  ondragleave={() => (over = false)}
  ondrop={(e) => { e.preventDefault(); over = false; pick(e.dataTransfer?.files); }}
>
  <label class="pick">
    {files.length ? `${files.length} Datei(en) gewählt` : 'Bild(er) wählen oder hierher ziehen'}
    <input type="file" accept="image/*" multiple hidden onchange={(e) => pick(e.currentTarget.files)} />
  </label>
  <label class="field kw">
    <span>Stichwort{files.length > 1 ? ' (bei mehreren Dateien: der Dateiname)' : ''}</span>
    <input type="text" list="known" bind:value={keyword} disabled={files.length > 1} placeholder="z. B. watchtv" spellcheck="false" />
    <datalist id="known">
      {#each KNOWN as k (k)}<option value={k}></option>{/each}
    </datalist>
  </label>
  <button class="primary" disabled={!canAdd} onclick={add}>{busy ? 'Verarbeite …' : 'Hinzufügen'}</button>
</div>
{#if error}<p class="problem small">{error}</p>{/if}

<h3>Verarbeitung</h3>
<div class="opts">
  <label class="field">
    <span>Rand: {Math.round(studio.padding * 100)} %</span>
    <input type="range" min="0" max="0.3" step="0.01" bind:value={studio.padding} />
  </label>
  <label class="field">
    <span>Schärfen: {studio.sharpen}</span>
    <input type="range" min="0" max="100" step="5" bind:value={studio.sharpen} />
  </label>
  <label class="field">
    <span>PNG</span>
    <select bind:value={studio.colors}>
      <option value={0}>Verlustfrei (Truecolor)</option>
      <option value={256}>256 Farben (kleiner)</option>
      <option value={64}>64 Farben (sehr klein)</option>
    </select>
  </label>
</div>
<button disabled={busy || studio.reprocessable === 0} onclick={reprocess}>
  Einstellungen auf {studio.reprocessable} Icon(s) dieser Sitzung anwenden
</button>
<p class="muted small">Icons aus einem importierten Theme haben kein Original mehr und bleiben, wie sie sind.</p>

<h3>{studio.icons.length} Icon(s) im Theme</h3>
{#if studio.icons.length === 0}
  <p class="muted">Noch keine. Ohne Theme-Icon zeichnet die Fernbedienung das Classic-Icon.</p>
{:else}
  <ul>
    {#each studio.icons as icon (icon.keyword)}
      <li>
        <span class="well" style:background={studio.palette.icon_well} style:border-color={studio.palette.icon_well_border}>
          <img src={icon.url} alt="" width="40" height="40" />
        </span>
        <span class="kwname">{icon.keyword}</span>
        <span class="muted small">{kb(icon.large?.length)} + {kb(icon.small?.length)} KB</span>
        <button class="rm" aria-label="{icon.keyword} entfernen" onclick={() => studio.removeIcon(icon.keyword)}>×</button>
      </li>
    {/each}
  </ul>
{/if}

<Artwork {hubActivities} {hubDevices} {locale} />

<style>
  .add {
    display: flex;
    gap: 12px;
    align-items: end;
    flex-wrap: wrap;
    border: 2px dashed var(--line);
    border-radius: 10px;
    padding: 12px;
  }

  .add.over {
    border-color: var(--accent);
  }

  .add .field {
    margin: 0;
  }

  .pick {
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 6px 12px;
    cursor: pointer;
  }

  .pick:hover {
    border-color: var(--accent);
  }

  .opts {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
    margin-bottom: 8px;
  }

  .opts .field {
    min-width: 160px;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 8px;
  }

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 6px 8px;
  }

  .well {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border: 1px solid;
    border-radius: 6px;
    flex: none;
  }

  .kwname {
    font-weight: 600;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .rm {
    padding: 0 8px;
    line-height: 1.4;
  }

  code {
    font-size: 12px;
  }
</style>
