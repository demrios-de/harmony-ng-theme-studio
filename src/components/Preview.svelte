<script lang="ts">
  import { onMount } from 'svelte';
  import { studio } from '../lib/store.svelte';
  import type { HubConfig } from '../lib/hubConfig';
  import { loadWasm, renderMock, renderWasm, VIEWS, SCREEN_H, SCREEN_W, type View, type WasmBackend } from '../lib/preview';

  let { hub = { activities: [], devices: [] } }: { hub?: HubConfig } = $props();

  let canvas = $state<HTMLCanvasElement>();
  let wasm = $state<WasmBackend | null>(null);
  let loaded = $state(false);
  let view = $state<View>('activities');
  let select = $state(0);
  let battery = $state(80);
  let rgb565 = $state(false);
  let error = $state('');
  let tick = $state(0);

  const maxSelect = $derived(
    view === 'devices'
      ? Math.max(1, hub.devices.length - 1)
      : Math.max(3, hub.activities.length - 1),
  );

  const images = new Map<string, HTMLImageElement>();

  function iconImages(): Record<string, HTMLImageElement> {
    const out: Record<string, HTMLImageElement> = {};
    for (const i of studio.icons) {
      let img = images.get(i.url);
      if (!img) {
        img = new Image();
        img.onload = () => tick++;
        img.src = i.url;
        images.set(i.url, img);
      }
      out[i.keyword] = img;
    }
    return out;
  }

  function tileImage(): HTMLImageElement | null {
    const t = studio.tiles.tile;
    if (studio.gridStyle !== 'textured' || !t) return null;
    let img = images.get(t.url);
    if (!img) {
      img = new Image();
      img.onload = () => tick++;
      img.src = t.url;
      images.set(t.url, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  }

  function applyRgb565(c: HTMLCanvasElement): void {
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const r5 = d[i] & 0xf8;
      const g6 = d[i + 1] & 0xfc;
      const b5 = d[i + 2] & 0xf8;
      d[i] = r5 | (r5 >> 5);
      d[i + 1] = g6 | (g6 >> 6);
      d[i + 2] = b5 | (b5 >> 5);
    }
    ctx.putImageData(img, 0, 0);
  }

  onMount(async () => {
    wasm = await loadWasm();
    loaded = true;
  });

  function draw(): void {
    if (!canvas) return;
    try {
      const clampedSelect = Math.min(select, maxSelect);
      if (wasm) {
        renderWasm(wasm, canvas, 'studio-preview', studio.files, { view, select: clampedSelect, battery }, hub);
      } else {
        const w = studio.wallpaper;
        renderMock(
          canvas,
          {
            palette: studio.palette,
            layout: studio.layout,
            navigation: studio.navigation,
            rows: studio.rows,
            wallpaper: { source: w.source, crop: { cx: w.cx, cy: w.cy, zoom: w.zoom }, dim: w.dim, png: w.png !== null },
            footerOpacity: studio.footerOpacity,
            textured: tileImage()
              ? {
                  tile: tileImage()!,
                  offsetY: studio.gridIconOffsetY,
                  uppercase: studio.gridUppercase,
                  labels: Object.fromEntries(studio.gridLabels.filter((l) => l.id && l.label).map((l) => [l.id, l.label])),
                }
              : null,
            icons: iconImages(),
          },
          { view, select: clampedSelect, battery },
        );
      }
      if (rgb565) applyRgb565(canvas);
      error = '';
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  $effect(() => {
    void [
      studio.files, studio.palette, studio.layout, studio.navigation, studio.rows,
      studio.wallpaper.cx, studio.wallpaper.cy, studio.wallpaper.zoom, studio.wallpaper.dim,
      studio.icons.length, view, select, battery, rgb565, wasm, loaded, canvas, tick,
      studio.footerOpacity, studio.gridStyle, studio.gridIconOffsetY, studio.gridUppercase,
      studio.tiles.tile?.url, JSON.stringify(studio.gridLabels),
      hub.activities.length, hub.devices.length,
    ];
    const t = setTimeout(draw, 80);
    return () => clearTimeout(t);
  });
</script>

<div class="panel preview">
  <canvas bind:this={canvas} width={SCREEN_W} height={SCREEN_H} aria-label="Vorschau des Fernbedienungs-Displays"></canvas>

  <div class="views">
    {#each VIEWS as v (v.id)}
      <button
        class:active={view === v.id}
        onclick={() => {
          view = v.id;
          select = 0;
        }}
      >
        {v.label}
      </button>
    {/each}
  </div>

  <label class="field">
    <span>Ausgewählter Eintrag: {Math.min(select, maxSelect) + 1}</span>
    <input type="range" min="0" max={maxSelect} bind:value={select} />
  </label>
  <label class="field">
    <span>Akku: {battery} %</span>
    <input type="range" min="0" max="100" bind:value={battery} />
  </label>
  <label class="check small">
    <input type="checkbox" bind:checked={rgb565} /> 16-Bit-Display (RGB565) simulieren
  </label>

  {#if !loaded}
    <p class="muted small">Renderer wird geladen …</p>
  {:else if wasm}
    <p class="ok small">Firmware-Renderer (WebAssembly)</p>
  {:else}
    <p class="warn small">
      Näherung: <code>remote_render.wasm</code> nicht gefunden. Lege es nach <code>public/wasm/</code> (siehe README), dann
      zeichnet die Firmware selbst.
    </p>
  {/if}
  {#if error}<p class="problem small">{error}</p>{/if}
</div>

<style>
  .preview {
    padding: 12px;
  }

  canvas {
    display: block;
    width: 240px;
    height: 320px;
    margin: 0 auto 10px;
    border-radius: 10px;
    background: #000;
  }

  .views {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 10px;
  }

  .views button {
    padding: 3px 8px;
    font-size: 12px;
  }

  .views button.active {
    border-color: var(--accent);
    font-weight: 600;
  }

  .check {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 6px 0 8px;
    cursor: pointer;
  }

  code {
    font-size: 11px;
  }
</style>
