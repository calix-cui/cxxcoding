# UI 设计资产

## 原始资料与中文释义

资料查阅于 2026-12-11。

| 来源 | 关键原文 | 释义与适用条件 |
| --- | --- | --- |
| GitHub，[Primer Primitives](https://github.com/primer/primitives#usage) | “a unified semantic scale” | 用同一套间距刻度设置 `gap`、`padding` 和 `margin`，组件可以表达不同的疏密，同时保留统一节奏。 |
| Adam Argyle，[Open Props](https://github.com/argyleink/open-props#open-source-css-variables) | “Open Source CSS Variables” | 用原生 CSS 自定义属性组织字号、尺寸、边框和阴影等值，页面可以按需组合。 |
| W3C，[WCAG 2.2 文字对比度](https://www.w3.org/TR/WCAG22/#contrast-minimum)及[非文字对比度](https://www.w3.org/TR/WCAG22/#non-text-contrast) | “at least 3:1 against adjacent color(s)” | 普通文字与背景的 AA 最低对比度为 4.5:1，大号文字为 3:1。辨识可用控件及状态所必需的视觉线索，与相邻颜色至少为 3:1。 |

## 本项目的取舍

初始资产采用一套间距刻度，并按用途命名主题色。主操作背景、按钮文字和焦点环各有定义，修改主色时可核对相邻颜色。项目自行选定具体数值，让示例直接引用本地 CSS，离线也能使用。[初始设计资产与 HTML 示例](../DesignAssets/README.md)

本项目约定优先复用本地已有资产。用户明确指出某项调整要沉淀时，再原位修改对应共享定义，使后续页面自动继承这项选择。[UI 设计 Prompt](../Prompts/UI设计.md)
