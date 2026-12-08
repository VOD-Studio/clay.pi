# clay.pi

灰阶为底，一抹陶土色。移植自 [Clay 设计规范][design] 的 [Pi](https://pi.dev/) 主题：暗色 `clay` 与亮色 `clay-light`。只有两份主题 JSON，无扩展、无运行时依赖。

## 试用与安装

在本项目根目录运行。已在 **Pi 1.8.0** 验证；建议使用真彩色终端。

```sh
# 临时加载，不修改已保存的主题设置（按终端明暗自动选择）
pi --theme ./themes --use-theme clay-light/clay

# 安装到 Pi 的用户配置（记录本地路径，不复制文件）
pi install .
```

安装后，在 Pi 中打开 `/settings` → **Theme**，选择 `clay`、`clay-light`，或将自动模式的 Light 设为 `clay-light`、Dark 设为 `clay`。也可以在 Pi 的 `settings.json` 中合并这一项（自动模式格式是**亮色/暗色**）：

```json
{
  "theme": "clay-light/clay"
}
```

不想依赖本地仓库路径时，也可直接将 [`themes/clay.json`](themes/clay.json) 和 [`themes/clay-light.json`](themes/clay-light.json) 复制到 `${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}/themes/`。两种安装方法选一种，以免 Pi 报告同名主题；已经在运行的 Pi 可用 `/reload` 发现新主题。

## 配色

- 暗、亮两套共用角色映射。色值取自 clay.nvim 的 [`lua/clay/palette.lua`][palette]，正文、诊断和 Diff 都靠灰阶区分，只有字符串和 Markdown 代码使用暖灰。
- `#d97757` 用于 Pi 的焦点与 Bash 模式；思考档位以灰阶区分。Pi 会将点缀色用在部分选中项文字上，亮色变体保留原始品牌色，其在 `#f6f6f6` 上的对比度约为 2.9:1。
- 选区与搜索各用一档背景。Pi 反转搜索配色来标记当前匹配，主题无法为它另设陶土色背景。Diff 只提供新增、删除和上下文的前景色，用亮灰、较弱灰与注释灰区分；整行背景不单独配置。
- Pi 只提供一个函数色槽 `syntaxFunction`，统一使用默认 `restrained` 模式的函数调用色 `muted`，不把所有函数名染成陶土色。注释斜体、标题加粗等样式由 Pi 渲染器决定，不由主题 JSON 设置。
- 终端画布和绘制时未着色的文字仍使用终端默认颜色。建议暗色终端使用底色 `#121212`、前景 `#cccccc`，亮色使用底色 `#f6f6f6`、前景 `#333333`。主题为消息、工具块、选区和 HTML 导出设实色表面，但不修改终端背景、光标或 ANSI 调色板。

## 验证

运行 `npm test`（无需安装依赖）检查明暗映射、调色板引用、状态区分和对比度。若终端配色与建议底色不同，实际对比度也会不同。

要导出带当前 Clay 配色的 HTML，请先在会话中启用主题，再输入 `/export 路径.html`。Pi 1.8.0 的独立 `pi --export` 命令不使用当前交互主题。

[design]: https://github.com/DefectingCat/clay.nvim/blob/master/design/clay-design-system.md
[palette]: https://github.com/DefectingCat/clay.nvim/blob/master/lua/clay/palette.lua
