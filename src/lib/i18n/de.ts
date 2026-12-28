export const de = {
  appTitle: 'Harmony-NG Theme Studio',
  appSubtitle:
    'Themes für die Harmony-Touchscreen-Fernbedienungen im Browser gestalten. Alles läuft lokal, es wird nichts hochgeladen.',
  languageLabel: 'Sprache',
  tabs: {
    colors: 'Farben',
    layout: 'Layout',
    tiles: 'Kacheln',
    wallpaper: 'Wallpaper',
    icons: 'Icons',
    gallery: 'Galerie',
    export: 'Export',
  },
  hub: {
    title: 'Hub-Konfiguration',
    uploadJson: 'Hub-Konfiguration laden (.json)',
    hostPlaceholder: '192.168.178.160:8089',
    fetchLive: 'Vom Hub laden',
    loading: 'Lade …',
    clear: 'Zurücksetzen',
    loaded: '{activities} Aktionen, {devices} Geräte geladen',
    selectActivity: 'Aktion wählen …',
    selectDevice: 'Gerät wählen …',
    manualIdPlaceholder: 'ID manuell',
    httpsFallback:
      'Direkter Abruf unter HTTPS/CORS blockiert. Bitte „Hub-Konfiguration laden (.json)“ nutzen.',
    fetchError: 'Hub konnte nicht erreicht werden.',
    parseError: 'JSON-Konfiguration konnte nicht gelesen werden.',
  },
  artwork: {
    kindActivity: 'Aktion',
    kindDevice: 'Gerät',
    modeSquare: 'Quadrat 44×44',
    modeWide: 'Breit (58 px)',
    pickImage: 'Bild wählen',
    add: 'Hinzufügen',
    busy: 'Verarbeite …',
    readError: 'Das Bild konnte nicht gelesen werden.',
  },
  tiles: {
    title: 'Kacheln im Raster',
    styleLegend: 'Kachelstil',
    styleDefault: 'Standard',
    styleTextured: 'Textur',
    texturedHint:
      'Mit dem Stil „Textur“ zeichnet die Fernbedienung ein eigenes Bild als Kachel und dein Logo darüber. Die Optionen darunter gelten nur dafür.',
    imagesTitle: 'Kachel-Bilder',
    imagesHint:
      'Die Kachel ist {w}×{h} Pixel groß, PNG mit Transparenz. Ein Bild anderer Proportionen wird mittig zugeschnitten. Das Overlay legt die Fernbedienung über die Kachel der laufenden Aktion.',
    tileLabel: 'Kachel',
    overlayLabel: 'Overlay (laufende Aktion)',
    replace: 'Ersetzen',
    pickImage: 'Bild wählen',
    remove: 'Entfernen',
    logoSectionTitle: 'Logo und Schrift auf der Kachel',
    logoSectionHint:
      'Die Firmware zeichnet das Logo höchstens 44×44 px groß (breite Logos 58 px), das lässt sich nicht ändern. Den Platz für die Beschriftung hält sie immer frei.',
    offsetLabel: 'Logo nach unten verschieben: {px} px',
    uppercaseLabel: 'Beschriftung in Großbuchstaben (nur ASCII-Buchstaben)',
    outlineLabel: 'Dunkle Kontur um Logo und Beschriftung',
    customLabels: 'Eigene Beschriftungen',
    customLabelsHint:
      'Ersetzt den Namen einer Aktion auf der Kachel. Die ID ist die der Aktion in der Konfiguration der Fernbedienung. Ein leerer Text blendet die Beschriftung nicht aus: die Firmware überspringt den Eintrag und zeigt den Namen der Aktion.',
    wideIcons: 'Breite Logos',
    wideIconsHint:
      'Aktionen, deren Logo eine breitere Fläche (58 px) bekommt, mit erhaltenem Seitenverhältnis. Das passende Bild legst du im Tab „Icons“ unter „Artwork“ mit der Option „breit“ an.',
    add: 'Hinzufügen',
    activityIdPlaceholder: 'Aktions-ID',
    labelPlaceholder: 'Text',
    addLabel: 'Beschriftung hinzufügen',
    countOf: '{count} von {max}',
  },
  palette: {
    preset: 'Vorlage:',
    rgb565Hint: 'Die Fernbedienung speichert Farben als RGB565 und zeigt diesen Wert',
    lineArtTitle: 'Linienzeichnungen',
    lineArtHint:
      'Farbe, in der dunkle Pixel der Stock-Icons gezeichnet werden: hell auf dunklen, dunkel auf hellen Themes.',
    contrastTitle: 'Kontrast (Richtwert WCAG: 4,5 für normalen Text)',
    groups: {
      surfaces: 'Hintergrund und Karten',
      textAccent: 'Text und Akzent',
      status: 'Status',
      iconWells: 'Icon-Felder',
    },
    roles: {
      bg: ['Hintergrund', 'Bildschirmhintergrund, wenn kein Wallpaper gesetzt ist'],
      card: ['Karte', 'Listenkarte'],
      card_sel: ['Karte (ausgewählt)', 'Ausgewählte Karte'],
      card_border: ['Kartenrand', 'Rand von Karten und Panels'],
      divider: ['Trennlinie', ''],
      outline: ['Umriss', 'Umriss ruhender Karten, Rahmen der Fortschrittsleiste'],
      header: ['Kopf-/Fußleiste', 'Header und Footer in Overlays'],
      status_bg: ['Statusleiste', 'Statusleiste, wenn das Stock-Toolbar-Bild fehlt'],
      text: ['Text', ''],
      text_muted: ['Text (gedämpft)', ''],
      accent: ['Akzent', 'Auswahl und Hervorhebungen'],
      on_accent: ['Zeichen auf Akzent', 'Glyphen auf einem Akzent-Badge'],
      success: ['Erfolg', ''],
      warning: ['Warnung', ''],
      warning_bg: ['Warnung (Hintergrund)', 'Karte, die auf eine Bestätigung wartet'],
      danger: ['Gefahr', ''],
      danger_dim: ['Gefahr (gedämpft)', 'Ruhender Umriss eines zerstörerischen Eintrags'],
      info: ['Info', ''],
      icon_well: ['Icon-Feld', 'Quadrat hinter einem Listen-Icon'],
      icon_well_sel: ['Icon-Feld (ausgewählt)', ''],
      icon_well_border: ['Icon-Feld Rand', ''],
      icon_outline: ['Icon-Platzhalter', 'Platzhalter, wenn ein Icon fehlt'],
    },
    pairs: [
      'Text auf Karte',
      'Text auf ausgewählter Karte',
      'Gedämpfter Text auf Karte',
      'Text auf Hintergrund',
      'Text auf Kopfleiste',
      'Text auf Statusleiste',
      'Zeichen auf Akzent',
      'Text auf Warn-Karte',
    ],
  },
  layoutOptions: {
    nameTitle: 'Name',
    dirLabel: 'Ordnername auf der Fernbedienung (/data/themes/…)',
    displayLabel: 'Anzeigename in den Einstellungen',
    homeTitle: 'Startbildschirm',
    actionsAs: 'Aktionen als',
    list: 'Liste',
    grid: 'Kacheln',
    carousel: 'Karussell',
    rows: 'Zeilen',
    cardsWithBorder: 'Karten mit Rahmen',
    flat: 'Flach',
    navigation: 'Navigation',
    standard: 'Standard',
    footer: 'Fußzeile',
    numpad: 'Ziffernblock',
    telephone: 'Telefon',
    footerTitle: 'Fußzeile',
    opacityLabel: 'Deckkraft: {pct} %',
    footerHint:
      'Wie deckend die Fußzeile des Original-Stils in der Kopfleisten-Farbe gezeichnet wird. Darunter scheint das Wallpaper durch; Inhalte beim Scrollen nie.',
    largeTextTitle: 'Große Schrift',
    largeTextLegend:
      'Diese Ansichten nutzen die großen Schriften des Themes, egal welche Schriftgröße der Nutzer einstellt',
    largeTextHasFonts: 'Das Theme bringt Schriften dafür mit (fonts_large).',
    largeTextNoFonts:
      'Das Theme nennt keine fonts_large: diese Ansichten nehmen dann seine normalen Schriften. Die Schrift-Dateien (.faa) erzeugt remote_render font; das Studio übernimmt sie nur aus einem importierten Theme.',
    footerNote:
      'Die Optionen lassen sich beliebig kombinieren. Fußzeile und Ziffernblock-Stil siehst du nur in der Vorschau, wenn der Firmware-Renderer geladen ist; die Näherung zeigt die Fußzeile an, den Ziffernblock nicht.',
    views: {
      activities: 'Start (Aktionen)',
      activity: 'Laufende Aktion',
      devices: 'Geräteliste',
      device: 'Geräteseite',
      settings: 'Einstellungen',
    },
  },
  wallpaper: {
    title: 'Wallpaper',
    hint: 'Die Fernbedienung lädt nur Bilder mit genau {w}×{h} Pixeln. Ziehe den Ausschnitt mit der Maus zurecht; beim Export wird er mit Lanczos skaliert.',
    dropHere: 'Bild hierher ziehen',
    orPickFile: 'oder Datei wählen',
    zoomLabel: 'Zoom: {zoom}×',
    dimLabel: 'Abdunkeln: {pct} %',
    ditherLabel: 'Dithering für das 16-Bit-Display',
    ditherHint:
      'Das Display zeigt 65 536 Farben (RGB565). Dithering verhindert sichtbare Streifen in Farbverläufen.',
    calculating: 'Wird berechnet …',
    otherImage: 'Anderes Bild',
    removeWallpaper: 'Wallpaper entfernen',
    importedKept: 'Das importierte Wallpaper ({kb} KB) bleibt unverändert. Ein neues Bild ersetzt es.',
    newImage: 'Neues Bild',
    noneHint: 'Ohne Wallpaper füllt die Fernbedienung den Hintergrund mit der Farbe „Hintergrund“',
    readError: 'Das Bild konnte nicht gelesen werden.',
  },
  icons: {
    title: 'Aktions-Icons',
    hint: 'Pro Stichwort entstehen zwei Dateien: stichwort.png ({large}×{large}) und stichwort_small.png ({small}×{small}), beide mit Transparenz. PNG, JPG, WebP und SVG werden gelesen; SVG wird gleich in hoher Auflösung gezeichnet.',
    pickFiles: 'Bild(er) wählen oder hierher ziehen',
    selectedFiles: '{count} Datei(en) gewählt',
    keyword: 'Stichwort',
    keywordMultiHint: ' (bei mehreren Dateien: der Dateiname)',
    keywordPlaceholder: 'z. B. watchtv',
    add: 'Hinzufügen',
    busy: 'Verarbeite …',
    readError: 'Mindestens ein Bild konnte nicht gelesen werden.',
    processingTitle: 'Verarbeitung',
    paddingLabel: 'Rand: {pct} %',
    sharpenLabel: 'Schärfen: {val}',
    lossless: 'Verlustfrei (Truecolor)',
    colors256: '256 Farben (kleiner)',
    colors64: '64 Farben (sehr klein)',
    applyBtn: 'Einstellungen auf {count} Icon(s) dieser Sitzung anwenden',
    importedNote: 'Icons aus einem importierten Theme haben kein Original mehr und bleiben, wie sie sind.',
    countTitle: '{count} Icon(s) im Theme',
    empty: 'Noch keine. Ohne Theme-Icon zeichnet die Fernbedienung das Classic-Icon.',
  },
  preview: {
    views: {
      activities: 'Start',
      commands: 'Aktion',
      numpad: 'Ziffernblock',
      devices: 'Geräte',
      settings: 'Einstellungen',
    },
    selectedEntry: 'Ausgewählter Eintrag: {n}',
    battery: 'Akku: {pct} %',
    rgb565: '16-Bit-Display (RGB565) simulieren',
    loading: 'Renderer wird geladen …',
    wasmActive: 'Firmware-Renderer (WebAssembly)',
    wasmMissing:
      'Näherung: remote_render.wasm nicht gefunden. Lege es nach public/wasm/ (siehe README), dann zeichnet die Firmware selbst.',
  },
  budget: {
    title: 'Größe des Themes',
    iconsArtwork: 'Icons und Artwork',
    wallpaper: 'Wallpaper',
    fonts: 'Schriften',
    other: 'Sonstiges',
    limitLabel: 'Eigenes Limit in KB (0 = keins)',
    overLimit: '{kb} KB über dem Limit',
    usedPct: '{pct} % des Limits belegt',
    hint: 'Gezählt wird, was auf der Fernbedienung liegt: PNG und Schriften werden nicht weiter komprimiert. Wie viel Platz dein Gerät frei hat, siehst du dort selbst, und das Limit trägst du hier ein.',
  },
  gallery: {
    title: 'Theme-Galerie',
    intro:
      'Lade offizielle Harmony-NG-Themes oder öffentliche Community-Themes (GitHub-Topic harmony-ng-theme) mit einem Klick direkt in den Editor und den Live-Simulator. Alle Dateien werden direkt im Browser aus dem jeweiligen öffentlichen GitHub-Repository des Autors geladen.',
    searchPlaceholder: 'Themes durchsuchen (Name, Autor, Stichwort) …',
    filterAll: 'Alle ({count})',
    filterOfficial: 'Offiziell ({count})',
    filterCommunity: 'Community ({count})',
    perPage: '{n} pro Seite',
    showAll: 'Alle anzeigen',
    refresh: 'Aktualisieren',
    directLabel: 'Direkt aus einem öffentlichen GitHub-Repository laden',
    directPlaceholder: 'z. B. benutzer/mein-theme oder https://github.com...',
    loadBtn: 'Laden',
    loadingBtn: 'Lade …',
    loadingList: 'Lade Themes von GitHub …',
    emptyList: 'Keine passenden Themes gefunden.',
    officialBadge: 'Offiziell',
    byAuthor: 'von {author}',
    openInStudio: 'Im Studio öffnen',
    generatingThumb: 'Vorschau wird erzeugt …',
    prevPage: '← Zurück',
    nextPage: 'Weiter →',
    pageInfo: 'Seite {page} von {total} ({count} Themes)',
    shareHint:
      'Möchtest du dein eigenes Theme hier teilen? Veröffentliche es (mit selbst erstellten oder freien Grafiken) in einem öffentlichen GitHub-Repository und füge dort das Topic harmony-ng-theme hinzu – es erscheint hier automatisch.',
    loadedMsg: '„{name}“ geladen – du kannst es jetzt bearbeiten oder exportieren.',
  },
  exportTab: {
    title: 'Export',
    hubTitle: 'Kabellos über den Hub installieren (ab v4.1.0, .tar.gz)',
    hubIntro:
      'Erzeugt ein signaturfähiges Plugin-Paket mit manifest.json für die kabellose Funk-Installation in der Hub-Weboberfläche unter Einstellungen → Fernbedienungen → <Fernbedienung> → Designs und Apps → Install from a file.',
    pkgIdLabel: 'Paket-ID (a–z, 0–9, „-“, max. 16 Zeichen)',
    pkgVersionLabel: 'Version (x.y.z)',
    includePreview: 'Vorschaubild (preview.png, 240×320 px) aus dem Simulator beilegen',
    packTarGz: '.tar.gz für Hub packen',
    packing: 'Packe .tar.gz …',
    usbTitle: 'Per USB installieren (.zip mit Install-Skripten)',
    usbIntro:
      'Enthält den Ordner {dir}/ mit theme.json und allen Bildern sowie install_theme.sh und install_theme.ps1 für die direkte USB-Installation (192.168.2.1).',
    downloadZip: 'ZIP herunterladen',
    buildingZip: 'Packe …',
    importTitle: 'Bestehendes Theme bearbeiten',
    importIntro:
      'Lädt ein ZIP mit theme.json, etwa ein heruntergeladenes Theme oder ein eingebautes aus remote/themes/ des Repositories. Unbekannte Schlüssel und Schriften (.faa) bleiben beim Export erhalten.',
    openZip: 'ZIP öffnen',
    readingZip: 'Lese ZIP …',
    newTheme: 'Neues Theme beginnen',
  },
} as const;

export type LocaleSchema = {
  appTitle: string;
  appSubtitle: string;
  languageLabel: string;
  tabs: Record<keyof typeof de.tabs, string>;
  hub: Record<keyof typeof de.hub, string>;
  artwork: Record<keyof typeof de.artwork, string>;
  tiles: Record<keyof typeof de.tiles, string>;
  palette: {
    preset: string;
    rgb565Hint: string;
    lineArtTitle: string;
    lineArtHint: string;
    contrastTitle: string;
    groups: Record<keyof typeof de.palette.groups, string>;
    roles: Record<keyof typeof de.palette.roles, readonly [string, string]>;
    pairs: readonly string[];
  };
  layoutOptions: {
    nameTitle: string;
    dirLabel: string;
    displayLabel: string;
    homeTitle: string;
    actionsAs: string;
    list: string;
    grid: string;
    carousel: string;
    rows: string;
    cardsWithBorder: string;
    flat: string;
    navigation: string;
    standard: string;
    footer: string;
    numpad: string;
    telephone: string;
    footerTitle: string;
    opacityLabel: string;
    footerHint: string;
    largeTextTitle: string;
    largeTextLegend: string;
    largeTextHasFonts: string;
    largeTextNoFonts: string;
    footerNote: string;
    views: Record<keyof typeof de.layoutOptions.views, string>;
  };
  wallpaper: Record<keyof typeof de.wallpaper, string>;
  icons: Record<keyof typeof de.icons, string>;
  preview: {
    views: Record<keyof typeof de.preview.views, string>;
    selectedEntry: string;
    battery: string;
    rgb565: string;
    loading: string;
    wasmActive: string;
    wasmMissing: string;
  };
  budget: Record<keyof typeof de.budget, string>;
  gallery: Record<keyof typeof de.gallery, string>;
  exportTab: Record<keyof typeof de.exportTab, string>;
};
