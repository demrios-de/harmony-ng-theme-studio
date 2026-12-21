<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { LARGE_TEXT_VIEWS } from '../lib/theme';

  function toggleLarge(id: string): void {
    const at = studio.largeText.indexOf(id);
    if (at >= 0) studio.largeText.splice(at, 1);
    else studio.largeText.push(id);
  }

  // The theme's own large fonts live under "fonts_large" (made with remote_render font, so imported only)
  const hasLargeFonts = $derived('fonts_large' in studio.extra);
</script>

<h2>Name</h2>
<div class="row">
  <label class="field">
    <span>Ordnername auf der Fernbedienung (/data/themes/…)</span>
    <input type="text" bind:value={studio.dir} maxlength="31" spellcheck="false" />
  </label>
  <label class="field">
    <span>Anzeigename in den Einstellungen</span>
    <input type="text" bind:value={studio.label} maxlength="23" />
  </label>
</div>
{#each studio.problems as p (p)}
  <p class="problem small">{p}</p>
{/each}
{#each studio.warnings as w (w)}
  <p class="warn small">{w}</p>
{/each}

<h2>Startbildschirm</h2>
<fieldset>
  <legend>Aktionen als</legend>
  <label><input type="radio" bind:group={studio.layout} value="list" /> Liste</label>
  <label><input type="radio" bind:group={studio.layout} value="grid" /> Kacheln</label>
  <label><input type="radio" bind:group={studio.layout} value="carousel" /> Karussell</label>
</fieldset>

<fieldset>
  <legend>Zeilen</legend>
  <label><input type="radio" bind:group={studio.rows} value="default" /> Karten mit Rahmen</label>
  <label><input type="radio" bind:group={studio.rows} value="flat" /> Flach (<code>rows: "flat"</code>)</label>
</fieldset>

<fieldset>
  <legend>Navigation</legend>
  <label><input type="radio" bind:group={studio.navigation} value="default" /> Standard</label>
  <label><input type="radio" bind:group={studio.navigation} value="footer" /> Fußzeile (<code>navigation: "footer"</code>)</label>
</fieldset>

<fieldset>
  <legend>Ziffernblock</legend>
  <label><input type="radio" bind:group={studio.keypad} value="default" /> Standard</label>
  <label><input type="radio" bind:group={studio.keypad} value="telephone" /> Telefon (<code>keypad: "telephone"</code>)</label>
</fieldset>

<h2>Fußzeile</h2>
<label class="field">
  <span>Deckkraft: {studio.footerOpacity} %</span>
  <input type="range" min="0" max="100" step="1" bind:value={studio.footerOpacity} />
</label>
<p class="muted small">
  Wie deckend die Fußzeile des Original-Stils in der Kopfleisten-Farbe gezeichnet wird. Darunter scheint das Wallpaper
  durch; Inhalte beim Scrollen nie.
</p>

<h2>Große Schrift</h2>
<fieldset>
  <legend>Diese Ansichten nutzen die großen Schriften des Themes, egal welche Schriftgröße der Nutzer einstellt</legend>
  {#each LARGE_TEXT_VIEWS as v (v.id)}
    <label>
      <input type="checkbox" checked={studio.largeText.includes(v.id)} onchange={() => toggleLarge(v.id)} />
      {v.label}
    </label>
  {/each}
</fieldset>
{#if studio.largeText.length}
  <p class="muted small">
    {#if hasLargeFonts}
      Das Theme bringt Schriften dafür mit (<code>fonts_large</code>).
    {:else}
      Das Theme nennt keine <code>fonts_large</code>: diese Ansichten nehmen dann seine normalen Schriften. Die Schrift-Dateien
      (<code>.faa</code>) erzeugt <code>remote_render font</code>; das Studio übernimmt sie nur aus einem importierten Theme.
    {/if}
  </p>
{/if}

<p class="muted small">
  Die Optionen lassen sich beliebig kombinieren. Fußzeile und Ziffernblock-Stil siehst du nur in der Vorschau, wenn der
  Firmware-Renderer geladen ist; die Näherung zeigt die Fußzeile an, den Ziffernblock nicht.
</p>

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

  label {
    cursor: pointer;
  }

  .field {
    cursor: default;
  }

  code {
    font-size: 12px;
  }
</style>
