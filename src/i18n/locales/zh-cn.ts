import type { LocaleMeta } from '../types';

/**
 * 简体中文（默认语言，同时是其他语言包的键结构基准）。
 *
 * 新增语言：在 `src/i18n/locales/` 下新建 `<locale>.ts`，默认导出与本文件结构一致的语言包，
 * 并具名导出 `meta`，无需修改其他文件。
 */
const messages = {
  app: {
    brand: 'NeoBuilds Changelog',
    toggleNavigation: '切换导航抽屉',
    navigation: '站点导航',
    home: '主页',
    devices: '设备列表',
  },
  theme: {
    current: '当前: {mode}',
    auto: '自动模式',
    light: '浅色模式',
    dark: '深色模式',
  },
  language: {
    switch: '切换语言',
    current: '当前语言: {language}',
  },
  home: {
    description: '查看Neokoni的ROM的更新记录',
    selectDevice: '选择设备',
  },
  devices: {
    title: '选择您的设备',
    description: '选择设备代号以查看可用的系统版本。',
  },
  device: {
    hint: '选择一个系统以查看可用版本。',
    systemList: '系统列表',
    versionCount: '{count} 个版本',
    empty: '该设备暂未配置任何系统。',
    unknown: '未知设备',
  },
  system: {
    back: '返回设备',
    hint: '选择一个版本以查看更新日志。',
    versionList: '版本列表',
    empty: '该设备暂未配置任何版本。',
  },
  changelog: {
    back: '返回版本列表',
    viewOta: '查看系统更新文件 (JSON)',
    latest: '最新',
    empty: '未找到更新日志',
  },
  notFound: {
    description: '哎呀呀, 找不到了喵。',
    home: '主页',
  },
};

export const meta: LocaleMeta = {
  label: '简体中文',
  htmlLang: 'zh-CN',
};

export default messages;
