# 高性价比人生指南 · 简版网页

这个分支是网页 https://luoenzhen.github.io/HowToLiveBetter/ 的全部文件，正文在 `main` 分支。

- `index.html`：页面，不依赖任何库。
- `data/`：由 `build.mjs` 从正文生成，不要手改。

正文更新以后，重新生成数据再提交：

```bash
git worktree add ../main-src main   # 或任何一份 main 分支的检出目录
node build.mjs ../main-src
```

正文出自[《高性价比人生指南》](https://github.com/eternity4719/HowToLiveBetter)，作者刘宇航，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
