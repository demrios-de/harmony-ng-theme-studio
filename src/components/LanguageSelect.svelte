<script lang="ts">
  import { LOCALES, saveLocale } from '../lib/i18n';

  let {
    value = $bindable('de'),
    label = 'Sprache',
  }: { value?: string; label?: string } = $props();

  function onChange(e: Event) {
    const next = (e.currentTarget as HTMLSelectElement).value;
    value = next;
    saveLocale(next);
  }
</script>

<label class="lang">
  <span class="muted small">{label}</span>
  <select value={value} onchange={onChange} aria-label={label}>
    {#each LOCALES as loc (loc.code)}
      <option value={loc.code}>{loc.name}</option>
    {/each}
  </select>
</label>

<style>
  .lang {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
</style>