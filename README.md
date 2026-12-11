# 我的博客

使用 Jekyll 和 GitHub Pages 的中文个人博客。

## 发布文章

在 GitHub 打开 `_posts`，用「添加文件 → 创建新文件」创建一篇 Markdown 文章。文件名使用 `YYYY-MM-DD-article-name.md`，日期为计划发表的日期，标题可以使用中文。

```markdown
---
layout: post
title: "文章标题"
description: "首页显示的简短摘要。"
---

在这里写正文。
```

提交到 `main` 后，GitHub Pages 会重新生成首页和文章详情。修改 `_config.yml` 可以更新站名和简介，修改 `about.md` 可以更新关于页。

技术笔记可在开头配置中添加 `categories: [php]`。首页支持 `php`、`go`、`database`、`redis` 和 `queue`，省略分类的文章也会出现在「全部」。

## GitHub Pages 设置

在仓库的 Settings → Pages 中选择 Deploy from a branch，分支为 `main`，目录为 `/ (root)`。部署和构建结果可在 Actions 查看。
