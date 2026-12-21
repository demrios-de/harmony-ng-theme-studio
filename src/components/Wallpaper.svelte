<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { cropRect, drawWallpaperPreview, sourceSize, WALLPAPER_H, WALLPAPER_W } from '../lib/image';

  let canvas = $state<HTMLCanvasElement>();
  let drag: { x: number; y: number } | null = null;
  let error = $state('');
  let over = $state(false);

  const w = studio.wallpaper;

  $effect(() => {
    void [w.source, w.cx, w.cy, w.zoom, w.dim];
    if (canvas && w.source) drawWallpaperPreview(canvas, w.source, { cx: w.cx, cy: w.cy, zoom: w.zoom }, w.dim);
  });

  async function load(file: File | undefined): Promise<void> {
    if (!file) return;
    error = '';
    try {
      await studio.setWallpaperSource(file);
    } catch {
      error = 'Das Bild konnte nicht gelesen werden.';
    }
  }

  function onPointerDown(e: PointerEvent): void {
    if (!w.source) return;
    drag = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent): void {
    if (!drag || !w.source) return;
    const { w: sw, h: sh } = sourceSize(w.source);
    const r = cropRect(sw, sh, { cx: w.cx, cy: w.cy, zoom: w.zoom });
    // one screen pixel of the 240x320 frame is r.w / 240 source pixels
    w.cx = Math.min(1, Math.max(0, w.cx - ((e.clientX - drag.x) * (r.w / WALLPAPER_W)) / sw));
    w.cy = Math.min(1, Math.max(0, w.cy - ((e.clientY - drag.y) * (r.h / WALLPAPER_H)) / sh));
    drag = { x: e.clientX, y: e.clientY };
    studio.scheduleWallpaper();
  }

  const kb = (n: number) => (n / 1024).toFixed(1).replace('.', ',');
</script>

<h2>Wallpaper</h2>
<p class="muted small">
  Die Fernbedienung lädt nur Bilder mit genau {WALLPAPER_W}×{WALLPAPER_H} Pixeln. Ziehe den Ausschnitt mit der Maus
  zurecht; beim Export wird er mit Lanczos skaliert.
</p>

<div class="layout">
  <div>
    {#if w.source}
      <canvas
        bind:this={canvas}
        width={WALLPAPER_W}
        height={WALLPAPER_H}
        onpointerdown={onPointerDown}
        onpointermove={onPointerMove}
        onpointerup={() => (drag = null)}
        onpointercancel={() => (drag = null)}
        aria-label="Bildausschnitt, mit der Maus verschiebbar"
      ></canvas>
    {:else}
      <div
        class="drop"
        class:over
        role="presentation"
        ondragover={(e) => { e.preventDefault(); over = true; }}
        ondragleave={() => (over = false)}
        ondrop={(e) => { e.preventDefault(); over = false; load(e.dataTransfer?.files[0]); }}
      >
        <p>Bild hierher ziehen</p>
        <label class="pick">
          oder Datei wählen
          <input type="file" accept="image/*" hidden onchange={(e) => load(e.currentTarget.files?.[0])} />
        </label>
      </div>
    {/if}
  </div>

  <div class="controls">
    {#if w.source}
      <label class="field">
        <span>Zoom: {w.zoom.toFixed(2).replace('.', ',')}×</span>
        <input type="range" min="1" max="4" step="0.01" bind:value={w.zoom} oninput={() => studio.scheduleWallpaper()} />
      </label>
      <label class="field">
        <span>Abdunkeln: {Math.round(w.dim * 100)} %</span>
        <input type="range" min="0" max="0.8" step="0.01" bind:value={w.dim} oninput={() => studio.scheduleWallpaper()} />
      </label>
      <label class="check">
        <input type="checkbox" bind:checked={w.dither} onchange={() => studio.scheduleWallpaper()} />
        Dithering für das 16-Bit-Display
      </label>
      <p class="muted small">
        Das Display zeigt 65 536 Farben (RGB565). Dithering verhindert sichtbare Streifen in Farbverläufen.
      </p>
      <p class="small">
        {#if w.busy}Wird berechnet …{:else if w.png}wallpaper.png: {kb(w.png.length)} KB{/if}
      </p>
      <div class="row">
        <label class="pick">
          Anderes Bild
          <input type="file" accept="image/*" hidden onchange={(e) => load(e.currentTarget.files?.[0])} />
        </label>
        <button onclick={() => studio.clearWallpaper()}>Wallpaper entfernen</button>
      </div>
    {:else if w.png}
      <p class="small">Das importierte Wallpaper ({kb(w.png.length)} KB) bleibt unverändert. Ein neues Bild ersetzt es.</p>
      <div class="row">
        <label class="pick">
          Neues Bild
          <input type="file" accept="image/*" hidden onchange={(e) => load(e.currentTarget.files?.[0])} />
        </label>
        <button onclick={() => studio.clearWallpaper()}>Wallpaper entfernen</button>
      </div>
    {:else}
      <p class="muted small">Ohne Wallpaper füllt die Fernbedienung den Hintergrund mit der Farbe „Hintergrund“ (<code>wallpaper: "none"</code>).</p>
    {/if}
    {#if error}<p class="problem small">{error}</p>{/if}
  </div>
</div>

<style>
  .layout {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
    align-items: flex-start;
  }

  canvas {
    display: block;
    width: 240px;
    height: 320px;
    border-radius: 10px;
    background: #000;
    cursor: grab;
    touch-action: none;
  }

  canvas:active {
    cursor: grabbing;
  }

  .drop {
    width: 240px;
    height: 320px;
    border: 2px dashed var(--line);
    border-radius: 10px;
    display: grid;
    place-content: center;
    text-align: center;
    color: var(--muted);
  }

  .drop.over {
    border-color: var(--accent);
  }

  .controls {
    flex: 1;
    min-width: 220px;
    max-width: 360px;
  }

  .check {
    display: block;
    margin-bottom: 6px;
  }

  .pick {
    display: inline-block;
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 6px 12px;
    cursor: pointer;
  }

  .pick:hover {
    border-color: var(--accent);
  }
</style>
