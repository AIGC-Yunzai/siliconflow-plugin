# Triage 标签

这些技能用五个规范化的 triage 角色来沟通。本文件把角色映射到本仓库 tracker 里实际使用的标签字符串。

本仓库用**本地 markdown** tracker，所以"标签"就是 `.scratch/<feature>/issues/` 下每个票据文件顶部 `Status:` 行的值。

| mattpocock/skills 里的标签 | 本仓库 tracker 里的标签 | 含义 |
| --- | --- | --- |
| `needs-triage` | `needs-triage` | 维护者需要评估这条 issue |
| `needs-info` | `needs-info` | 等报告者补充信息 |
| `ready-for-agent` | `ready-for-agent` | 规格已完整，可以交给 agent 独立做 |
| `ready-for-human` | `ready-for-human` | 需要人来实现 |
| `wontfix` | `wontfix` | 不打算处理 |

技能提到某个角色时（例如"打上可交给 agent 的 triage 标签"），把上表对应字符串写进票据的 `Status:` 行。
