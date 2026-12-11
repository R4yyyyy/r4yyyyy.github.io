---
layout: post
title: "用 GitHub Pages 和 Jekyll 搭建个人博客"
description: "从创建仓库到发表第一篇 Markdown 文章，介绍如何在 GitHub 网页上搭建并维护个人博客。"
date: 2026-12-11 00:00:00 +0800
---

想开一个博客，可以从三个文件开始。把源码放在 GitHub 仓库，Jekyll 会把 Markdown 文章和页面模板生成静态网页，GitHub Pages 负责发布。下面用仓库分支作为发布来源，全程可以在 GitHub 网页上完成。

## 1. 创建个人站点仓库

在 GitHub 新建一个仓库，把名称设为 `你的用户名.github.io`，用户名按小写填写。比如用户名是 `example-user`，仓库名就是 `example-user.github.io`，博客地址是 `https://example-user.github.io/`。使用 GitHub Free 时，把仓库设为公开。创建时可以勾选 **Add README**，GitHub 会同时创建默认分支。下文以 `main` 为例。

## 2. 添加配置和首页

在仓库中选择 **Add file → Create new file**。先在根目录创建 `_config.yml`，设置站名、时区、主题和文章链接格式。这个最小示例使用 GitHub Pages 支持的 Minima 主题。

```yaml
title: "我的博客"
lang: zh-CN
timezone: Asia/Shanghai
theme: minima
permalink: /posts/:title/
```

再创建根目录下的 `index.html`。文件开头两行 `---` 之间是 Jekyll 的 Front Matter，用来指定页面布局。下面的 Liquid 循环会替你生成文章列表，今后发文时首页会自动更新。

{% raw %}
```html
---
layout: default
---
<h1>{{ site.title | escape }}</h1>
<ul>
  {% for post in site.posts %}
    <li>
      <a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a>
    </li>
  {% endfor %}
</ul>
```
{% endraw %}

## 3. 写一篇 Markdown 文章

创建文件时，在文件名栏输入完整路径，例如 `_posts/2026-12-11-hello-world.md`。Jekyll 用文件名开头的日期判断文章什么时候发布，用后面的 `hello-world` 生成链接。正式发文时，把示例日期改成当天或更早的日期。文章标题可以直接写中文。

```markdown
---
layout: post
title: "你好，世界"
description: "这是我的第一篇博客文章。"
---

今天开了一个博客，打算用它记录我的学习和实践。
```

将文件提交到发布分支。以上面的链接规则为例，这篇文章发布后可以在 `/posts/hello-world/` 找到。

## 4. 配置 GitHub Pages 并验证

打开仓库的 **Settings → Pages**。在 **Build and deployment** 中把 **Source** 设为 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)`，再保存。如果页面已经显示从 `main` 根目录发布，可以直接去 **Actions** 查看最新一次 `pages build and deployment`。

等待部署完成后，用 **Settings → Pages** 里的 **Visit site** 打开网站。确认首页出现文章标题，再点击标题检查正文。这比只看部署成功更容易发现文章路径或模板问题。

## 之后怎么维护

- **发新文章**时，在 `_posts` 下新增 Markdown 文件。尽量保持已经发布的文件名稳定，改名可能会改变文章链接。
- **修改站名或简介**时，编辑 `_config.yml`。个人简介可以另写成 `about.md`，方便单独维护。
- **首页能打开但找不到文章**时，检查文件是否在 `_posts`、文件名是否符合 `YYYY-MM-DD-名称.md`、日期是否在未来，以及文件顶部是否有完整的 Front Matter。
- **提交后网页没有更新**时，先确认改动已提交到 Pages 的发布分支，再看 **Actions** 中的最新日志。日志通常能定位 YAML 缩进、布局名拼写或文件路径问题。

[GitHub Pages 发布配置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)与[在 Jekyll 站点中添加内容](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/adding-content-to-your-github-pages-site-using-jekyll)记录了对应的页面设置和文章格式。
