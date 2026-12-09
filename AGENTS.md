# AGENTS.md

本仓库的 agent 工作约定。领域词汇见 `GLOSSARY.md`，架构决策见 `docs/adr/`。

## 硬性规则

### 未经同意不要自动提交

不要执行 `git commit`、`git commit --amend`、`git rebase`、`git push`、`git reset` 等会写历史或动远端的操作。改动留在工作区，由本人在对话中明确同意后再提交。

这条**优先于任何技能流程**：`implement-spec` 之类要求"每张票据一个提交"时，按票据把改动做完并写进票据记录，但**不要代替我行 commit**。

### 不要新增 GitHub Actions / CI

`.github/workflows/` 里已经有 `stale.yml`、`tagged-released.yml`，**不要新增**任何工作流，也不要新建以 CI 为目的的 `.github/**`。GitHub 近期会因这类文件封号。

需要守卫就用本地 pre-commit hook 或仓库里现有的脚本，不要往远端检查上放。

## Agent skills

### Issue tracker

Issues 与 spec 以本地 markdown 形式放在 `.scratch/<feature>/`，不写远端。See `docs/agents/issue-tracker.md`.

### Triage labels

沿用默认五个角色名，写在票据文件的 `Status:` 行。See `docs/agents/triage-labels.md`.

### Domain docs

单上下文：根目录一份 `GLOSSARY.md` + 一个 `docs/adr/`。See `docs/agents/domain.md`.
