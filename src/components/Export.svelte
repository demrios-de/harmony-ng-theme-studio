<script lang="ts">
  import { studio } from '../lib/store.svelte';
  import { buildZip } from '../lib/zip';

  let busy = $state(false);
  let message = $state('');
  let failed = $state(false);

  async function download(): Promise<void> {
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
      message = `${studio.dir}.zip erstellt.`;
    } catch (e) {
      failed = true;
      message = e instanceof Error ? e.message : String(e);
    } finally {
      busy = false;
    }
  }

  async function importFile(file: File | undefined): Promise<void> {
    if (!file) return;
    message = '';
    failed = false;
    try {
      await studio.importTheme(file);
      message = `„${studio.label}“ importiert.`;
    } catch (e) {
      failed = true;
      message = e instanceof Error ? e.message : String(e);
    }
  }

  const kb = (n: number) => (n / 1024).toFixed(1).replace('.', ',');
</script>

<h2>Export</h2>
{#if studio.problems.length}
  <div class="problem">
    <p>Vor dem Export bitte korrigieren (Tab „Layout“):</p>
    <ul>{#each studio.problems as p (p)}<li>{p}</li>{/each}</ul>
  </div>
{/if}

<div class="row">
  <button class="primary" disabled={busy || studio.problems.length > 0} onclick={download}>
    {busy ? 'Erstelle …' : `${studio.dir}.zip herunterladen`}
  </button>
  <label class="pick">
    Theme-ZIP importieren
    <input type="file" accept=".zip,application/zip" hidden onchange={(e) => importFile(e.currentTarget.files?.[0])} />
  </label>
</div>
{#if message}<p class:problem={failed} class="small">{message}</p>{/if}

<h3>Inhalt</h3>
<ul class="files">
  {#each studio.files as f (f.path)}
    <li><code>{studio.dir}/{f.path}</code> <span class="muted small">{kb(f.data.length)} KB</span></li>
  {/each}
  <li><code>install_theme.sh</code>, <code>install_theme.ps1</code> <span class="muted small">neben dem Ordner</span></li>
</ul>

<h3>Installation</h3>
<p class="small">
  Das Archiv enthält den Theme-Ordner und zwei Skripte, die ihn nach <code>/data/themes/{studio.dir}</code> der
  Fernbedienung kopieren:
</p>
<pre>./install_theme.sh &lt;ADRESSE-DER-FERNBEDIENUNG&gt;</pre>
<p class="muted small">
  Die Skripte folgen dem Muster aus <code>tools/remote_render/README.md</code> (SSH als <code>root</code>, Busybox-tar) und
  sind noch nicht an echter Hardware geprüft. Danach das Theme in den Einstellungen der Fernbedienung auswählen.
</p>

<details>
  <summary>theme.json ansehen</summary>
  <pre>{studio.themeJson}</pre>
</details>

<style>
  .pick {
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 6px 12px;
    cursor: pointer;
  }

  .pick:hover {
    border-color: var(--accent);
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
