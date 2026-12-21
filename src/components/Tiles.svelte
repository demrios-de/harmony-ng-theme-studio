<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { LIMITS } from '../lib/theme';
  import { TILE_W, TILE_H } from '../lib/image';
  import type { HubEntry } from '../lib/hubConfig';
  import { getMessages } from '../lib/i18n';

  let {
    hubActivities = [],
    locale = 'de',
  }: {
    hubActivities?: HubEntry[];
    locale?: string;
  } = $props();

  const m = $derived(getMessages(locale));

  let error = $state('');
  let newWide = $state('');
  let selectedWideActivity = $state('');

  const bytes = (s: string) => new TextEncoder().encode(s).length;

  const activityLabel = (id: string): string => {
    const match = hubActivities.find((a) => a.id === id);
    return match ? `${match.label} (${id})` : id;
  };

  async function pick(kind: 'tile' | 'overlay', file: File | undefined): Promise<void> {
    if (!file) return;
    error = '';
    try {
      await studio.setTile(kind, file);
    } catch {
      error = m.artwork.readError;
    }
  }

  function onSelectLabelActivity(rowIndex: number, id: string): void {
    const row = studio.gridLabels[rowIndex];
    if (!row) return;
    row.id = id;
    const match = hubActivities.find((a) => a.id === id);
    if (match && !row.label.trim()) {
      row.label = match.label;
    }
  }

  function addWide(candidateId?: string): void {
    const id = (candidateId ?? newWide).trim();
    if (!id || studio.gridWideIcons.includes(id) || studio.gridWideIcons.length >= LIMITS.gridEntries) return;
    studio.gridWideIcons.push(id);
    if (!candidateId) newWide = '';
  }

  const kb = (n: number) => (n / 1024).toFixed(1).replace('.', ',');
</script>

<h2>Kacheln im Raster</h2>
<fieldset>
  <legend>Kachelstil</legend>
  <label><input type="radio" bind:group={studio.gridStyle} value="default" /> Standard</label>
  <label><input type="radio" bind:group={studio.gridStyle} value="textured" /> Textur (<code>grid_style: "textured"</code>)</label>
</fieldset>

{#if studio.gridStyle === 'default'}
  <p class="muted small">
    Mit dem Stil „Textur“ zeichnet die Fernbedienung ein eigenes Bild als Kachel und dein Logo darüber. Die Optionen
    darunter gelten nur dafür.
  </p>
{/if}

<h3>Kachel-Bilder</h3>
<p class="muted small">
  Die Kachel ist {TILE_W}×{TILE_H} Pixel groß, PNG mit Transparenz. Ein Bild anderer Proportionen wird mittig
  zugeschnitten. Das Overlay legt die Fernbedienung über die Kachel der laufenden Aktion.
</p>
<div class="tiles">
  {#each [['tile', 'Kachel', 'grid/tile.png'], ['overlay', 'Overlay (laufende Aktion)', 'grid/tile_active_overlay.png']] as const as [kind, title, path] (kind)}
    {@const t = studio.tiles[kind]}
    <div class="slot">
      <div class="thumb" style:width="{TILE_W}px" style:height="{TILE_H}px">
        {#if t}<img src={t.url} alt={title} width={TILE_W} height={TILE_H} />{/if}
      </div>
      <div>
        <strong>{title}</strong>
        <div class="muted small"><code>{path}</code>{#if t} · {kb(t.png.length)} KB{/if}</div>
        <div class="row" style="margin-top:6px">
          <label class="pick">
            {t ? 'Ersetzen' : 'Bild wählen'}
            <input type="file" accept="image/*" hidden onchange={(e) => pick(kind, e.currentTarget.files?.[0])} />
          </label>
          {#if t}<button onclick={() => studio.clearTile(kind)}>Entfernen</button>{/if}
        </div>
      </div>
    </div>
  {/each}
</div>
{#if error}<p class="problem small">{error}</p>{/if}

<h3>Logo und Schrift auf der Kachel</h3>
<p class="muted small">
  Die Firmware zeichnet das Logo höchstens 44×44 px groß (breite Logos 58 px), das lässt sich nicht ändern. Den Platz für die
  Beschriftung hält sie immer frei.
</p>
<label class="field">
  <span>Logo nach unten verschieben: {studio.gridIconOffsetY} px</span>
  <input type="range" min="0" max={LIMITS.offsetMax} step="1" bind:value={studio.gridIconOffsetY} />
</label>
<label class="check"><input type="checkbox" bind:checked={studio.gridUppercase} /> Beschriftung in Großbuchstaben (nur ASCII-Buchstaben)</label>
<label class="check"><input type="checkbox" bind:checked={studio.gridArtOutline} /> Dunkle Kontur um Logo und Beschriftung</label>

<h3>{m.tiles.customLabels}</h3>
<p class="muted small">
  Ersetzt den Namen einer Aktion auf der Kachel. Die ID ist die der Aktion in der Konfiguration der Fernbedienung. Ein leerer
  Text blendet die Beschriftung <strong>nicht</strong> aus: die Firmware überspringt den Eintrag und zeigt den Namen der Aktion.
</p>
{#if studio.gridLabels.length}
  <table>
    <tbody>
      {#each studio.gridLabels as row, i (i)}
        <tr>
          {#if hubActivities.length}
            <td>
              <select
                value={row.id}
                aria-label={m.hub.selectActivity}
                onchange={(e) => onSelectLabelActivity(i, e.currentTarget.value)}
              >
                <option value="">{m.hub.selectActivity}</option>
                {#each hubActivities as act (act.id)}
                  <option value={act.id}>{act.label} ({act.id})</option>
                {/each}
              </select>
            </td>
          {/if}
          <td>
            <input
              type="text"
              bind:value={row.id}
              placeholder={m.hub.manualIdPlaceholder}
              maxlength="40"
              spellcheck="false"
              aria-label="Aktions-ID"
            />
          </td>
          <td>
            <input type="text" bind:value={row.label} placeholder={m.tiles.labelPlaceholder} aria-label="Beschriftung" />
            <span class="small" class:problem={bytes(row.label) > LIMITS.labelBytes} class:muted={bytes(row.label) <= LIMITS.labelBytes}>
              {bytes(row.label)}/{LIMITS.labelBytes} Bytes
            </span>
          </td>
          <td><button aria-label="Zeile entfernen" onclick={() => studio.gridLabels.splice(i, 1)}>×</button></td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}
<button disabled={studio.gridLabels.length >= LIMITS.gridEntries} onclick={() => studio.gridLabels.push({ id: '', label: '' })}>
  {m.tiles.addLabel}
</button>
<span class="muted small">{studio.gridLabels.length} von {LIMITS.gridEntries}</span>

<h3>{m.tiles.wideIcons}</h3>
<p class="muted small">
  Aktionen, deren Logo eine breitere Fläche (58 px) bekommt, mit erhaltenem Seitenverhältnis. Das passende Bild legst du im
  Tab „Icons“ unter „Artwork“ mit der Option „breit“ an.
</p>
<div class="chips">
  {#each studio.gridWideIcons as id, i (id)}
    <span class="chip">
      {activityLabel(id)}
      <button aria-label="{activityLabel(id)} entfernen" onclick={() => studio.gridWideIcons.splice(i, 1)}>×</button>
    </span>
  {/each}
</div>
<div class="row">
  {#if hubActivities.length}
    <select bind:value={selectedWideActivity} aria-label={m.hub.selectActivity}>
      <option value="">{m.hub.selectActivity}</option>
      {#each hubActivities as act (act.id)}
        <option value={act.id}>{act.label} ({act.id})</option>
      {/each}
    </select>
    <button
      disabled={!selectedWideActivity || studio.gridWideIcons.includes(selectedWideActivity) || studio.gridWideIcons.length >= LIMITS.gridEntries}
      onclick={() => {
        addWide(selectedWideActivity);
        selectedWideActivity = '';
      }}
    >
      {m.tiles.add}
    </button>
  {/if}
  <input
    type="text"
    placeholder={m.tiles.activityIdPlaceholder}
    bind:value={newWide}
    maxlength="40"
    spellcheck="false"
    onkeydown={(e) => e.key === 'Enter' && addWide()}
    aria-label="ID eines breiten Logos"
  />
  <button disabled={!newWide.trim() || studio.gridWideIcons.length >= LIMITS.gridEntries} onclick={() => addWide()}>
    {m.tiles.add}
  </button>
  <span class="muted small">{studio.gridWideIcons.length} von {LIMITS.gridEntries}</span>
</div>

<style>
  fieldset {
    border: 1px solid var(--line);
    border-radius: 8px;
    margin: 0 0 12px;
    padding: 8px 12px 10px;
    display: flex;
    gap: 18px;
    flex-wrap: wrap;
  }

  legend {
    font-size: 12px;
    color: var(--muted);
    padding: 0 4px;
  }

  .tiles {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
  }

  .slot {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .thumb {
    border: 1px dashed var(--line);
    border-radius: 6px;
    background:
      repeating-conic-gradient(var(--line) 0% 25%, transparent 0% 50%) 0 0 / 12px 12px;
    flex: none;
  }

  .thumb img {
    display: block;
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

  .check {
    display: block;
    margin-bottom: 6px;
  }

  table {
    border-collapse: collapse;
    margin-bottom: 8px;
  }

  td {
    padding: 2px 6px 2px 0;
  }

  td input[type='text'] {
    width: 100%;
  }

  td:last-child {
    padding-right: 0;
  }

  .chips {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 8px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 1px 4px 1px 10px;
  }

  .chip button {
    border: 0;
    background: none;
    padding: 0 6px;
  }

  code {
    font-size: 12px;
  }
</style>