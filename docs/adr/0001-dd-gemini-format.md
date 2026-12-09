# ADR 0001 — DD 绘图新增 Gemini 格式，以及仅绘画模式的图片链接提取

日期：2026-12-09
状态：已采纳

## 背景

DD 绘图（`#dd`）原来只支持 `modelscope` / `nebius` / `openai` 三种 `formatType`。
大香蕉（`gemini-*-image`）这类模型只能走 `#g` 对话接口，拿不到 `#dd` 的预设、CD、多接口切换。

同时，部分中转站不按 `inlineData` 返回图片，而是把图片以 markdown 链接写进文字里：

```
![generated_image_1](https://vcndes-agent.vercel.app/v1/media/gg-dl?u=...)
```

`#g` 的 `paintModel`（仅绘画模式）会把它当普通文字原样发出去，用户看到一串 markdown。

## 决定

### 1. 新增 `formatType: "gemini"`，独立于 `callDrawingAPI` 的主分支

`callDrawingAPI` 已经有 300+ 行、三个格式各自的内联 fetch，继续加分支会让它更难读。
Gemini 的请求体与响应形状（`contents/parts`、混排的 `inlineData`）和 OpenAI 系差异太大，
因此单独抽成 `callGeminiDrawingAPI`，并把纯逻辑（请求体构建、宽高比折算、MIME 嗅探、响应解析）
放进一个不依赖 Yunzai 全局对象的模块，便于在没有 bot 环境时断言。

代价：DD 多了一层间接。收益：这是仓库里唯一能被单元测试直接覆盖的绘图格式。

### 2. Key 同时放 query 与 header

Google 官方认 `x-goog-api-key`，而多数中转站（new-api 系）只读 `?key=`。
两边都写不冲突，省掉"换个中转就 401"的排查。

### 3. `generationConfig` 的合并顺序：自动值 < 提示词高级参数 < 锅巴「额外参数」

提示词里 `--topP 0.5` 这类参数由 `advancedParam` 解析成 `parameters`，
但其中一部分键（宽高、张数、upimgs、负面词）已经被 DD 自己消费，转发给 Gemini 会 400，
所以按"已消费键黑名单"排除后再并入 `generationConfig`。

### 4. 宽高比：显式比例 > `WxH` 折算 > 不下发

`ratioParam` 总是返回 `ratio: "1:1"`，无法区分"默认"和"用户写了 `--1:1`"，
因此额外产出 `ratioExplicit` 标记，只有显式指定时才下发 `imageConfig.aspectRatio`。
`WxH` 语法保留（用户习惯），但只取比例，像素不发给 Gemini；为此 Gemini 不做面积裁剪。

### 5. 图片链接提取放在 `_generateGeminiPromptInternal` 内部，而不是发送前

放在发送前，`mustReturnImgRetriesTimes` 的重试逻辑看不到图片，会白白重试一次
（线上日志里就是重试 1 次后仍然"未返回图片"）。放在内部，重试循环就能识别"文本里有图"。

## 影响

- `#s` 的链接提取行为不变（仍把直链交给 `segment.image`），但图片段构造统一到了 `toImageSegment()`；提取逻辑的新增只发生在 `#g` 的仅绘画模式。
- 不预下载图片，因此链接失效时无法回退成"下载失败"提示，只能退回发送原文。
- 不校验目标地址是否为内网（自用插件，按用户决定不做 SSRF 拦截）。
