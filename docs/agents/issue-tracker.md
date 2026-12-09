# Issue tracker：本地 Markdown

本仓库的 issue 与 spec 以 markdown 文件形式放在 `.scratch/` 下。

## 约定

- 一个功能一个目录：`.scratch/<feature-slug>/`
- spec 是 `.scratch/<feature-slug>/spec.md`
- 实现票据一个文件一张，放在 `.scratch/<feature-slug>/issues/<NN>-<slug>.md`，从 `01` 编号；不要写成一个大文件
- triage 状态写在每个票据文件靠顶部的 `Status:` 行（角色字符串见 `triage-labels.md`）
- 讨论与历史追加到文件底部的 `## Comments` 标题下

## 技能说"发布到 issue tracker"时

在 `.scratch/<feature-slug>/` 下新建文件（目录不存在就建）。

## 技能说"取回对应票据"时

读它给出的路径。用户通常会直接给路径或票据编号。

## Wayfinding 操作

`/wayfinder` 使用。**map** 是一个文件，每张票据对应一个 **child** 文件。

- **Map**：`.scratch/<effort>/map.md`（Notes / Decisions-so-far / Fog 三段正文）
- **Child 票据**：`.scratch/<effort>/issues/NN-<slug>.md`，从 `01` 编号，问题写在正文里。`Type:` 行记录票据类型（`research`/`prototype`/`grilling`/`task`）；`Status:` 行记录 `claimed`/`resolved`
- **阻塞**：靠顶部的 `Blocked by: NN, NN` 行。它列出的文件全部 `resolved` 后，票据才算解除阻塞
- **Frontier**：扫 `.scratch/<effort>/issues/` 里未关闭、未阻塞、未被认领的文件；编号小的优先
- **认领**：动手前先把 `Status:` 改成 `claimed` 并保存
- **解决**：在 `## Answer` 标题下追加答案，把 `Status:` 改成 `resolved`，再把一条指向上下文（要点 + 链接）的记录追加到 `map.md` 的 Decisions-so-far

## 本仓库补充说明

- `.scratch/` 是工作材料，已写进 `.gitignore`，不入库。
- 本仓库是 Yunzai 插件。"关闭票据"指的是：改动做完、在票据的 `## Answer` 里记清改了哪些文件与行为；**提交由用户同意后手动执行**，commit hash 由用户回填到 `Commit:` 行。agent 不要自己 commit（见 `AGENTS.md` 的硬性规则）。
