<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { PALETTE_GROUPS, type PaletteKey } from '../lib/theme';
  import { contrast, quantize565 } from '../lib/color';
  import { getMessages } from '../lib/i18n';

  let { locale = 'de' }: { locale?: string } = $props();
  const m = $derived(getMessages(locale));

  const HEX = /^#[0-9a-f]{6}$/i;

  function set(key: PaletteKey, value: string): void {
    if (HEX.test(value)) studio.palette[key] = value.toUpperCase();
  }

  const GROUP_KEYS: Record<string, 'surfaces' | 'text' | 'status' | 'wells'> = {
    'Hintergrund und Karten': 'surfaces',
    'Text und Akzent': 'text',
    Status: 'status',
    'Icon-Felder': 'wells',
  };

  const PAIRS = $derived([
    { fg: 'text' as PaletteKey, bg: 'card' as PaletteKey, label: m.palette.pairs.textOnCard },
    { fg: 'text' as PaletteKey, bg: 'card_sel' as PaletteKey, label: m.palette.pairs.textOnCardSel },
    { fg: 'text_muted' as PaletteKey, bg: 'card' as PaletteKey, label: m.palette.pairs.mutedOnCard },
    { fg: 'text' as PaletteKey, bg: 'bg' as PaletteKey, label: m.palette.pairs.textOnBg },
    { fg: 'text' as PaletteKey, bg: 'header' as PaletteKey, label: m.palette.pairs.textOnHeader },
    { fg: 'text' as PaletteKey, bg: 'status_bg' as PaletteKey, label: m.palette.pairs.textOnStatus },
    { fg: 'on_accent' as PaletteKey, bg: 'accent' as PaletteKey, label: m.palette.pairs.onAccent },
    { fg: 'text' as PaletteKey, bg: 'warning_bg' as PaletteKey, label: m.palette.pairs.textOnWarning },
  ]);

  const ratios = $derived(
    PAIRS.map((p) => ({
      ...p,
      ratio: contrast(quantize565(studio.palette[p.fg]), quantize565(studio.palette[p.bg])),
    })),
  );
</script>

<div class="row presets">
  <span class="muted">{m.palette.preset}</span>
  <button onclick={() => studio.applyPreset('dark')}>Dark</button>
  <button onclick={() => studio.applyPreset('classic')}>Classic</button>
</div>

{#each PALETTE_GROUPS as group (group.title)}
  {@const gKey = GROUP_KEYS[group.title]}
  <h3>{gKey ? m.palette.groups[gKey] : group.title}</h3>
  <div class="grid">
    {#each group.roles as role (role.key)}
      {@const value = studio.palette[role.key]}
      {@const shown = quantize565(value)}
      {@const [rLabel, rHint] = m.palette.roles[role.key] ?? [role.label, role.hint]}
      <div class="role" title={rHint}>
        <input
          type="color"
          value={value.toLowerCase()}
          aria-label={rLabel}
          oninput={(e) => set(role.key, e.currentTarget.value)}
        />
        <div>
          <div class="name">{rLabel}</div>
          <input
            type="text"
            class="hex"
            value={value}
            maxlength="7"
            spellcheck="false"
            aria-label="{rLabel} (Hex)"
            onchange={(e) => {
              set(role.key, e.currentTarget.value);
              e.currentTarget.value = studio.palette[role.key];
            }}
          />
          {#if shown !== value.toUpperCase()}
            <span class="shown muted" title={m.palette.rgb565Hint}>
              <i style:background={shown}></i>{shown}
            </span>
          {/if}
        </div>
      </div>
    {/each}
  </div>
{/each}

<h3>{m.palette.lineArt}</h3>
<div class="role">
  <input
    type="color"
    value={studio.lineArt.toLowerCase()}
    aria-label={m.palette.lineArt}
    oninput={(e) => (studio.lineArt = e.currentTarget.value.toUpperCase())}
  />
  <div>
    <div class="name">line_art</div>
    <span class="muted small">{m.palette.lineArtHint}</span>
  </div>
</div>

<h3>{m.palette.contrastHeading}</h3>
<table>
  <tbody>
    {#each ratios as r (r.label)}
      <tr>
        <td>{r.label}</td>
        <td>
          <span class="chip" style:background={quantize565(studio.palette[r.bg])} style:color={quantize565(studio.palette[r.fg])}>Aa</span>
        </td>
        <td class:ok={r.ratio >= 4.5} class:warn={r.ratio >= 3 && r.ratio < 4.5} class:problem={r.ratio < 3}>
          {locale === 'en' ? r.ratio.toFixed(1) : r.ratio.toFixed(1).replace('.', ',')}:1
        </td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  .presets {
    margin-bottom: 4px;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 10px;
  }

  .role {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  input[type='color'] {
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: none;
    cursor: pointer;
  }

  .name {
    font-size: 13px;
    margin-bottom: 2px;
  }

  .hex {
    width: 84px;
    font: 12px ui-monospace, monospace;
    padding: 2px 6px;
  }

  .shown {
    font: 11px ui-monospace, monospace;
    margin-left: 6px;
  }

  .shown i {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 4px;
    border: 1px solid var(--line);
    vertical-align: -1px;
  }

  table {
    border-collapse: collapse;
    width: 100%;
    max-width: 460px;
  }

  td {
    padding: 4px 8px 4px 0;
    border-bottom: 1px solid var(--line);
  }

  .chip {
    display: inline-block;
    min-width: 36px;
    text-align: center;
    padding: 1px 8px;
    border-radius: 4px;
    font-weight: 600;
  }
</style>
