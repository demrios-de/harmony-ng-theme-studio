# Harmony-NG Theme Studio

**Firmware Project:** [Harmony-NG/harmony-ng](https://github.com/Harmony-NG/harmony-ng)  
**Sprache / Language:** [Deutsch](#deutsch) | [English](#english)


---

<a id="deutsch"></a>
## 🇩🇪 Deutsch

Ein Theme-Editor für die **Harmony-NG**-Touchscreen-Fernbedienung (Harmony 950 / Harmony Elite) – als Web-App sowie als **Tauri-Desktop-Anwendung** (`.exe` / Installer).  
Farben, Hintergrundbilder, Textur-Kacheln, Aktions- und Geräte-Icons sowie Layout-Optionen lassen sich direkt gestalten, in der Live-Vorschau prüfen und als fertiges Theme-Paket inklusive Installationsskript exportieren.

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
* **Hub-Konfiguration, Zugriffstoken & ID-Auswahl:**
  * Aktionen und Geräte lassen sich per **JSON-Upload** (`harmony_config.json` / `remote_rf_config.json`) oder direkt über die **Hub-IP (`:8089`, Standard-Demo: `192.168.1.100:8089`)** abrufen (`/api/activities` und `/api/devices`; `/api/config` wird auf Harmony-NG nicht verwendet bzw. liefert `404`), sodass IDs bequem per Dropdown ausgewählt werden können.
  * Bei aktivierter Hub-Authentifizierung wird ein **Zugriffstoken** (z. B. `pat_...`) als `Authorization: Bearer <token>` gesendet (Basic Auth wird nicht mehr als Fallback genutzt).
  * In der Tauri-Desktop-App laufen Hub-Anfragen über das Rust-Backend (`fetch_hub_api` mit `reqwest` via `invoke`), damit Cross-Site-/Origin-Prüfungen des Hubs (`Cross-site request refused`) umgangen werden.
  * Persistenz im `localStorage`:
    * `harmony_theme_studio_hub_v1` – zwischengespeicherte Aktivitäten und Geräte
    * `harmony_theme_studio_hub_host_v1` – gespeicherte Hub-IP / Host-Adresse
    * `harmony_theme_studio_hub_token_v1` – gespeichertes Zugriffstoken
* **Layout & Speicher-Budget:**
  * Steuerung für `footer_opacity` (`0–100`), `large_text` und `glass_controls` sowie Echtzeit-Anzeige des Flash-Speicherbedarfs.
* **Live-Vorschau:**
  * Nutzt den kompilierten WebAssembly-Renderer (`remote_render.wasm`) für eine pixelgenaue Vorschau aller Fernbedienungs-Ansichten (mit automatischem HTML5-Canvas-Fallback für die Startansicht, falls keine `.wasm`-Dateien hinterlegt sind).

### Projektstruktur (relevante Dateien)
* `src/App.svelte` – Haupt-UI, Hub-Leiste (Demo-IP, Token-Eingabe/-Löschen, Upload, Abruf), Tab-Navigation.
* `src/lib/hubConfig.ts` – Normalisierung der Hub-URL, Parsing von Aktivitäten/Geräten, `localStorage`-Persistenz und API-Abruf (`invoke('fetch_hub_api')` mit Fallback).
* `src-tauri/src/lib.rs` – Rust-Command `fetch_hub_api` (`reqwest::Client`) und Registrierung im `invoke_handler`.
* `src-tauri/Cargo.toml` – Rust-Abhängigkeiten inklusive `reqwest` (`default-features = false, features = ["json", "rustls-tls"]`) und `serde`.
* `src-tauri/capabilities/default.json` – Tauri-v2-Berechtigungen (`core:default`, `http:default`, `http:allow-fetch` mit URL-Scope).

### Theme auf der Fernbedienung installieren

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

### Lokal starten & Desktop-Build (Tauri)
```bash
npm install
npm run dev
```

Für die installierbare Desktop-Version (`.exe` / Installer unter `src-tauri/target/release/bundle/`):
1. Falls bereits installiert: alte App über **Windows-Einstellungen → Apps** deinstallieren.
2. Neu bauen:
```bash
npx tauri build
```

*(Optional)* Für die vollständige WebAssembly-Vorschau in der lokalen Entwicklungsumgebung die aus `harmony-ng` kompilierten Dateien `remote_render.wasm`, `remote_render.js` und `remote_preview.js` nach `public/wasm/` kopieren (`tools/remote_render/build.sh --wasm public/wasm`). Beim Deploy über GitHub Pages werden diese Dateien automatisch gebaut.

### Troubleshooting (Hub-Abruf)
* **`url not allowed on the configured scope`:** In `src-tauri/capabilities/default.json` den URL-Scope für den Hub (`http://<IP>:8089`, `/*`, `/**`) freigeben und neu bauen.
* **`HTTP_401` (`Unauthorized`):** Zugriffstoken fehlt, ist abgelaufen/widerrufen oder wurde ohne `Authorization: Bearer <token>` gesendet.
* **`HTTP_403` (`Cross-site request refused`):** Tritt bei direkten WebView-Requests auf; wird durch das Rust-Command `fetch_hub_api` in `src-tauri/src/lib.rs` vermieden.

### Theme-Galerie & Community-Themes
* Im Tab **Galerie** lassen sich alle offiziellen Themes aus [`Harmony-NG/harmony-ng-remote-plugins`](https://github.com) (*Aurora, Dusk, Tide, Signature Glass* usw.) sowie öffentliche Community-Themes (GitHub-Topic `harmony-ng-theme`) direkt im Browser durchsuchen, als `240×320`-Vorschau betrachten und mit einem Klick ins Studio laden.
* Du kannst außerdem jedes beliebige öffentliche Theme-Repository direkt über `benutzer/repo` oder dessen GitHub-URL laden.
* Möchtest du dein eigenes Theme teilen? Veröffentliche deinen Theme-Ordner (ausschließlich mit selbst erstellten oder freien Grafiken) in einem öffentlichen GitHub-Repository und füge dort das Topic **`harmony-ng-theme`** hinzu – es erscheint automatisch in der Galerie.

### Kabelloser Hub-Upload (`.tar.gz`, ab v4.1.0)
* Im Tab **Export** kannst du neben dem USB-`.zip` auch ein direktes **`.tar.gz`-Paket (inklusive `manifest.json` und `preview.png`, max. 1 MB)** erzeugen und in der Hub-Weboberfläche unter **Einstellungen → Fernbedienungen → Designs und Apps → Install from a file** kabellos per Funk auf deine Fernbedienung übertragen.

### Datenschutz
* Dieses Projekt arbeitet lokal ohne Werbung, Tracking oder eigene Server. Details zur technisch bedingten Verarbeitung durch GitHub Pages / GitHub API findest du unter [PRIVACY.md](PRIVACY.md).
* **Hinweis zum Zugriffstoken:** Hub-Host/IP und Zugriffstoken werden im `localStorage` des Browsers/WebViews gespeichert (kein Betriebssystem-Schlüsselbund). Vor dem Weitergeben des Geräts oder von Screenshots/Exports ggf. **„Token löschen“** nutzen und Test- oder nicht mehr benötigte Tokens im Hub widerrufen.


### Neue Sprache hinzufügen
Die Oberfläche ist mehrsprachig über TypeScript-Sprachdateien in **`src/lib/i18n/`** aufgebaut:
1. Kopiere **`src/lib/i18n/en.ts`** (oder **`de.ts`**) zu einer neuen Datei mit dem zweistelligen Sprachcode, z. B. **`src/lib/i18n/fr.ts`**.
2. Übersetze alle Texte im exportierten Wörterbuch-Objekt (TypeScript prüft automatisch anhand des Typs `Translations` aus `en.ts`, dass kein Schlüssel fehlt).
3. Registriere die neue Sprache in **`src/lib/i18n/index.ts`** (Import hinzufügen, im `dictionaries`-Objekt eintragen und in der Sprachauswahl `LANGUAGES` mit Code und Anzeigenamen ergänzen).

---

<a id="english"></a>
## 🇺🇸 English

A theme studio for the **Harmony-NG** touchscreen remote (Harmony 950 / Harmony Elite) — available as a web app and as a **Tauri desktop application** (`.exe` / installer).  
Customise colours, wallpapers, textured activity tiles, per-item artwork, and layout options, inspect them in a live preview, and export a ready-to-install theme package with an installer script.

🌐 Live Demo: [https://demrios-de.github.io/harmony-ng-theme-studio/](https://demrios-de.github.io/harmony-ng-theme-studio/)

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
* **Hub Configuration, Access Token & ID Picker:**
  * Load activities and devices via **JSON file upload** (`harmony_config.json` / `remote_rf_config.json`) or directly from your **Hub IP (`:8089`, default demo: `192.168.1.100:8089`)** via `/api/activities` and `/api/devices` (`/api/config` is not used on Harmony-NG / returns `404`) to pick IDs from a dropdown.
  * When Hub authentication is enabled, access tokens (e.g. `pat_...`) are sent via `Authorization: Bearer <token>` (Basic Auth fallback is removed).
  * In the Tauri desktop app, Hub requests run through the Rust backend (`fetch_hub_api` with `reqwest` via `invoke`) to bypass Hub cross-site/origin rejections (`Cross-site request refused`).
  * Persistence in `localStorage`:
    * `harmony_theme_studio_hub_v1` – cached activities and devices
    * `harmony_theme_studio_hub_host_v1` – saved Hub IP / host
    * `harmony_theme_studio_hub_token_v1` – saved access token
* **Layout & Flash Budget:**
  * Configure `footer_opacity` (`0–100`), `large_text`, and `glass_controls` with a live flash storage estimate.
* **Live Preview:**
  * Uses the compiled WebAssembly renderer (`remote_render.wasm`) for pixel-accurate previews of all remote screens (with an automatic HTML5 canvas fallback for the Home screen when `.wasm` binaries are not present).

### Project Structure (Key Files)
* `src/App.svelte` – Main UI, Hub bar (demo IP, token input/clear, upload, fetch), tab navigation.
* `src/lib/hubConfig.ts` – Hub URL normalisation, activity/device parsing, `localStorage` persistence, and API fetching (`invoke('fetch_hub_api')` with fallback).
* `src-tauri/src/lib.rs` – Rust command `fetch_hub_api` (`reqwest::Client`) and `invoke_handler` registration.
* `src-tauri/Cargo.toml` – Rust dependencies including `reqwest` (`default-features = false, features = ["json", "rustls-tls"]`) and `serde`.
* `src-tauri/capabilities/default.json` – Tauri v2 permissions (`core:default`, `http:default`, `http:allow-fetch` with URL scope).

### Installing a Theme on the Remote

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

### Local Development & Desktop Build (Tauri)
```bash
npm install
npm run dev
```

To build the installable desktop app (`.exe` / installer under `src-tauri/target/release/bundle/`):
1. If already installed, uninstall the previous build via **Windows Settings → Apps**.
2. Build a fresh release:
```bash
npx tauri build
```

*(Optional)* To enable the full WebAssembly preview locally, build `remote_render.wasm`, `remote_render.js`, and `remote_preview.js` from `harmony-ng` into `public/wasm/` (`tools/remote_render/build.sh --wasm public/wasm`). GitHub Pages builds these files automatically during deployment.

### Troubleshooting (Hub Fetch)
* **`url not allowed on the configured scope`:** Allow your Hub URL scope (`http://<IP>:8089`, `/*`, `/**`) in `src-tauri/capabilities/default.json` and rebuild.
* **`HTTP_401` (`Unauthorized`):** Token is missing, expired/revoked, or sent without `Authorization: Bearer <token>`.
* **`HTTP_403` (`Cross-site request refused`):** Occurs with direct WebView requests; avoided by the `fetch_hub_api` Rust command in `src-tauri/src/lib.rs`.

### Theme Gallery & Community Themes
* The **Gallery** tab lets you browse, preview (`240×320`), and 1-click import official themes from [`Harmony-NG/harmony-ng-remote-plugins`](https://github.com) (*Aurora, Dusk, Tide, Signature Glass*, etc.) as well as public community repositories tagged with `harmony-ng-theme`.
* You can also load any public theme repository directly by entering `owner/repo` or its GitHub URL.
* Want to share your own theme? Publish your theme folder (using self-created or freely licensed assets only) in a public GitHub repository and add the **`harmony-ng-theme`** topic — it will appear in the gallery automatically.

### Wireless Hub Upload (`.tar.gz`, v4.1.0+)
* Alongside the USB `.zip`, the **Export** tab generates a ready-to-upload **`.tar.gz` remote package (including `manifest.json` and `preview.png`, ≤ 1 MB)** for wireless installation via the Hub web UI under **Settings → Remotes → Themes and apps → Install from a file**.

### Privacy
* This project runs locally without ads, tracking, or developer-operated servers. For details on connections to GitHub Pages and the GitHub API, see [PRIVACY.md](PRIVACY.md).
* **Access token note:** Hub host/IP and access tokens are stored in `localStorage` (not in an OS credential vault). Clear the token before sharing the machine and revoke test or unused tokens on the Hub.


### Adding a New Language
The UI localisation lives in **`src/lib/i18n/`**:
1. Copy **`src/lib/i18n/en.ts`** (or **`de.ts`**) to a new file named after the two-letter language code, e.g. **`src/lib/i18n/fr.ts`**.
2. Translate all strings in the exported dictionary object (TypeScript enforces type safety against `en.ts` so no keys are missed).
3. Register the new language in **`src/lib/i18n/index.ts`** (import the file, add it to the `dictionaries` map, and add its code and display label to `LANGUAGES`).

## Licence
MIT — see [LICENSE](LICENSE).