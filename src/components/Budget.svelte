<script lang="ts">
  import { studio } from '../lib/store.svelte';

  const kb = (n: number) => (n / 1024).toFixed(1).replace('.', ',');

  const share = $derived(studio.limitKb > 0 ? studio.sizes.total / (studio.limitKb * 1024) : 0);
  const state = $derived(share > 1 ? 'bad' : share > 0.8 ? 'warn' : 'ok');
  const rows = $derived([
    ['Icons und Artwork', studio.sizes.icons],
    ['Wallpaper', studio.sizes.wallpaper],
    ['Schriften', studio.sizes.fonts],
    ['Sonstiges', studio.sizes.other],
  ] as const);
</script>

<div class="panel budget">
  <h2>Größe des Themes</h2>
  <p class="total">{kb(studio.sizes.total)} KB</p>
  <table>
    <tbody>
      {#each rows as [name, bytes] (name)}
        {#if bytes > 0}
          <tr><td>{name}</td><td>{kb(bytes)} KB</td></tr>
        {/if}
      {/each}
    </tbody>
  </table>

  <label class="field">
    <span>Eigenes Limit in KB (0 = keins)</span>
    <input
      type="number"
      min="0"
      step="100"
      value={studio.limitKb}
      onchange={(e) => studio.setLimit(Math.max(0, Number(e.currentTarget.value) || 0))}
    />
  </label>
  {#if studio.limitKb > 0}
    <div class="bar" role="img" aria-label="{Math.round(share * 100)} % des Limits">
      <div class="fill {state}" style:width="{Math.min(100, share * 100)}%"></div>
    </div>
    <p class="small {state === 'bad' ? 'problem' : state === 'warn' ? 'warn' : 'ok'}">
      {#if share > 1}{kb(studio.sizes.total - studio.limitKb * 1024)} KB über dem Limit{:else}{Math.round(share * 100)} % des Limits belegt{/if}
    </p>
  {/if}
  <p class="muted small">
    Gezählt wird, was auf der Fernbedienung liegt: PNG und Schriften werden nicht weiter komprimiert. Wie viel Platz dein
    Gerät frei hat, siehst du dort selbst, und das Limit trägst du hier ein.
  </p>
</div>

<style>
  .budget {
    padding: 12px;
  }

  .total {
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 6px;
  }

  table {
    width: 100%;
    margin-bottom: 10px;
    border-collapse: collapse;
  }

  td {
    padding: 2px 0;
  }

  td:last-child {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .bar {
    height: 8px;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 4px;
    overflow: hidden;
  }

  .fill {
    height: 100%;
  }

  .fill.ok {
    background: var(--ok);
  }

  .fill.warn {
    background: var(--warn);
  }

  .fill.bad {
    background: var(--bad);
  }
</style>
