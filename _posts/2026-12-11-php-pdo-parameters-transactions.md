---
layout: post
categories: [php]
title: "PHP 笔记：PDO 参数绑定与事务边界"
description: "用一段文章查询代码说明值绑定、异常处理，以及多步写入时该在哪里提交事务。"
date: 2026-12-11 00:01:00 +0800
---

用 PDO 写数据库代码时，可以把两件事先定下来。查询里的业务值通过占位符传入。需要一起成功的写入使用同一个连接和事务。

## 用占位符传入查询值

假设连接已配置 `PDO::ERRMODE_EXCEPTION`，`posts.title` 是非空文本字段。下面的函数返回已发布文章的标题，查不到时返回 `null`。

```php
/**
 * 按文章编号查询已发布的标题。
 *
 * @param PDO $pdo 已启用异常模式的数据库连接
 * @param int $postId 已校验的文章编号
 * @return string|null 文章未发布或不存在时返回 null
 * @throws PDOException 查询失败时抛出
 */
function loadPublishedPostTitle(PDO $pdo, int $postId): ?string
{
    $statement = $pdo->prepare(
        'SELECT title FROM posts WHERE id = :id AND status = :status'
    );
    $statement->bindValue(':id', $postId, PDO::PARAM_INT);
    $statement->bindValue(':status', 'published', PDO::PARAM_STR);
    $statement->execute();

    $title = $statement->fetchColumn();

    return $title === false ? null : $title;
}
```

占位符对应的是一个完整的值。若请求可以选择排序字段或方向，在应用里定义允许的列名和方向，再从映射中取固定值。接口权限和文章可见性也要按业务规则单独判断。

## 让相关写入同进退

例如发布文章时，要同时更新文章状态和新增一条发布记录。用同一个连接开启事务，完成两步写入后再提交。写入失败时回滚尚未结束的事务，并让异常继续交给调用方处理。

事务范围可以从第一步必要写入开始。邮件和 HTTP 调用会拉长事务，也无法随数据库回滚。若业务要求可靠地在发布后发通知，可以在事务里追加一条待发送事件，再由后台任务发送。

[PHP 手册中的 PDO::prepare](https://www.php.net/manual/en/pdo.prepare.php) · [PDO 事务](https://www.php.net/manual/en/pdo.transactions.php)
