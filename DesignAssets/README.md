# 初始 UI 设计资产

直接用浏览器打开 [index.html](index.html) 看样张。它通过相对路径加载 [ui.css](ui.css)，整个目录可离线使用。

## 接入页面

将资产目录放到项目可访问的静态资源路径，按下例引入样式表。已有主题的项目可以只取缺少的规则。

```html
<link rel="stylesheet" href="./DesignAssets/ui.css">
<main class="ui-page">
  <section class="ui-container">
    <h1 class="ui-title">账户设置</h1>
    <a class="ui-link" href="#preferences">编辑显示偏好</a>
    <h2 class="ui-heading" id="preferences">显示偏好</h2>
  </section>
</main>
```

## 维护方式

- **配色**。主操作底色用 `--ui-action`，其上文字用 `--ui-on-action`。悬停、按下、键盘焦点有各自的定义，换主题时一起核对。
- **布局与表面**。页面、组件内边距、外边距和元素间距共用间距刻度。字号、字重和行高定义文字层次，边框、圆角和阴影区分普通内容与浮层。具体取值以 `ui.css` 为准。
- **沉淀改动**。“这张卡片留白大一点”在当前页面调整。“以后所有卡片都用这个留白”则更新共享变量 `--ui-card-padding`，并核对窄屏的取值。样张引用同一份 CSS，刷新即可对照。独立复制到其他项目的样式表需自行同步。

这套起始样式采用浅色界面和青绿色主操作。间距组织借鉴 GitHub Primer，CSS 自定义属性的分类借鉴 Open Props。[来源与取舍](../Principles/UI设计资产.md)
