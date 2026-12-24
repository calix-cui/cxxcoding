---
status: draft
slug: db-index
title: 索引是怎么工作的？
date: '2026-04-12'
tags: [PostgreSQL]
summary: 从一条按日期查文章的查询，理解数据库怎样减少读取的数据量。
---

首页只展示最新的三篇文章。如果已经发布了几万篇，数据库怎样找到需要的三行？

## 一次按日期的查询

假设 `posts` 表里只存已发布的文章，每篇的发布时间都不同。先按发布时间从晚到早排列，再取前三行。

```sql
SELECT title
FROM posts
ORDER BY published_at DESC
LIMIT 3;
```

如果没有可用的索引，数据库可能需要检查整张表。即使已经读到三篇文章，下一篇仍有可能比它们更新。

## 索引可以做什么

给发布时间建一个 B 树索引，让数据库能按发布时间的顺序查找记录。

```sql
CREATE INDEX posts_published_at_idx
ON posts (published_at DESC);
```

| 字段 | 类型 | 用途 |
| --- | --- | --- |
| `published_at` | `timestamp` | 在索引中定位最新记录 |
| `title` | `text` | 从表里读取文章标题 |

如果 PostgreSQL 选择按这个索引扫描，就可以从最新的一端开始，取到三条可见记录后停止。

## 索引也有代价

索引要占用存储空间。新增文章或修改发布时间时，数据库还得更新索引。表很小时，直接扫描整张表可能更快。可以在查询前加上 `EXPLAIN`，看看数据库计划怎样读取这些记录。
