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
    customLabels: 'Eigene Beschriftungen',
    wideIcons: 'Breite Logos',
    add: 'Hinzufügen',
    activityIdPlaceholder: 'Aktions-ID',
    labelPlaceholder: 'Text',
    addLabel: 'Beschriftung hinzufügen',
  },
} as const;

export type LocaleSchema = {
  appTitle: string;
  appSubtitle: string;
  languageLabel: string;
  tabs: {
    colors: string;
    layout: string;
    tiles: string;
    wallpaper: string;
    icons: string;
    export: string;
  };
  hub: {
    title: string;
    uploadJson: string;
    hostPlaceholder: string;
    fetchLive: string;
    loading: string;
    clear: string;
    loaded: string;
    selectActivity: string;
    selectDevice: string;
    manualIdPlaceholder: string;
    httpsFallback: string;
    fetchError: string;
    parseError: string;
  };
  artwork: {
    kindActivity: string;
    kindDevice: string;
    modeSquare: string;
    modeWide: string;
    pickImage: string;
    add: string;
    busy: string;
    readError: string;
  };
  tiles: {
    customLabels: string;
    wideIcons: string;
    add: string;
    activityIdPlaceholder: string;
    labelPlaceholder: string;
    addLabel: string;
  };
};