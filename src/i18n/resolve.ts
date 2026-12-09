/**
 * 机型配置（`src/ota/*.json`）多语言文本的解析工具。
 *
 * 纯函数、无框架依赖：浏览器端（`src/config/devices.ts`）与构建期插件（`vite.config.ts`）共用。
 *
 * 可翻译字段支持两种写法：
 * - 纯字符串：`"label": "类原生 AviumUI 16"`（所有语言共用，兼容旧配置）
 * - 语言映射：`"label": { "zh-cn": "类原生 AviumUI 16", "en-us": "Near-stock AviumUI 16" }`
 *
 * `changes` 额外支持按语言分组，便于整段翻译且保持条目顺序一致：
 * - 数组：`"changes": ["条目1", { "zh-cn": "条目2", "en-us": "Entry 2" }]`
 * - 语言映射：`"changes": { "zh-cn": ["条目1"], "en-us": ["Entry 1"] }`
 */

/** 默认语言：缺失翻译时回退到该语言。 */
export const DEFAULT_LOCALE = 'zh-cn';

/** 可翻译文本：纯字符串或「语言代码 -> 文本」映射。 */
export type LocalizedText = string | Record<string, string>;

/** 可翻译的更新日志条目列表。 */
export type LocalizedChanges = LocalizedText[] | Record<string, string[]>;

const normalizeTag = (tag: string): string => tag.trim().toLowerCase().replace(/_/g, '-');

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * 在已有语言键中选出最匹配的一项：精确匹配 -> 主语言子标签匹配 -> 默认语言 -> 第一项。
 */
const pickKey = (keys: string[], locale: string): string | undefined => {
  const target = normalizeTag(locale);
  const primary = target.split('-')[0];

  const exact = keys.find((key) => normalizeTag(key) === target);
  if (exact) return exact;

  const byPrimary = keys.find((key) => normalizeTag(key).split('-')[0] === primary);
  if (byPrimary) return byPrimary;

  const fallbackPrimary = DEFAULT_LOCALE.split('-')[0];
  return (
    keys.find((key) => normalizeTag(key) === DEFAULT_LOCALE) ??
    keys.find((key) => normalizeTag(key).split('-')[0] === fallbackPrimary) ??
    keys[0]
  );
};

/** 解析单条可翻译文本；无法解析时返回空字符串。 */
export const resolveText = (value: LocalizedText | undefined | null, locale: string): string => {
  if (typeof value === 'string') return value;
  if (!isRecord(value)) return '';

  const keys = Object.keys(value);
  if (!keys.length) return '';

  const resolved = value[pickKey(keys, locale) as string];
  return typeof resolved === 'string' ? resolved : '';
};

/** 解析更新日志条目列表；无法解析时返回空数组。 */
export const resolveChanges = (
  value: LocalizedChanges | undefined | null,
  locale: string,
): string[] => {
  if (Array.isArray(value)) return value.map((entry) => resolveText(entry, locale));
  if (!isRecord(value)) return [];

  const keys = Object.keys(value).filter((key) => Array.isArray(value[key]));
  if (!keys.length) return [];

  const list = value[pickKey(keys, locale) as string] as unknown[];
  return list.map((entry) =>
    typeof entry === 'string' ? entry : resolveText(entry as LocalizedText, locale),
  );
};
