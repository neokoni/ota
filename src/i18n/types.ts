import type zhCN from './locales/zh-cn';

/** 全部语言包共享的键结构，以 zh-cn 为基准，新增语言必须与其保持一致。 */
export type MessageSchema = typeof zhCN;

type JoinPath<K extends string, Rest> = Rest extends string ? `${K}.${Rest}` : never;

/** 语言包中所有可用的点分键路径，例如 `device.versionCount`。 */
export type MessageKey<T = MessageSchema> = {
  [K in keyof T & string]: T[K] extends string ? K : JoinPath<K, MessageKey<T[K]>>;
}[keyof T & string];

/** 带键类型校验的 `t`，用法与 vue-i18n 的 `t` 一致。 */
export interface AppTranslate {
  (key: MessageKey): string;
  (key: MessageKey, plural: number): string;
  (key: MessageKey, named: Record<string, unknown>): string;
}

/** 语言包自身的元信息，用于语言切换菜单与 `<html lang>`。 */
export interface LocaleMeta {
  /** 语言切换菜单中展示的名称（使用该语言自身的写法）。 */
  label: string;
  /** 写入 `<html lang>` 的值；缺省时由文件名推导（如 `en-us` -> `en-US`）。 */
  htmlLang?: string;
}

/** `src/i18n/locales/*.ts` 的模块约定：默认导出语言包，具名导出 `meta`。 */
export interface LocaleModule {
  default: MessageSchema;
  meta: LocaleMeta;
}

/** 语言切换菜单中的一项。 */
export interface LocaleOption {
  /** 语言代码，与 `src/i18n/locales/` 下的文件名一致（小写）。 */
  code: string;
  label: string;
  htmlLang: string;
}
