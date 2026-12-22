# Harmony-NG Theme Studio

**Firmware Project:** [Harmony-NG/harmony-ng](https://github.com/Harmony-NG/harmony-ng)  
**Sprache / Language:** [Deutsch](#deutsch) | [English](#english)


---

<a id="deutsch"></a>
## 🇩🇪 Deutsch

Ein browserbasierter Theme-Editor für die **Harmony-NG**-Touchscreen-Fernbedienung (Harmony 950 / Harmony Elite).  
Farben, Hintergrundbilder, Textur-Kacheln, Aktions- und Geräte-Icons sowie Layout-Optionen lassen sich direkt im Browser gestalten, in der Live-Vorschau prüfen und als fertiges Theme-Paket inklusive Installationsskript exportieren.

🌐 Live-Demo: [https://demrios-de.github.io/harmony-ng-theme-studio/](https://demrios-de.github.io/harmony-ng-theme-studio/)

### Voraussetzungen (Firmware-Version)
* Für die neuen Theme-Funktionen (Textur-Kacheln, breite Logos, Pro-Aktion-/Geräte-Artwork, `footer_opacity`, `large_text` und *Symbolvorrang*) wird auf Hub und Fernbedienung **Harmony-NG ab Nightly-Build `4.0.1.41`** bzw. voraussichtlich ab dem kommenden offiziellen Release **`v4.1.0`** benötigt.

### Funktionen
* **Farben & Varianten:** Alle 22 Farbrollen bearbeiten, bestehende Theme-ZIPs verlustfrei importieren und wieder exportieren (unbekannte Schlüssel sowie Teil-Varianten wie `aurora` bleiben vollständig erhalten).
* **Wallpaper & Textur-Kacheln (`grid_style: "textured"`):**
  * Hintergrundbild (`240 × 320 px`) mit Zuschnitt und Kontrast-Anpassung.
  * Eigene Kachelgrafiken (`grid/tile.png` und `grid/tile_active_overlay.png`, `112 × 86 px` mit PNG-Transparenz).
  * Vertikaler Icon-Versatz (`grid_icon_offset_y`, `0–12 px`), breite Logos (`grid_wide_icons`, `58 × 44 px`), eigene Kachel-Beschriftungen (`grid_labels`), Großschreibung (`grid_uppercase`) und dunkle Konturen (`grid_art_outline`).
* **Icons & Pro-Element-Artwork:**
  * Stichwort-Icons (`icons/<keyword>.png`) sowie hochauflösende Einzelgrafiken für bestimmte Aktionen (`activities/<id>.png`) und Geräte (`devices/<id>.png`), exakt skaliert auf die Firmware-Zielmaße (`44 × 44 px` bzw. `58 × 44 px`).
* **Hub-Konfiguration & ID-Auswahl:**
  * Aktionen und Geräte lassen sich per **JSON-Upload** (`harmony_config.json` / `remote_rf_config.json`) oder im lokalen Betrieb direkt über die **Hub-IP (`:8089`)** laden, sodass IDs bequem per Dropdown ausgewählt werden können.
* **Layout & Speicher-Budget:**
  * Steuerung für `footer_opacity` (`0–100`), `large_text` und `glass_controls` sowie Echtzeit-Anzeige des Flash-Speicherbedarfs.
* **Live-Vorschau:**
  * Nutzt den kompilierten WebAssembly-Renderer (`remote_render.wasm`) für eine pixelgenaue Vorschau aller Fernbedienungs-Ansichten (mit automatischem HTML5-Canvas-Fallback für die Startansicht, falls keine `.wasm`-Dateien hinterlegt sind).


Theme auf der Fernbedienung installieren

1. Exportiere dein Theme im Tab Export als .zip-Archiv und entpacke es (z. B. nach mein_theme/).
2. Verbinde deine Harmony-Fernbedienung per Micro-USB mit dem PC (192.168.2.1) und installiere das Theme entweder über das mitgelieferte PowerShell-Skript install_theme.ps1 (falls Windows Smart App Control das Skript blockiert, stattdessen Get-Content .\install_theme.ps1 -Raw | Invoke-Expression ausführen) oder direkt im Terminal:
	• Per klassischem scp -O (entpackten Theme-Ordner kopieren; -O wird benötigt, da Dropbear kein SFTP unterstützt)
```bash
ssh root@192.168.2.1 "mkdir -p /data/themes/mein_theme"
scp -O -r ./mein_theme/* root@192.168.2.1:/data/themes/mein_theme/
```
• Oder per tar über SSH (in einem Schritt)
```bash
tar -cf - -C ./mein_theme . | ssh root@192.168.2.1 "mkdir -p /data/themes/mein_theme && tar -xf - -C /data/themes/mein_theme && sync"
```
3. Öffne auf der Fernbedienung Einstellungen → Display → Designs, wähle dein Design aus und stelle Symbolvorrang auf Design, damit eigene activities/<id>.png- und devices/<id>.png-Grafiken verwendet werden.

### Lokal starten (Entwicklung)
```bash
npm install
npm run dev
```
*(Optional)* Für die vollständige WebAssembly-Vorschau in der lokalen Entwicklungsumgebung die aus `harmony-ng` kompilierten Dateien `remote_render.wasm`, `remote_render.js` und `remote_preview.js` nach `public/wasm/` kopieren (`tools/remote_render/build.sh --wasm public/wasm`). Beim Deploy über GitHub Pages werden diese Dateien automatisch gebaut.

### Theme-Galerie & Community-Themes
* Im Tab **Galerie** lassen sich alle offiziellen Themes aus [`Harmony-NG/harmony-ng-remote-plugins`](https://github.com) (*Aurora, Dusk, Tide, Signature Glass* usw.) sowie öffentliche Community-Themes (GitHub-Topic `harmony-ng-theme`) direkt im Browser durchsuchen, als `240×320`-Vorschau betrachten und mit einem Klick ins Studio laden.
* Du kannst außerdem jedes beliebige öffentliche Theme-Repository direkt über `benutzer/repo` oder dessen GitHub-URL laden.
* Möchtest du dein eigenes Theme teilen? Veröffentliche deinen Theme-Ordner (ausschließlich mit selbst erstellten oder freien Grafiken) in einem öffentlichen GitHub-Repository und füge dort das Topic **`harmony-ng-theme`** hinzu – es erscheint automatisch in der Galerie.

### Kabelloser Hub-Upload (`.tar.gz`, ab v4.1.0)
* Im Tab **Export** kannst du neben dem USB-`.zip` auch ein direktes **`.tar.gz`-Paket (inklusive `manifest.json` und `preview.png`, max. 1 MB)** erzeugen und in der Hub-Weboberfläche unter **Einstellungen → Fernbedienungen → Designs und Apps → Install from a file** kabellos per Funk auf deine Fernbedienung übertragen.

### Datenschutz
* Dieses Projekt arbeitet vollständig lokal im Browser ohne Werbung, Tracking oder eigene Server. Details zur technisch bedingten Verarbeitung durch GitHub Pages / GitHub API findest du unter [PRIVACY.md](PRIVACY.md).


### Neue Sprache hinzufügen
Die Oberfläche ist mehrsprachig über TypeScript-Sprachdateien in **`src/lib/i18n/`** aufgebaut:
1. Kopiere **`src/lib/i18n/en.ts`** (oder **`de.ts`**) zu einer neuen Datei mit dem zweistelligen Sprachcode, z. B. **`src/lib/i18n/fr.ts`**.
2. Übersetze alle Texte im exportierten Wörterbuch-Objekt (TypeScript prüft automatisch anhand des Typs `Translations` aus `en.ts`, dass kein Schlüssel fehlt).
3. Registriere die neue Sprache in **`src/lib/i18n/index.ts`** (Import hinzufügen, im `dictionaries`-Objekt eintragen und in der Sprachauswahl `LANGUAGES` mit Code und Anzeigenamen ergänzen).

---

<a id="english"></a>
## 🇺🇸 English

A browser-based theme studio for the **Harmony-NG** touchscreen remote (Harmony 950 / Harmony Elite).  
Customise colours, wallpapers, textured activity tiles, per-item artwork, and layout options directly in your browser, inspect them in a live preview, and export a ready-to-install theme package with an installer script.

🌐 Live Demo: https://demrios-de.github.io/harmony-ng-theme-studio/

### Requirements (Firmware Version)
* The extended theme features (textured tiles, wide logos, per-activity/device artwork, `footer_opacity`, `large_text`, and *Icon priority*) require **Harmony-NG Nightly build `4.0.1.41` or later**, or the upcoming official **`v4.1.0`** release on both Hub and remote.

### Features
* **Colours & Variants:** Edit all 22 palette roles, import existing theme ZIPs losslessly, and re-export them without losing unknown keys or partial variant inheritance (such as `aurora`).
* **Wallpapers & Textured Tiles (`grid_style: "textured"`):**
  * Custom background wallpapers (`240 × 320 px`) with cropping and contrast controls.
  * Custom tile artwork (`grid/tile.png` and `grid/tile_active_overlay.png`, `112 × 86 px` PNG with transparency).
  * Vertical icon offset (`grid_icon_offset_y`, `0–12 px`), wide logos (`grid_wide_icons`, `58 × 44 px`), custom tile labels (`grid_labels`), uppercase labels (`grid_uppercase`), and dark art outlines (`grid_art_outline`).
* **Icons & Per-Item Artwork:**
  * Keyword icons (`icons/<keyword>.png`) plus per-activity (`activities/<id>.png`) and per-device (`devices/<id>.png`) artwork scaled to the exact firmware dimensions (`44 × 44 px` or `58 × 44 px`).
* **Hub Configuration & ID Picker:**
  * Load activities and devices via **JSON file upload** (`harmony_config.json` / `remote_rf_config.json`) or directly from your **Hub IP (`:8089`)** when running locally on `localhost` to pick IDs from a dropdown.
* **Layout & Flash Budget:**
  * Configure `footer_opacity` (`0–100`), `large_text`, and `glass_controls` with a live flash storage estimate.
* **Live Preview:**
  * Uses the compiled WebAssembly renderer (`remote_render.wasm`) for pixel-accurate previews of all remote screens (with an automatic HTML5 canvas fallback for the Home screen when `.wasm` binaries are not present).


Installing a Theme on the Remote

1. Export your theme as a .zip archive from the Export tab and extract it (e.g. to my_theme/).
2. Connect your Harmony remote to your PC over USB (192.168.2.1) and install it using either the included install_theme.ps1 script (if Windows Smart App Control blocks the script, run Get-Content .\install_theme.ps1 -Raw | Invoke-Expression instead) or directly from your terminal:
	• Using legacy scp -O (copy extracted theme folder; -O is required because Dropbear does not support SFTP)
```bash
ssh root@192.168.2.1 "mkdir -p /data/themes/my_theme"
scp -O -r ./my_theme/* root@192.168.2.1:/data/themes/my_theme/
```
• Or streaming via tar over SSH
```bash
tar -cf - -C ./my_theme . | ssh root@192.168.2.1 "mkdir -p /data/themes/my_theme && tar -xf - -C /data/themes/my_theme && sync"
```
3. On the remote, open Settings → Display → Themes, select your theme, and set Icon priority to Theme so custom activities/<id>.png and devices/<id>.png artwork is used.

### Local Development
```bash
npm install
npm run dev
```
*(Optional)* To enable the full WebAssembly preview locally, build `remote_render.wasm`, `remote_render.js`, and `remote_preview.js` from `harmony-ng` into `public/wasm/` (`tools/remote_render/build.sh --wasm public/wasm`). GitHub Pages builds these files automatically during deployment.

### Theme Gallery & Community Themes
* The **Gallery** tab lets you browse, preview (`240×320`), and 1-click import official themes from [`Harmony-NG/harmony-ng-remote-plugins`](https://github.com) (*Aurora, Dusk, Tide, Signature Glass*, etc.) as well as public community repositories tagged with `harmony-ng-theme`.
* You can also load any public theme repository directly by entering `owner/repo` or its GitHub URL.
* Want to share your own theme? Publish your theme folder (using self-created or freely licensed assets only) in a public GitHub repository and add the **`harmony-ng-theme`** topic — it will appear in the gallery automatically.

### Wireless Hub Upload (`.tar.gz`, v4.1.0+)
* Alongside the USB `.zip`, the **Export** tab generates a ready-to-upload **`.tar.gz` remote package (including `manifest.json` and `preview.png`, ≤ 1 MB)** for wireless installation via the Hub web UI under **Settings → Remotes → Themes and apps → Install from a file**.

### Privacy
* This project runs locally in your browser without ads, tracking, or developer-operated servers. For details on connections to GitHub Pages and the GitHub API, see [PRIVACY.md](PRIVACY.md).


### Adding a New Language
The UI localisation lives in **`src/lib/i18n/`**:
1. Copy **`src/lib/i18n/en.ts`** (or **`de.ts`**) to a new file named after the two-letter language code, e.g. **`src/lib/i18n/fr.ts`**.
2. Translate all strings in the exported dictionary object (TypeScript enforces type safety against `en.ts` so no keys are missed).
3. Register the new language in **`src/lib/i18n/index.ts`** (import the file, add it to the `dictionaries` map, and add its code and display label to `LANGUAGES`).

## Licence
MIT — see [LICENSE](LICENSE).
