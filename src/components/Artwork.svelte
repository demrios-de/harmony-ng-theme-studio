<script lang="ts">
  import { studio, type ArtKind } from '../lib/store.svelte';
  import type { HubEntry } from '../lib/hubConfig';
  import { getMessages } from '../lib/i18n';

  let {
    hubActivities = [],
    hubDevices = [],
    locale = 'de',
  }: {
    hubActivities?: HubEntry[];
    hubDevices?: HubEntry[];
    locale?: string;
  } = $props();

  const m = $derived(getMessages(locale));

  let kind = $state<ArtKind>('activities');
  let id = $state('');
  let mode = $state<'square' | 'wide'>('square');
  let file = $state<File | null>(null);
  let busy = $state(false);
  let error = $state('');

  const ID = /^[0-9A-Za-z_-]+$/;
  const canAdd = $derived(!!file && ID.test(id.trim()) && !busy);

  const hubOptions = $derived(kind === 'activities' ? hubActivities : hubDevices);

  function hubLabelFor(artKind: ArtKind, artId: string): string | null {
    const list = artKind === 'activities' ? hubActivities : hubDevices;
    const match = list.find((entry) => entry.id === artId);
    return match ? match.label : null;
  }

  async function add(): Promise<void> {
    if (!file) return;
    busy = true;
    error = '';
    try {
      await studio.addArtwork(kind, id.trim(), file, kind === 'devices' ? 'square' : mode);
      file = null;
      id = '';
    } catch {
      error = m.artwork.readError;
    } finally {
      busy = false;
    }
  }

  const kb = (n: number) => (n / 1024).toFixed(1).replace('.', ',');
</script>

<h3>Artwork pro Aktion oder Gerät</h3>
<p class="muted small">
  Ein Bild für genau eine Aktion oder ein Gerät, als <code>activities/&lt;id&gt;.png</code> oder
  <code>devices/&lt;id&gt;.png</code>. Es gilt vor den Stichwort-Icons, wenn auf der Fernbedienung „Icon-Priorität“ auf „Theme“
  steht; bei „Synced“ gewinnen eigene, synchronisierte Icons. Die Firmware zeichnet Icons höchstens 44 px groß, das Studio
  skaliert deshalb genau darauf (breit: 58 px Breite).
</p>

<div class="add">
  <label class="field">
    <span>Für</span>
    <select
      bind:value={kind}
      onchange={() => {
        id = '';
      }}
    >
      <option value="activities">{m.artwork.kindActivity}</option>
      <option value="devices">{m.artwork.kindDevice}</option>
    </select>
  </label>

  {#if hubOptions.length}
    <label class="field">
      <span>{kind === 'activities' ? m.artwork.kindActivity : m.artwork.kindDevice}</span>
      <select bind:value={id} aria-label={kind === 'activities' ? m.hub.selectActivity : m.hub.selectDevice}>
        <option value="">{kind === 'activities' ? m.hub.selectActivity : m.hub.selectDevice}</option>
        {#each hubOptions as entry (entry.id)}
          <option value={entry.id}>{entry.label} ({entry.id})</option>
        {/each}
      </select>
    </label>
  {/if}

  <label class="field">
    <span>ID</span>
    <input
      type="text"
      bind:value={id}
      maxlength="40"
      spellcheck="false"
      placeholder={m.hub.manualIdPlaceholder}
    />
  </label>

  {#if kind === 'activities'}
    <label class="field">
      <span>Form</span>
      <select bind:value={mode}>
        <option value="square">{m.artwork.modeSquare}</option>
        <option value="wide">{m.artwork.modeWide}</option>
      </select>
    </label>
  {/if}

  <label class="pick">
    {file ? file.name : m.artwork.pickImage}
    <input type="file" accept="image/*" hidden onchange={(e) => (file = e.currentTarget.files?.[0] ?? null)} />
  </label>

  <button class="primary" disabled={!canAdd} onclick={add}>
    {busy ? m.artwork.busy : m.artwork.add}
  </button>
</div>

{#if id && !ID.test(id.trim())}
  <p class="problem small">Nur Buchstaben, Ziffern, „_“ und „-“: sonst findet die Firmware die Datei nicht.</p>
{/if}
{#if error}<p class="problem small">{error}</p>{/if}

{#if studio.artwork.length}
  <ul>
    {#each studio.artwork as a (a.kind + '/' + a.id)}
      {@const hubName = hubLabelFor(a.kind, a.id)}
      <li>
        <span class="well" style:background={studio.palette.icon_well} style:border-color={studio.palette.icon_well_border}>
          <img src={a.url} alt="" />
        </span>
        <span class="name">
          <code>{a.kind}/{a.id}</code>
          {#if hubName}<br /><span class="small">{hubName}</span>{/if}
          <br /><span class="muted small">{kb(a.png.length)} KB</span>
        </span>
        <button class="rm" aria-label="{a.kind}/{a.id} entfernen" onclick={() => studio.removeArtwork(a.kind, a.id)}>×</button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .add {
    display: flex;
    gap: 12px;
    align-items: end;
    flex-wrap: wrap;
  }

  .add .field {
    margin: 0;
  }

  .add input[type='text'] {
    width: 120px;
  }

  .pick {
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 6px 12px;
    cursor: pointer;
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .pick:hover {
    border-color: var(--accent);
  }

  ul {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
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
    width: 60px;
    height: 52px;
    border: 1px solid;
    border-radius: 6px;
    flex: none;
  }

  .name {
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