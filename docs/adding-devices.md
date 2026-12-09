# 添加设备与 ROM 版本

本文档介绍如何向站点添加新设备、新 ROM 系统或新版本，以及如何更新现有版本的更新日志。

## 数据结构概览

每台设备对应 `src/ota/` 目录下的一个 JSON 文件，格式如下：

```jsonc
{
  "codename": "设备代号",        // 设备代号（全小写，与文件名一致）
  "name": "设备显示名称",
  "systems": [
    {
      "name": "ROM名称",          // 例如 "AviumUI"
      "description": "简介",     // 可选
      "status": "active",        // 可选，系统的维护状态
      "versions": [
        {
          "version": "版本标识",  // 例如 "avium-16"
          "label": "版本显示名", // 例如 "类原生 AviumUI 16"
          "otaUrl": "/AviumUI/avium-16/设备代号/ota.json", // 可选，OTA JSON 路径
          "status": "active",    // 必填，版本的维护状态
          "releases": [
            {
              "date": "YYYY-MM-DD",
              "version": "可选，具体版本号",
              "changes": [
                "更新内容条目1",
                "更新内容条目2（支持 HTML，如 <a> <code> <s> 标签）"
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

> **注意**：`releases` 数组的排序无关紧要，站点会在展示时按日期降序自动排列（最新日期显示在最前）。

## 维护状态（status）

`status` 用于标记系统或版本当前是否仍在维护，取值如下：

| 值 | 显示 | 说明 | 适用层级 |
|----|------|------|----------|
| `active` | 维护中 | 仍在持续更新 | 系统 / 版本 |
| `need_test` | 需要测试 | 新构建，尚未充分验证 | 系统 / 版本 |
| `deprecated` | 已停更 | 不再发布新构建 | 系统 / 版本 |
| `upgradable` | 可升级 | 已有更新的版本可迁移（例如 `uwu-16` → `uwu-17`） | 仅版本 |

- **版本级 `versions[].status` 为必填**：更新日志页顶部会展示该版本的状态卡片（图标 + 名称 + 说明）。
- **系统级 `systems[].status` 为可选**：填写后会在设备页的系统列表中显示一个小状态标签；不填则不显示。系统级不接受 `upgradable`，填写后会被忽略。
- 状态值不可翻译，也不参与 URL；缺失或取值非法时不会报错，只是不展示状态。

## 多语言（i18n）

可翻译字段为 `name`（设备名）、`systems[].description`、`versions[].label` 与 `releases[].changes`，均支持两种写法：

- **纯字符串**：所有语言共用同一份文本（兼容旧配置，无需翻译时使用）。
- **语言映射**：`{ "<语言代码>": "文本" }`，语言代码与 `src/i18n/locales/` 下的文件名一致。

```jsonc
{
  "name": "Xiaomi Pad 5",                       // 纯字符串：各语言共用
  "systems": [
    {
      "name": "AviumUI",                          // 不可翻译：参与 URL
      "versions": [
        {
          "version": "avium-16",                  // 不可翻译：参与 URL
          "label": {
            "zh-cn": "类原生 AviumUI 16",
            "en-us": "Custom ROM AviumUI 16"
          },
          "releases": [
            {
              "date": "2026-06-18",
              // changes 支持三种写法
              "changes": {
                "zh-cn": ["上游代码:", "1. 更新AviumUI"],
                "en-us": ["Upstream code:", "1. Updated AviumUI"]
              }
            }
          ]
        }
      ]
    }
  ]
}
```

`changes` 的三种写法：

| 写法 | 示例 | 说明 |
|------|------|------|
| 字符串数组 | `["条目1", "条目2"]` | 所有语言共用 |
| 条目级语言映射 | `["条目1", { "zh-cn": "条目2", "en-us": "Entry 2" }]` | 逐条翻译，可与纯字符串混用 |
| 语言分组 | `{ "zh-cn": [...], "en-us": [...] }` | 整段翻译，保持各语言条目顺序一致 |

解析规则：精确匹配当前语言 → 按主语言子标签匹配（如 `en-GB` 命中 `en-us`）→ 回退到默认语言 `zh-cn` → 取第一个可用值。因此只翻译部分语言时，缺失内容会自动回退到中文。

> **注意**：`codename`、`systems[].name`、`versions[].version`、`otaUrl`、`date`、`status` 属于标识与链接字段，**不可翻译**，必须保持字符串。
> 供刷机工具读取的纯文本更新日志（`/plain/...` 与 `Build/BP` 请求）固定使用默认语言 `zh-cn`。

## 添加新设备

### 第一步：创建设备 JSON 文件

在 `src/ota/` 目录下新建一个以设备代号命名的 JSON 文件，例如 `src/ota/lisa.json`：

```json
{
  "codename": "lisa",
  "name": "Xiaomi 11 Lite 5G NE",
  "systems": [
    {
      "name": "AviumUI",
      "versions": [
        {
          "version": "avium-16",
          "label": "类原生 AviumUI 16",
          "otaUrl": "/AviumUI/avium-16/lisa/ota.json",
          "status": "active",
          "releases": [
            {
              "date": "2026-03-01",
              "changes": [
                "初始构建版本"
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

新文件会被 `src/config/devices.ts` 中的 `import.meta.glob` 自动加载，**无需修改任何其他文件**。

### 第二步（可选）：添加 OTA JSON 文件

如果刷机工具需要读取 OTA 信息，在 `public/` 目录下创建对应路径的 `ota.json`：

```
public/AviumUI/avium-16/lisa/ota.json
```

文件格式详见 [OTA JSON 格式](./ota-json-format.md)。可以使用 `scripts/generate_ota_json.py` 脚本自动生成，详见[生成 OTA JSON](./generate-ota-json.md)。

## 添加新 ROM 系统

在现有设备的 JSON 文件中，向 `systems` 数组追加一个新对象即可：

```json
{
  "codename": "nabu",
  "name": "Xiaomi Pad 5",
  "systems": [
    {
      "name": "AviumUI",
      "versions": [ ... ]
    },
    {
      "name": "LineageOS",
      "versions": [
        {
          "version": "lineage-22",
          "label": "LineageOS 22.1",
          "status": "active",
          "releases": [
            {
              "date": "2026-03-01",
              "changes": ["初始构建"]
            }
          ]
        }
      ]
    }
  ]
}
```

## 添加新版本

在对应系统的 `versions` 数组中追加一个新版本对象：

```json
{
  "version": "avium-17",
  "label": "类原生 AviumUI 17",
  "otaUrl": "/AviumUI/avium-17/nabu/ota.json",
  "status": "need_test",
  "releases": [
    {
      "date": "2026-06-01",
      "changes": ["升级至 Android 17 基础版本"]
    }
  ]
}
```

## 更新现有版本的更新日志

直接向对应版本的 `releases` 数组中追加一条新记录即可，例如：

```json
{
  "date": "2026-03-10",
  "changes": [
    "上游代码:",
    "1. 更新安全补丁",
    "内核:",
    "1. 修复已知崩溃问题"
  ]
}
```

> **技巧**：`changes` 字段支持 HTML 内联标签，例如：
> - `<a href="..." target="_blank">链接文字</a>`
> - `<code>代码片段</code>`
> - `<s>删除线文字</s>`

## 验证

修改完成后，运行开发服务器检查展示效果：

```bash
npm run dev
```

访问对应设备路径，确认更新日志正常显示。如需检查类型，也可运行：

```bash
npm run type-check
```
