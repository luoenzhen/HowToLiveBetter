# 高性价比人生指南 · 简版网页

这个分支是网页 https://luoenzhen.github.io/HowToLiveBetter/ 的全部文件，正文在 `main` 分支。

- `index.html`：页面，不依赖任何库。
- `data/`：由 `build.mjs` 从正文生成，不要手改。

- `manifest.webmanifest`、`icons/`：装到桌面时用的名字和图标。
- `sw.template.js`：离线缓存。`sw.js` 由 `build.mjs` 从它生成，不要手改。

正文、页面、图标，随便改了哪一样，都要重新生成再提交。不跑这一步，装过的人看不到新版：

```bash
git worktree add ../main-src main   # 或任何一份 main 分支的检出目录
node build.mjs ../main-src
```

正文出自[《高性价比人生指南》](https://github.com/eternity4719/HowToLiveBetter)，作者刘宇航，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
