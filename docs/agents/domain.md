# 领域文档

工程类技能在探索代码库时，应该这样消费本仓库的领域文档。

## 探索之前先读这些

- 根目录的 **`GLOSSARY.md`**；或
- 根目录的 **`GLOSSARY-MAP.md`**（如果存在）：它指向每个上下文各自的 `GLOSSARY.md`，读与当前话题相关的那些。
- **`docs/adr/`**：读涉及你将要改动区域的 ADR。多上下文仓库还要看 `src/<context>/docs/adr/` 里的上下文级决策。

这些文件不存在就**静默继续**。不要指出缺失、也不要主动提议补建。`/domain-modeling` 技能（通过 `/grill-with-docs` 和 `/improve-codebase-architecture` 触达）会在真正定下词汇或决策时才懒创建它们。

## 文件结构

单上下文仓库（绝大多数）：

```
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-dd-gemini-format.md
│   └── 0002-...
└── apps/  （Yunzai 指令入口）
```

多上下文仓库（根目录存在 `GLOSSARY-MAP.md`）：

```
/
├── GLOSSARY-MAP.md
├── docs/adr/                          ← 系统级决策
└── src/
    ├── ordering/
    │   ├── GLOSSARY.md
    │   └── docs/adr/                  ← 上下文级决策
    └── billing/
        ├── GLOSSARY.md
        └── docs/adr/
```

本仓库是**单上下文**：根目录一份 `GLOSSARY.md` + 一个 `docs/adr/`。

## 使用词汇表里的词

输出里提到领域概念时（issue 标题、重构提案、假设、测试名），用 `GLOSSARY.md` 定义的词。不要漂移到词汇表明确回避的同义词。

需要的概念还没进词汇表，本身是个信号：要么你在发明项目不用的说法（再想想），要么确实有缺口（记下来交给 `/domain-modeling`）。

## 冲突要指名

输出与现有 ADR 矛盾时，明确指出来，不要悄悄覆盖：

> _与 ADR-0001（DD 绘图 Gemini 格式）冲突，但值得重开，因为……_
