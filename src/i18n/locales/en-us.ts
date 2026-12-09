import type { LocaleMeta, MessageSchema } from '../types';

/** English (United States). */
const messages: MessageSchema = {
  app: {
    brand: 'NeoBuilds Changelog',
    toggleNavigation: 'Toggle navigation drawer',
    navigation: 'Site navigation',
    home: 'Home',
    devices: 'Devices',
  },
  theme: {
    current: 'Current: {mode}',
    auto: 'Auto mode',
    light: 'Light mode',
    dark: 'Dark mode',
  },
  language: {
    switch: 'Switch language',
    current: 'Current language: {language}',
  },
  home: {
    description: "Browse the changelogs of Neokoni's ROMs",
    selectDevice: 'Select a device',
  },
  devices: {
    title: 'Select your device',
    description: 'Pick a device codename to see the available system versions.',
  },
  device: {
    hint: 'Select a system to see the available versions.',
    systemList: 'System list',
    versionCount: '{count} version | {count} versions',
    empty: 'No systems are configured for this device yet.',
    unknown: 'Unknown device',
  },
  system: {
    back: 'Back to device',
    hint: 'Select a version to see its changelog.',
    versionList: 'Version list',
    empty: 'No versions are configured for this device yet.',
  },
  changelog: {
    back: 'Back to version list',
    viewOta: 'View system update file (JSON)',
    latest: 'Latest',
    empty: 'Changelog not found',
  },
  status: {
    active: {
      label: 'Maintained',
      description: 'This version is actively maintained and keeps up with upstream and device tree updates.',
    },
    need_test: {
      label: 'Needs testing',
      description: 'We cannot verify new changes ourselves for now. Please flash it manually to test; it will only be released publicly once it is confirmed to be stable.',
    },
    deprecated: {
      label: 'Discontinued',
      description: 'This ROM is no longer maintained and will not receive new builds; consider moving to a maintained ROM.',
    },
    upgradable: {
      label: 'Upgradable',
      description: 'A newer version is available to migrate to.',
    },
  },
  notFound: {
    description: 'Oops, this page could not be found.',
    home: 'Home',
  },
};

export const meta: LocaleMeta = {
  label: 'English',
  htmlLang: 'en-US',
};

export default messages;
