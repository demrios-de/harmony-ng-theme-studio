<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { PALETTE_GROUPS, type PaletteKey } from '../lib/theme';
  import { contrast, quantize565 } from '../lib/color';

  const HEX = /^#[0-9a-f]{6}$/i;

  function set(key: PaletteKey, value: string): void {
    if (HEX.test(value)) studio.palette[key] = value.toUpperCase();
  }

  // Combinations the screens actually put on top of each other (by the role descriptions in remote_theme.h)
  const PAIRS: { fg: PaletteKey; bg: PaletteKey; label: string }[] = [
    { fg: 'text', bg: 'card', label: 'Text auf Karte' },
    { fg: 'text', bg: 'card_sel', label: 'Text auf ausgewählter Karte' },
    { fg: 'text_muted', bg: 'card', label: 'Gedämpfter Text auf Karte' },
    { fg: 'text', bg: 'bg', label: 'Text auf Hintergrund' },
    { fg: 'text', bg: 'header', label: 'Text auf Kopfleiste' },
    { fg: 'text', bg: 'status_bg', label: 'Text auf Statusleiste' },
    { fg: 'on_accent', bg: 'accent', label: 'Zeichen auf Akzent' },
    { fg: 'text', bg: 'warning_bg', label: 'Text auf Warn-Karte' },
  ];

  const ratios = $derived(
    PAIRS.map((p) => ({
      ...p,
      ratio: contrast(quantize565(studio.palette[p.fg]), quantize565(studio.palette[p.bg])),
    })),
  );
</script>

<div class="row presets">
  <span class="muted">Vorlage:</span>
  <button onclick={() => studio.applyPreset('dark')}>Dark</button>
  <button onclick={() => studio.applyPreset('classic')}>Classic</button>
</div>

{#each PALETTE_GROUPS as group (group.title)}
  <h3>{group.title}</h3>
  <div class="grid">
    {#each group.roles as role (role.key)}
      {@const value = studio.palette[role.key]}
      {@const shown = quantize565(value)}
      <div class="role" title={role.hint}>
        <input
          type="color"
          value={value.toLowerCase()}
          aria-label={role.label}
          oninput={(e) => set(role.key, e.currentTarget.value)}
        />
        <div>
          <div class="name">{role.label}</div>
          <input
            type="text"
            class="hex"
            value={value}
            maxlength="7"
            spellcheck="false"
            aria-label="{role.label} als Hex-Wert"
            onchange={(e) => {
              set(role.key, e.currentTarget.value);
              e.currentTarget.value = studio.palette[role.key];
            }}
          />
          {#if shown !== value.toUpperCase()}
            <span class="shown muted" title="Die Fernbedienung speichert Farben als RGB565 und zeigt diesen Wert">
              <i style:background={shown}></i>{shown}
            </span>
          {/if}
        </div>
      </div>
    {/each}
  </div>
{/each}

<h3>Linienzeichnungen</h3>
<div class="role">
  <input
    type="color"
    value={studio.lineArt.toLowerCase()}
    aria-label="Farbe der Linienzeichnungen"
    oninput={(e) => (studio.lineArt = e.currentTarget.value.toUpperCase())}
  />
  <div>
    <div class="name">line_art</div>
    <span class="muted small">Farbe, in der dunkle Pixel der Stock-Icons gezeichnet werden: hell auf dunklen, dunkel auf hellen Themes.</span>
  </div>
</div>

<h3>Kontrast (Richtwert WCAG: 4,5 für normalen Text)</h3>
<table>
  <tbody>
    {#each ratios as r (r.label)}
      <tr>
        <td>{r.label}</td>
        <td>
          <span class="chip" style:background={quantize565(studio.palette[r.bg])} style:color={quantize565(studio.palette[r.fg])}>Aa</span>
        </td>
        <td class:ok={r.ratio >= 4.5} class:warn={r.ratio >= 3 && r.ratio < 4.5} class:problem={r.ratio < 3}>
          {r.ratio.toFixed(1).replace('.', ',')}:1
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
