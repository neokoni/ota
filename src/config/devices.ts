import { computed } from 'vue';
import { i18n } from '@/i18n';
import { resolveChanges, resolveText, type LocalizedChanges, type LocalizedText } from '@/i18n/resolve';
import { isSystemStatus, isVersionStatus, type SystemStatus, type VersionStatus } from './status';

/** `src/ota/*.json` 的原始结构：可翻译字段为 `LocalizedText` / `LocalizedChanges`。 */
export interface ReleaseConfig {
  date: string;
  version?: string;
  changes: LocalizedChanges;
}

export interface VersionConfig {
  version: string;
  label: LocalizedText;
  otaUrl?: string;
  /** 必填：版本的维护状态。 */
  status: VersionStatus;
  releases: ReleaseConfig[];
}

export interface SystemConfig {
  name: string;
  description?: LocalizedText;
  /** 可选：填写后会在系统列表中显示状态小标签。 */
  status?: SystemStatus;
  versions: VersionConfig[];
}

export interface DeviceConfig {
  codename: string;
  name: LocalizedText;
  systems: SystemConfig[];
}

/** 按当前语言解析后的结构，供视图直接使用。 */
export interface Release {
  date: string;
  version?: string;
  changes: string[];
}

export interface Version {
  version: string;
  label: string;
  otaUrl?: string;
  /** JSON 中必填；缺失或非法时为 `undefined`，视图不展示状态。 */
  status?: VersionStatus;
  releases: Release[];
}

export interface System {
  name: string;
  description?: string;
  status?: SystemStatus;
  versions: Version[];
}

export interface Device {
  codename: string;
  name: string;
  systems: System[];
}

// Load all JSON files from src/ota directory
const deviceModules = import.meta.glob('@/ota/*.json', { eager: true });

const rawDevices: DeviceConfig[] = Object.values(deviceModules).map((mod: any) => mod.default || mod);

const localizeDevice = (device: DeviceConfig, locale: string): Device => ({
  ...device,
  name: resolveText(device.name, locale),
  systems: device.systems.map((system) => ({
    ...system,
    description: system.description === undefined ? undefined : resolveText(system.description, locale),
    status: isSystemStatus(system.status) ? system.status : undefined,
    versions: system.versions.map((version) => ({
      ...version,
      label: resolveText(version.label, locale),
      status: isVersionStatus(version.status) ? version.status : undefined,
      releases: version.releases.map((release) => ({
        ...release,
        changes: resolveChanges(release.changes, locale),
      })),
    })),
  })),
});

/** 全部设备；随当前语言自动重新解析可翻译字段。 */
export const devices = computed<Device[]>(() =>
  rawDevices.map((device) => localizeDevice(device, i18n.global.locale.value)),
);

export const getDevice = (codename: string): Device | undefined => {
  return devices.value.find(d => d.codename === codename);
};

export const getSystem = (codename: string, systemName: string): System | undefined => {
  const device = getDevice(codename);
  return device?.systems.find(s => s.name === systemName);
};
