---
layout: post
categories: [go]
title: "Go 笔记：用 Context 传递取消和超时"
description: "从 HTTP 请求到数据库查询，记录 Context 的传递方式、取消机制和超时排查要点。"
date: 2026-12-11 00:02:00 +0800
---

接口收到请求后，数据库查询可能还在排队，客户端已经关闭了连接。把请求的 `Context` 传到查询层，可以让下游操作感知取消。每个下游调用也可以在父请求的截止时间内设定自己的耗时预算。

## 从请求传到数据库

HTTP 处理函数可以把 `r.Context()` 作为第一个参数传给业务函数。下面的示例使用 MySQL 驱动的问号占位符，把文章总数查询限制在 800 毫秒内。这个时长只是示例，实际值取决于接口的整体预算。

```go
package posts

import (
    "context"
    "database/sql"
    "time"
)

func CountPublished(ctx context.Context, db *sql.DB) (int64, error) {
    queryCtx, cancel := context.WithTimeout(ctx, 800*time.Millisecond)
    defer cancel()

    var count int64
    err := db.QueryRowContext(
        queryCtx,
        "SELECT COUNT(*) FROM posts WHERE status = ?",
        "published",
    ).Scan(&count)

    return count, err
}
```

`defer cancel()` 让函数正常返回时也能释放与子 Context 关联的资源。父请求被取消时，子 Context 会一起取消。数据库查询能否及时停止还取决于驱动对取消的支持。

## 超时与取消怎么排查

- 用 `errors.Is` 判断错误链是否包含 `context.Canceled` 或 `context.DeadlineExceeded`，再结合调用的 Context 和驱动错误定位原因。
- 查询经常超时时，先看连接池是否排队，再看 SQL 执行耗时和执行计划。
- 自己启动的 goroutine 要在等待、重试和任务循环中监听 `ctx.Done()`。取消信号需要由任务主动检查。

[Go 的 Context 包文档](https://pkg.go.dev/context) · [取消正在执行的数据库操作](https://go.dev/doc/database/cancel-operations)
