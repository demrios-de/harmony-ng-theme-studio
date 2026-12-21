<script lang="ts">
  import { onMount } from 'svelte';
  import { studio } from '../lib/store.svelte';
  import { loadWasm, renderMock, renderWasm, VIEWS, SCREEN_H, SCREEN_W, type View, type WasmBackend } from '../lib/preview';

  let canvas = $state<HTMLCanvasElement>();
  let wasm = $state<WasmBackend | null>(null);
  let loaded = $state(false);
  let view = $state<View>('activities');
  let select = $state(0);
  let battery = $state(80);
  let error = $state('');
  let tick = $state(0); // bumped when an icon image finishes loading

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

  /** the tile image, when the theme uses the textured grid */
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

  onMount(async () => {
    wasm = await loadWasm();
    loaded = true;
  });

  function draw(): void {
    if (!canvas) return;
    try {
      if (wasm) {
        // The name only labels the folder inside the renderer, so a fixed one avoids invalid names
        renderWasm(wasm, canvas, 'studio-preview', studio.files, { view, select, battery });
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
          { view, select, battery },
        );
      }
      error = '';
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  $effect(() => {
    // Everything the picture depends on is read here; the drawing itself runs untracked
    void [
      studio.files, studio.palette, studio.layout, studio.navigation, studio.rows,
      studio.wallpaper.cx, studio.wallpaper.cy, studio.wallpaper.zoom, studio.wallpaper.dim,
      studio.icons.length, view, select, battery, wasm, loaded, canvas, tick,
      studio.footerOpacity, studio.gridStyle, studio.gridIconOffsetY, studio.gridUppercase,
      studio.tiles.tile?.url, JSON.stringify(studio.gridLabels),
    ];
    const t = setTimeout(draw, 80);
    return () => clearTimeout(t);
  });
</script>

<div class="panel preview">
  <canvas bind:this={canvas} width={SCREEN_W} height={SCREEN_H} aria-label="Vorschau des Fernbedienungs-Displays"></canvas>

  <div class="views">
    {#each VIEWS as v (v.id)}
      <button class:active={view === v.id} onclick={() => (view = v.id)}>{v.label}</button>
    {/each}
  </div>

  <label class="field">
    <span>Ausgewählter Eintrag: {select + 1}</span>
    <input type="range" min="0" max="3" bind:value={select} />
  </label>
  <label class="field">
    <span>Akku: {battery} %</span>
    <input type="range" min="0" max="100" bind:value={battery} />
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

  code {
    font-size: 11px;
  }
</style>
