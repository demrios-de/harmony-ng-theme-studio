<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { buildHubTarGz, buildZip, sanitizePluginId } from '../lib/zip';
  import { getMessages, formatMsg } from '../lib/i18n';

  let { locale = 'de' }: { locale?: string } = $props();
  const m = $derived(getMessages(locale));

  let busy = $state(false);
  let busyTar = $state(false);
  let message = $state('');
  let failed = $state(false);

  let pluginId = $state(sanitizePluginId(studio.dir) || 'my-theme');
  let pluginVersion = $state('1.0.0');
  let includePreview = $state(true);

  const kb = (n: number) => {
    const s = (n / 1024).toFixed(1);
    return locale === 'en' ? s : s.replace('.', ',');
  };

  async function capturePreviewPng(): Promise<Uint8Array | null> {
    if (!includePreview) return null;
    const canvas = document.querySelector<HTMLCanvasElement>('.preview canvas');
    if (!canvas) return null;
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return null;
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function downloadZip(): Promise<void> {
    busy = true;
    message = '';
    failed = false;
    try {
      const blob = await buildZip(studio.dir, studio.files);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${studio.dir}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      message = `${studio.dir}.zip`;
    } catch (e) {
      failed = true;
      message = e instanceof Error ? e.message : String(e);
    } finally {
      busy = false;
    }
  }

  async function downloadHubTarGz(): Promise<void> {
    busyTar = true;
    message = '';
    failed = false;
    try {
      const previewPng = await capturePreviewPng();
      const { blob, size } = await buildHubTarGz({
        id: pluginId.trim(),
        name: studio.label,
        version: pluginVersion.trim(),
        files: studio.files,
        previewPng,
      });
      const filename = `${pluginId.trim()}-${pluginVersion.trim()}.tar.gz`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      message = formatMsg(m.exportTab.packedOk, { file: filename, kb: kb(size) });
    } catch (e) {
      failed = true;
      message = e instanceof Error ? e.message : String(e);
    } finally {
      busyTar = false;
    }
  }

  async function importFile(file: File | undefined): Promise<void> {
    if (!file) return;
    message = '';
    failed = false;
    try {
      await studio.importTheme(file);
      pluginId = sanitizePluginId(studio.dir) || 'my-theme';
      message = formatMsg(m.exportTab.importedOk, { name: studio.label });
    } catch (e) {
      failed = true;
      message = e instanceof Error ? e.message : String(e);
    }
  }
</script>

<h2>{m.exportTab.heading}</h2>

{#if studio.problems.length}
  <div class="problem">
    <ul>{#each studio.problems as p (p)}<li>{p}</li>{/each}</ul>
  </div>
{/if}

<h3>1. {m.exportTab.usbHeading}</h3>
<p class="muted small">{formatMsg(m.exportTab.usbHint, { dir: studio.dir })}</p>
<div class="row">
  <button class="primary" disabled={busy || studio.problems.length > 0} onclick={downloadZip}>
    {busy ? m.exportTab.zipping : `${m.exportTab.downloadZip} (${studio.dir}.zip)`}
  </button>
  <label class="pick">
    {m.exportTab.importHeading} ({m.exportTab.pickZip})
    <input type="file" accept=".zip,application/zip" hidden onchange={(e) => importFile(e.currentTarget.files?.[0])} />
  </label>
</div>

<h3>2. {m.exportTab.hubPkgHeading}</h3>
<p class="muted small">{m.exportTab.hubPkgHint}</p>

<div class="hub-pkg-opts">
  <label class="field">
    <span>{m.exportTab.pkgId}</span>
    <input type="text" bind:value={pluginId} maxlength="16" spellcheck="false" placeholder="my-theme" />
  </label>
  <label class="field">
    <span>{m.exportTab.pkgVersion}</span>
    <input type="text" bind:value={pluginVersion} maxlength="11" spellcheck="false" placeholder="1.0.0" />
  </label>
</div>
<label class="check small">
  <input type="checkbox" bind:checked={includePreview} /> {m.exportTab.includePreview}
</label>
<div class="row" style="margin-top:8px">
  <button class="primary" disabled={busyTar || studio.problems.length > 0} onclick={downloadHubTarGz}>
    {busyTar ? m.exportTab.packing : `${m.exportTab.packTarGz} (${pluginId || 'theme'}-${pluginVersion || '1.0.0'}.tar.gz)`}
  </button>
</div>

{#if message}<p class:problem={failed} class:ok={!failed} class="small">{message}</p>{/if}

<h3>{locale === 'en' ? 'Contents' : 'Inhalt'}</h3>
<ul class="files">
  {#each studio.files as f (f.path)}
    <li><code>{studio.dir}/{f.path}</code> <span class="muted small">{kb(f.data.length)} KB</span></li>
  {/each}
  <li><code>manifest.json</code> <span class="muted small">{locale === 'en' ? 'in .tar.gz Hub package only' : 'nur im .tar.gz-Hub-Paket'}</span></li>
  <li><code>install_theme.sh</code>, <code>install_theme.ps1</code> <span class="muted small">{locale === 'en' ? 'in .zip package only' : 'nur im .zip-Paket'}</span></li>
</ul>

<h3>{locale === 'en' ? 'Install via USB' : 'Installation per USB'}</h3>
<pre>scp -O -r ./{studio.dir}/* root@192.168.2.1:/data/themes/{studio.dir}/</pre>

<details>
  <summary>{locale === 'en' ? 'View theme.json' : 'theme.json ansehen'}</summary>
  <pre>{studio.themeJson}</pre>
</details>

<style>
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

  .hub-pkg-opts {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }

  .hub-pkg-opts .field {
    margin: 0;
  }

  .check {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }

  .files {
    margin: 0;
    padding-left: 18px;
  }

  pre {
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 8px 10px;
    overflow: auto;
    font-size: 12px;
  }

  code {
    font-size: 12px;
  }

  summary {
    cursor: pointer;
    margin: 12px 0 6px;
  }
</style>
