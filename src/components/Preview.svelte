<script lang="ts">
  import { onMount } from 'svelte';
  import { studio } from '../lib/store.svelte';
  import { loadWasm, type WasmRenderer } from '../lib/wasm';
  import { renderMock, SCREEN_H, SCREEN_W, type ScreenView } from '../lib/preview';
  import { applyRgb565Simulation } from '../lib/color';
  import type { HubConfig } from '../lib/hubConfig';
  import { getMessages, formatMsg } from '../lib/i18n';

  let {
    hub = { activities: [], devices: [] },
    locale = 'de',
  }: {
    hub?: HubConfig;
    locale?: string;
  } = $props();

  const m = $derived(getMessages(locale));

  let canvas = $state<HTMLCanvasElement>();
  let wasm = $state<WasmRenderer | null>(null);
  let wasmState = $state<'loading' | 'ready' | 'missing'>('loading');
  let view = $state<ScreenView>('activities');
  let select = $state(0);
  let battery = $state(85);
  let simulate16Bit = $state(false);
  let rendering = false;
  let dirty = false;

  const VIEWS = $derived([
    { id: 'activities' as ScreenView, label: m.preview.views.activities },
    { id: 'commands' as ScreenView, label: m.preview.views.commands },
    { id: 'numpad' as ScreenView, label: m.preview.views.numpad },
    { id: 'devices' as ScreenView, label: m.preview.views.devices },
    { id: 'settings' as ScreenView, label: m.preview.views.settings },
  ]);

  onMount(() => {
    loadWasm().then((r) => {
      wasm = r;
      wasmState = r ? 'ready' : 'missing';
    });
  });

  async function paint(): Promise<void> {
    if (!canvas) return;
    if (rendering) {
      dirty = true;
      return;
    }
    rendering = true;
    try {
      do {
        dirty = false;
        const opts = { view, select, battery };
        if (wasm) {
          const files = await studio.collectFiles();
          const rgba = wasm.render(files, opts, hub);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.putImageData(new ImageData(new Uint8ClampedArray(rgba), SCREEN_W, SCREEN_H), 0, 0);
          }
        } else {
          renderMock(
            canvas,
            {
              palette: studio.palette,
              layout: studio.layout,
              navigation: studio.navigation,
              rows: studio.rows,
              wallpaper: studio.wallpaper,
              footerOpacity: studio.footerOpacity,
              textured:
                studio.gridStyle === 'textured'
                  ? {
                      tile: studio.tiles.tile?.img ?? null,
                      offsetY: studio.gridIconOffsetY,
                      uppercase: studio.gridUppercase,
                      labels: Object.fromEntries(studio.gridLabels.map((l) => [l.id, l.label])),
                    }
                  : null,
              icons: Object.fromEntries(studio.icons.map((i) => [i.keyword, i.img])),
            },
            opts,
          );
        }
        if (simulate16Bit) {
          applyRgb565Simulation(canvas);
        }
      } while (dirty);
    } finally {
      rendering = false;
    }
  }

  $effect(() => {
    void [studio.renderRevision, wasm, view, select, battery, simulate16Bit, hub.activities, hub.devices];
    void paint();
  });

  const kb = (n: number) => {
    const s = (n / 1024).toFixed(1);
    return locale === 'en' ? s : s.replace('.', ',');
  };
</script>

<div class="panel wrap">
  <div class="views" role="tablist">
    {#each VIEWS as v (v.id)}
      <button role="tab" aria-selected={view === v.id} class:active={view === v.id} onclick={() => (view = v.id)}>
        {v.label}
      </button>
    {/each}
  </div>

  <div class="screen">
    <canvas bind:this={canvas} width={SCREEN_W} height={SCREEN_H}></canvas>
  </div>

  <div class="controls">
    <label>
      <span class="muted small">{formatMsg(m.preview.selectedEntry, { n: select + 1 })}</span>
      <input type="range" min="0" max="5" step="1" bind:value={select} />
    </label>
    <label>
      <span class="muted small">{formatMsg(m.preview.battery, { n: battery })}</span>
      <input type="range" min="5" max="100" step="5" bind:value={battery} />
    </label>
    <label class="toggle">
      <input type="checkbox" bind:checked={simulate16Bit} />
      <span class="small">{m.preview.rgb565}</span>
    </label>
  </div>

  <p class="muted small status">
    {#if wasmState === 'loading'}
      {m.preview.loading}
    {:else if wasmState === 'ready'}
      {m.preview.wasmActive}
    {:else}
      {m.preview.mockWarn}
    {/if}
  </p>

  {#if wasmState === 'missing' && view !== 'activities'}
    <p class="warn small">{m.preview.mockViewOnly} ({m.preview.mockViewHint}).</p>
  {/if}
</div>

<style>
  .wrap {
    padding: 12px;
  }

  .views {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    margin-bottom: 10px;
  }

  .views button {
    padding: 4px 8px;
    font-size: 12px;
  }

  .views button.active {
    border-color: var(--accent);
    color: var(--accent);
    font-weight: 600;
  }

  .screen {
    display: grid;
    place-items: center;
    background: #07080b;
    border-radius: 14px;
    padding: 12px;
    border: 1px solid var(--line);
  }

  canvas {
    width: 240px;
    height: 320px;
    border-radius: 6px;
    display: block;
    image-rendering: pixelated;
  }

  .controls {
    display: grid;
    gap: 8px;
    margin-top: 10px;
  }

  .controls label {
    display: grid;
    gap: 2px;
  }

  .controls label.toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }

  .status {
    margin: 8px 0 0;
  }
</style>
