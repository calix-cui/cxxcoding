---
status: draft
slug: vue-state
title: Vue 组件里的状态管理
date: '2026-05-26'
tags: [Vue]
summary: 从一个筛选框出发，看看状态应该留在组件里，还是交给父组件。
---

文章列表里有一个筛选框。输入关键词以后，哪些组件需要知道这次变化？

## 找到状态的使用者

如果只有当前列表需要筛选，就把关键词留在列表组件里。下面的代码放在 Vue 组件的 `<script setup>` 中，模板里的输入框用 `v-model="query"` 绑定关键词。

```js
import { computed, ref } from 'vue'

const posts = ['Vue 组件里的状态管理', '索引是怎么工作的？']
const query = ref('')
const visible = computed(() =>
  posts.filter(title => title.includes(query.value.trim()))
)
```

## 区分原始值与结果

输入“索引”时，列表只显示第二篇文章。清空输入框后，两篇文章都会重新出现。模板直接遍历 `visible`，清空时只需要修改 `query`。

| 名称 | 来源 | 用途 |
| --- | --- | --- |
| `query` | 搜索框 | 保存用户输入 |
| `visible` | 计算属性 | 提供匹配的文章标题 |

## 何时需要共享

假如把搜索框移到页头，页头和列表就成了两个独立组件。把 `query` 移到它们共同的父组件，由搜索框上报输入，父组件把关键词传给列表。只有列表需要筛选结果，`visible` 仍然可以留在列表里。
