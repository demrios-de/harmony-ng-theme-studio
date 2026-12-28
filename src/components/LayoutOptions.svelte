<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { LARGE_TEXT_VIEWS } from '../lib/theme';
  import { getMessages, formatMsg } from '../lib/i18n';

  let { locale = 'de' }: { locale?: string } = $props();
  const m = $derived(getMessages(locale));

  function toggleLarge(id: string): void {
    const at = studio.largeText.indexOf(id);
    if (at >= 0) studio.largeText.splice(at, 1);
    else studio.largeText.push(id);
  }

  const hasLargeFonts = $derived('fonts_large' in studio.extra);
</script>

<h2>{m.layout.nameHeading}</h2>
<div class="row">
  <label class="field">
    <span>{m.layout.dirLabel}</span>
    <input type="text" bind:value={studio.dir} maxlength="31" spellcheck="false" />
  </label>
  <label class="field">
    <span>{m.layout.displayLabel}</span>
    <input type="text" bind:value={studio.label} maxlength="23" />
  </label>
</div>
{#each studio.problems as p (p)}
  <p class="problem small">{p}</p>
{/each}
{#each studio.warnings as w (w)}
  <p class="warn small">{w}</p>
{/each}

<h2>{m.layout.homeHeading}</h2>
<fieldset>
  <legend>{m.layout.activitiesAs}</legend>
  <label><input type="radio" bind:group={studio.layout} value="list" /> {m.layout.list}</label>
  <label><input type="radio" bind:group={studio.layout} value="grid" /> {m.layout.grid}</label>
  <label><input type="radio" bind:group={studio.layout} value="carousel" /> {m.layout.carousel}</label>
</fieldset>

<fieldset>
  <legend>{m.layout.rows}</legend>
  <label><input type="radio" bind:group={studio.rows} value="default" /> {m.layout.rowsCards}</label>
  <label><input type="radio" bind:group={studio.rows} value="flat" /> {m.layout.rowsFlat} (<code>rows: "flat"</code>)</label>
</fieldset>

<fieldset>
  <legend>{m.layout.navigation}</legend>
  <label><input type="radio" bind:group={studio.navigation} value="default" /> {m.layout.navDefault}</label>
  <label><input type="radio" bind:group={studio.navigation} value="footer" /> {m.layout.navFooter} (<code>navigation: "footer"</code>)</label>
</fieldset>

<fieldset>
  <legend>{m.layout.keypad}</legend>
  <label><input type="radio" bind:group={studio.keypad} value="default" /> {m.layout.keypadDefault}</label>
  <label><input type="radio" bind:group={studio.keypad} value="telephone" /> {m.layout.keypadTelephone} (<code>keypad: "telephone"</code>)</label>
</fieldset>

<h2>{m.layout.footerHeading}</h2>
<label class="field">
  <span>{formatMsg(m.layout.opacity, { val: studio.footerOpacity })}</span>
  <input type="range" min="0" max="100" step="1" bind:value={studio.footerOpacity} />
</label>
<p class="muted small">{m.layout.footerHint}</p>

<h2>{m.layout.largeTextHeading}</h2>
<fieldset>
  <legend>{m.layout.largeTextLegend}</legend>
  {#each LARGE_TEXT_VIEWS as v (v.id)}
    <label>
      <input type="checkbox" checked={studio.largeText.includes(v.id)} onchange={() => toggleLarge(v.id)} />
      {m.layout.views[v.id] ?? v.label}
    </label>
  {/each}
</fieldset>
{#if studio.largeText.length}
  <p class="muted small">
    {#if hasLargeFonts}
      {m.layout.hasLargeFonts}
    {:else}
      {m.layout.noLargeFonts}
    {/if}
  </p>
{/if}

<p class="muted small">{m.layout.footerNote}</p>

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
