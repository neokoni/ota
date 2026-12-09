import type { MessageKey } from '@/i18n/types';

/** 版本级维护状态，对应 `src/ota/*.json` 中 `versions[].status`。 */
export type VersionStatus = 'active' | 'need_test' | 'deprecated' | 'upgradable';

/** 系统级维护状态，对应 `src/ota/*.json` 中 `systems[].status`；`upgradable` 仅适用于版本。 */
export type SystemStatus = Exclude<VersionStatus, 'upgradable'>;

export interface StatusMeta {
  /** 已在 `main.ts` 注册的 `@m3e/icons/outlined` 图标名。 */
  icon: string;
  /** 状态名称文案键。 */
  label: MessageKey;
  /** 状态说明文案键。 */
  description: MessageKey;
}

export const STATUS_META: Record<VersionStatus, StatusMeta> = {
  active: {
    icon: 'verified',
    label: 'status.active.label',
    description: 'status.active.description',
  },
  need_test: {
    icon: 'science',
    label: 'status.need_test.label',
    description: 'status.need_test.description',
  },
  deprecated: {
    icon: 'update_disabled',
    label: 'status.deprecated.label',
    description: 'status.deprecated.description',
  },
  upgradable: {
    icon: 'upgrade',
    label: 'status.upgradable.label',
    description: 'status.upgradable.description',
  },
};

const hasStatus = (value: unknown, allowed: readonly string[]): boolean =>
  typeof value === 'string' && allowed.includes(value);

/** 判断任意值是否为合法的版本级状态，用于兜住 JSON 中的缺失或拼写错误。 */
export const isVersionStatus = (value: unknown): value is VersionStatus =>
  hasStatus(value, Object.keys(STATUS_META));

/** 判断任意值是否为合法的系统级状态。 */
export const isSystemStatus = (value: unknown): value is SystemStatus =>
  hasStatus(value, Object.keys(STATUS_META).filter((key) => key !== 'upgradable'));
