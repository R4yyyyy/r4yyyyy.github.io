---
layout: post
categories: [database]
title: "数据库笔记：从查询语句设计 MySQL 联合索引"
description: "以文章列表为例，理解联合索引的列顺序、最左前缀和 EXPLAIN 的常用检查项。"
date: 2026-12-11 00:03:00 +0800
---

给文章表加索引，可以先选出最常执行的查询。假设后台常按租户和状态列出文章，再按发布时间倒序取最近 20 条。

```sql
SELECT id, title, published_at
FROM posts
WHERE tenant_id = 42 AND status = 'published'
ORDER BY published_at DESC, id DESC
LIMIT 20;
```

把 `id` 加入排序，可以在多篇文章发布时间相同的情况下得到稳定顺序。这个查询的一种候选索引如下。

```sql
CREATE INDEX idx_posts_tenant_status_published_id
ON posts (tenant_id, status, published_at DESC, id DESC);
```

## 为什么按这个顺序

前两列对应等值条件。数据库定位到匹配的租户和状态后，有机会按索引中的时间和编号顺序读取前 20 条。最左前缀意味着索引可用于以 `tenant_id` 开头的一组查询。只筛选 `status` 的列表要按它自己的访问模式看执行计划。示例查询还要读取 `title`，因此所选列并未全部被这个索引覆盖。

## 用执行计划验证

在查询前加上 `EXPLAIN`，查看实际选中的 `key`、预计检查的 `rows`，以及 `Extra` 是否出现 `Using filesort`。测试库的数据分布接近生产时，执行计划更有参考价值。

MySQL 8.4 的 `EXPLAIN ANALYZE` 会实际执行查询并显示耗时、行数和循环次数，适合用代表性数据测量。新增索引也占磁盘空间，并增加写入时的维护成本。对照执行计划和实测结果，再决定保留哪些索引。

[MySQL 联合索引文档](https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html) · [EXPLAIN 文档](https://dev.mysql.com/doc/refman/8.4/en/explain.html)
