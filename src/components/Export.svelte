<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { buildHubTarGz, buildZip, importZip, sanitizePluginId, validatePluginPackage } from '../lib/zip';
  import { getMessages, formatMsg } from '../lib/i18n';

  let { locale = 'de' }: { locale?: string } = $props();
  const m = $derived(getMessages(locale));

  let busy = $state<'none' | 'zip' | 'targz' | 'import'>('none');
  let status = $state('');
  let failed = $state(false);

  let pkgId = $state(sanitizePluginId(studio.dir) || 'my-theme');
  let pkgVersion = $state('1.0.0');
  let includePreview = $state(true);

  const kb = (n: number) => {
    const s = (n / 1024).toFixed(1);
    return locale === 'en' ? s : s.replace('.', ',');
  };

  function triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function download(): Promise<void> {
    busy = 'zip';
    failed = false;
    status = '';
    try {
      const files = await studio.collectFiles();
      const blob = await buildZip(studio.dir, files);
      triggerDownload(blob, `${studio.dir}_theme.zip`);
    } catch (e) {
      failed = true;
      status = e instanceof Error ? e.message : String(e);
    } finally {
      busy = 'none';
    }
  }

  async function downloadHubTarGz(): Promise<void> {
    busy = 'targz';
    failed = false;
    status = '';
    try {
      const cleanId = sanitizePluginId(pkgId);
      pkgId = cleanId;
      const files = await studio.collectFiles();
      let previewPng: Uint8Array | null = null;
      if (includePreview) {
        const previewCanvas = document.querySelector<HTMLCanvasElement>('.screen canvas');
        if (previewCanvas) {
          const blob = await new Promise<Blob | null>((resolve) => previewCanvas.toBlob(resolve, 'image/png'));
          if (blob) previewPng = new Uint8Array(await blob.arrayBuffer());
        }
      }
      const { blob, size } = await buildHubTarGz({
        id: cleanId,
        name: studio.label,
        version: pkgVersion,
        files,
        previewPng,
      });
      const filename = `${cleanId}-v${pkgVersion.trim()}.tar.gz`;
      triggerDownload(blob, filename);
      status = formatMsg(m.exportTab.packedOk, { file: filename, kb: kb(size) });
    } catch (e) {
      failed = true;
      status = e instanceof Error ? e.message : String(e);
    } finally {
      busy = 'none';
    }
  }

  async function onPick(e: Event): Promise<void> {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    (e.currentTarget as HTMLInputElement).value = '';
    if (!file) return;
    busy = 'import';
    failed = false;
    status = '';
    try {
      const imported = await importZip(file);
      await studio.loadImported(imported);
      pkgId = sanitizePluginId(imported.dir) || 'my-theme';
      status = formatMsg(m.exportTab.importedOk, { name: studio.label });
    } catch (err) {
      failed = true;
      status = err instanceof Error ? err.message : String(err);
    } finally {
      busy = 'none';
    }
  }

  const pkgPreviewErrors = $derived(
    validatePluginPackage(sanitizePluginId(pkgId), studio.label, pkgVersion, []),
  );
</script>

<h2>{m.exportTab.heading}</h2>

<h3>{m.exportTab.hubPkgHeading}</h3>
<p class="muted small">{m.exportTab.hubPkgHint}</p>

<div class="row">
  <label class="field">
    <span>{m.exportTab.pkgId}</span>
    <input type="text" bind:value={pkgId} maxlength="16" spellcheck="false" />
  </label>
  <label class="field">
    <span>{m.exportTab.pkgVersion}</span>
    <input type="text" bind:value={pkgVersion} maxlength="11" spellcheck="false" />
  </label>
</div>

<label class="check">
  <input type="checkbox" bind:checked={includePreview} />
  {m.exportTab.includePreview}
</label>

{#each pkgPreviewErrors as err (err)}
  <p class="problem small">{err}</p>
{/each}

<button
  class="primary"
  disabled={!studio.valid || pkgPreviewErrors.length > 0 || busy !== 'none'}
  onclick={downloadHubTarGz}
>
  {busy === 'targz' ? m.exportTab.packing : m.exportTab.packTarGz}
</button>

<h3>{m.exportTab.usbHeading}</h3>
<p class="muted small">{formatMsg(m.exportTab.usbHint, { dir: studio.dir })}</p>

{#each studio.problems as p (p)}
  <p class="problem small">{p}</p>
{/each}

<button disabled={!studio.valid || busy !== 'none'} onclick={download}>
  {busy === 'zip' ? m.exportTab.zipping : m.exportTab.downloadZip}
</button>

<h3>{m.exportTab.importHeading}</h3>
<p class="muted small">{m.exportTab.importHint}</p>
<label class="pick">
  {busy === 'import' ? m.exportTab.importing : m.exportTab.pickZip}
  <input type="file" accept=".zip,application/zip" hidden disabled={busy !== 'none'} onchange={onPick} />
</label>

{#if status}<p class:problem={failed} class:ok={!failed} class="small">{status}</p>{/if}

<style>
  .check {
    display: block;
    margin-bottom: 10px;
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
