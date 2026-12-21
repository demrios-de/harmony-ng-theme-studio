import type { LocaleSchema } from './de';

export const en: LocaleSchema = {
  appTitle: 'Harmony-NG Theme Studio',
  appSubtitle:
    'Design themes for Harmony touchscreen remotes in your browser. Everything runs locally; nothing is uploaded.',
  languageLabel: 'Language',
  tabs: {
    colors: 'Colors',
    layout: 'Layout',
    tiles: 'Tiles',
    wallpaper: 'Wallpaper',
    icons: 'Icons',
    export: 'Export',
  },
  hub: {
    title: 'Hub Configuration',
    uploadJson: 'Load Hub Config (.json)',
    hostPlaceholder: '192.168.178.160:8089',
    fetchLive: 'Fetch from Hub',
    loading: 'Loading …',
    clear: 'Clear',
    loaded: '{activities} activities, {devices} devices loaded',
    selectActivity: 'Select activity …',
    selectDevice: 'Select device …',
    manualIdPlaceholder: 'Manual ID',
    httpsFallback:
      'Direct fetch blocked over HTTPS/CORS. Please use “Load Hub Config (.json)”.',
    fetchError: 'Could not reach Hub.',
    parseError: 'Could not parse JSON configuration.',
  },
  artwork: {
    kindActivity: 'Activity',
    kindDevice: 'Device',
    modeSquare: 'Square 44×44',
    modeWide: 'Wide (58 px)',
    pickImage: 'Choose image',
    add: 'Add',
    busy: 'Processing …',
    readError: 'Could not read image.',
  },
  tiles: {
    customLabels: 'Custom Labels',
    wideIcons: 'Wide Logos',
    add: 'Add',
    activityIdPlaceholder: 'Activity ID',
    labelPlaceholder: 'Label',
    addLabel: 'Add label',
  },
};