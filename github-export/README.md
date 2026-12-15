# github-export

后台「全站内容」导出的 `site-content.json` 放在这里做版本管理。

- 导出：后台 → 全站内容 → 导出 JSON（github-export），把下载的 `site-content.json` 提交到本目录。
- 导入/恢复：后台 → 全站内容 → 导入 JSON，选择本目录的 `site-content.json`，检查后点「保存并发布」。
- 文件内容是覆盖层（各语言文案、图片、列表显隐/排序、自定义条目），不是全站源码；为空 `{}` 时前台为原始内容。
