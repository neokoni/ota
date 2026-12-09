import { watch } from 'vue';
import { createI18n, useI18n } from 'vue-i18n';
import type { AppTranslate, LocaleModule, LocaleOption, MessageKey, MessageSchema } from './types';

/** 默认语言：浏览器语言未命中任何语言包时回退到该语言。 */
export const DEFAULT_LOCALE = 'zh-cn';

const STORAGE_KEY = 'locale';

/**
 * 自动注册 `src/i18n/locales/` 下的全部语言包。
 * 新增语言只需在该目录新建 `<locale>.ts`（默认导出语言包 + 具名导出 `meta`），无需改动本文件。
 */
const localeModules = import.meta.glob<LocaleModule>('./locales/*.ts', { eager: true });

const toHtmlLang = (code: string): string =>
  code
    .split('-')
    .map((part, index) => (index === 0 ? part.toLowerCase() : part.toUpperCase()))
    .join('-');

const locales = Object.entries(localeModules)
  .map(([path, module]) => {
    const code = path.replace(/^.*\//, '').replace(/\.ts$/, '').toLowerCase();
    return {
      code,
      label: module.meta?.label ?? code,
      htmlLang: module.meta?.htmlLang ?? toHtmlLang(code),
      messages: module.default,
    };
  })
  .sort((a, b) => {
    if (a.code === DEFAULT_LOCALE) return -1;
    if (b.code === DEFAULT_LOCALE) return 1;
    return a.code.localeCompare(b.code);
  });

/** 可选语言列表，供语言切换菜单使用。 */
export const localeOptions: LocaleOption[] = locales.map(({ code, label, htmlLang }) => ({
  code,
  label,
  htmlLang,
}));

const messages = Object.fromEntries(locales.map(({ code, messages }) => [code, messages]));

const isSupported = (code: string): boolean => localeOptions.some((option) => option.code === code);

const readStoredLocale = (): string | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && isSupported(saved) ? saved : null;
  } catch {
    return null;
  }
};

/** 将浏览器语言标签匹配到已注册的语言包：先精确匹配，再按主语言子标签匹配。 */
const matchLocale = (tag: string): string | null => {
  const normalized = tag.trim().toLowerCase().replace(/_/g, '-');
  if (!normalized) return null;

  const exact = localeOptions.find((option) => option.code === normalized);
  if (exact) return exact.code;

  const primary = normalized.split('-')[0];
  return localeOptions.find((option) => option.code.split('-')[0] === primary)?.code ?? null;
};

/** 首次访问按浏览器语言自动检测，未命中任何语言包时回退到中文。 */
export const detectLocale = (): string => {
  const saved = readStoredLocale();
  if (saved) return saved;

  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of candidates) {
    const matched = tag ? matchLocale(tag) : null;
    if (matched) return matched;
  }

  return DEFAULT_LOCALE;
};

export const i18n = createI18n<{ message: MessageSchema }, string, false>({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages,
});

const applyHtmlLang = (code: string) => {
  const option = localeOptions.find((item) => item.code === code);
  document.documentElement.lang = option?.htmlLang ?? toHtmlLang(code);
};

watch(() => i18n.global.locale.value, applyHtmlLang, { immediate: true });

/** 切换语言并持久化用户选择。 */
export const setLocale = (code: string) => {
  if (!isSupported(code)) return;
  i18n.global.locale.value = code;
  applyHtmlLang(code);
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Storage can be unavailable (private mode, quota); the in-memory locale still applies.
  }
};

/** 组件内使用的 i18n 接口：`t` 具备键类型校验，其余与 vue-i18n 的 Composer 一致。 */
export const useAppI18n = () => {
  const composer = useI18n<{ message: MessageSchema }, string>();
  const t: AppTranslate = (key, ...args: unknown[]) =>
    (composer.t as (...params: unknown[]) => string)(key, ...args);

  return { ...composer, t };
};

export type { AppTranslate, LocaleOption, MessageKey, MessageSchema };
