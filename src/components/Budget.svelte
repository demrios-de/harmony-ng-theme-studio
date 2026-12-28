<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { getMessages, formatMsg } from '../lib/i18n';

  let { locale = 'de' }: { locale?: string } = $props();
  const m = $derived(getMessages(locale));

  const kb = (n: number) => {
    const s = (n / 1024).toFixed(1);
    return locale === 'en' ? s : s.replace('.', ',');
  };

  const share = $derived(studio.limitKb > 0 ? studio.sizes.total / (studio.limitKb * 1024) : 0);
  const state = $derived(share > 1 ? 'bad' : share > 0.8 ? 'warn' : 'ok');
  const rows = $derived([
    [m.budget.iconsArtwork, studio.sizes.icons],
    [m.budget.wallpaper, studio.sizes.wallpaper],
    [m.budget.fonts, studio.sizes.fonts],
    [m.budget.other, studio.sizes.other],
  ] as const);
</script>

<div class="panel budget">
  <h2>{m.budget.heading}</h2>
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
    <span>{m.budget.limitLabel}</span>
    <input
      type="number"
      min="0"
      step="100"
      value={studio.limitKb}
      onchange={(e) => studio.setLimit(Math.max(0, Number(e.currentTarget.value) || 0))}
    />
  </label>
  {#if studio.limitKb > 0}
    <div class="bar" role="img" aria-label={formatMsg(m.budget.usedPercent, { pct: Math.round(share * 100) })}>
      <div class="fill {state}" style:width="{Math.min(100, share * 100)}%"></div>
    </div>
    <p class="small {state === 'bad' ? 'problem' : state === 'warn' ? 'warn' : 'ok'}">
      {#if share > 1}
        {formatMsg(m.budget.overLimit, { kb: kb(studio.sizes.total - studio.limitKb * 1024) })}
      {:else}
        {formatMsg(m.budget.usedPercent, { pct: Math.round(share * 100) })}
      {/if}
    </p>
  {/if}
  <p class="muted small">{m.budget.hint}</p>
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
