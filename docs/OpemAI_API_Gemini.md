# 目录

- [目录](#目录)
- [SF插件 两种 API 接口简介](#sf插件-两种-api-接口简介)
- [API 动态](#api-动态)
  - [2026年5月10日](#2026年5月10日)
  - [2025年10月11日](#2025年10月11日)
- [`#g手办化` 接口创建教程](#g手办化-接口创建教程)
  - [配置教程](#配置教程)
- [类似 ControlNet 一般控制图片](#类似-controlnet-一般控制图片)
- [`#s手办化` 接口创建教程](#s手办化-接口创建教程)
  - [OpenAI API 接入教程](#openai-api-接入教程)
  - [OpenRouter.ai 配置教程](#openrouterai-配置教程)
  - [2025年9月5日 更新说明](#2025年9月5日-更新说明)
  - [OpenRouter.ai 配置教程](#openrouterai-配置教程-1)
- [多模态模型的更多的提示词](#多模态模型的更多的提示词)
- [DD 绘图接入 Gemini 格式](#dd-绘图接入-gemini-格式)
    - [🎨 让AI绘画成为日常，让创意永不枯竭！✨](#-让ai绘画成为日常让创意永不枯竭)

# SF插件 两种 API 接口简介

- 目前市面上存在 **OpenAI** 接口和 **GEMINI API** 接口这两种调用LLM的方式
- `#g` 接口为 SF插件 调用 **GEMINI API** 接口的命令前缀
- `#s` 接口为 SF插件 调用 **OpenAI API** 接口的命令前缀

# API 动态

## 2026年5月10日（推荐使用）

- GPT-Image-2: 推荐使用 [chatgpt2api](https://github.com/basketikun/chatgpt2api) 项目以个人学习、研究、教育用途地免费使用 `GPT-Image-2` 模型
- 部署好 [chatgpt2api](https://github.com/basketikun/chatgpt2api) 之后继续阅读[OpenAI API 配置教程](#openai-api-接入教程)接入 OpenAI API 接口

## 2025年10月11日

- 大香蕉: 推荐使用 [gcli2api](https://github.com/su-kaka/gcli2api) 以个人学习、研究、教育用途地免费使用 `gemini-2.5-flash-image-preview` 模型
- 部署好 [gcli2api](https://github.com/su-kaka/gcli2api) 之后将 GeminiCLI 转换为 **GEMINI API** 接口后继续阅读[下面](#配置教程)的教程, 其中 `接口地址` 和 `接口密钥` 填写你部署好的 [gcli2api](https://github.com/su-kaka/gcli2api) 提供的 `接口地址` 和 `接口密钥` 

# `#g手办化` 接口创建教程

## 配置教程

> [!TIP]
> 连接 Gemini 官网或使用反代
> 
> 目前（2026年5月10日）Gemini已经不提供免费的 大/小香蕉 额度了，不过还有其他方法（免费学生会员法），请大家八仙过海吧。
>

- 按照图片填入 [锅巴插件](https://github.com/guoba-yunzai/guoba-plugin)-sf插件配置-对话功能(标签页)-`模型提供商-Gemini`-接口列表 中
  - 其中接口地址留空则优先使用插件内自带的Gemini反代地址
  - 其中Key填写你的 [GeminiKey](https://aistudio.google.com/app/apikey) 或者留空使用本插件的公益站（如果还有额度的话）
 
    <img width="500" alt="image" src="https://github.com/user-attachments/assets/ac8c2bbd-b560-4023-85e5-9bb29b2e9e58" />


    其中提示词为:

    ```
    Please turn this photo into a figure. Behind it, there should be a packaging box with a large clear front window, printed character artwork, the product name, logo, barcode, a small specs or authenticity panel, and a handwriten price tag sticker on one corner. There is also a computer monitor screen at the back, showing the design sketch of the figure. In front of the box, on a round plastic base, place the figure version of the photo I gave you, and the figure must be three-dimensional. I'd like the PVC material to be clearly represented. It would be even better if the background is indoors.
    ```

- 对Bot使用 `#g手办化` 指令即可（可引用图片/附带图片/后续发送图片）

    <img width="400" alt="image" src="https://github.com/user-attachments/assets/2fd8a3a1-128b-42b2-97f0-571880399da5" />

# `#s手办化` 接口创建教程

## OpenAI API 接入教程

- 按照图片填入 [锅巴插件](https://github.com/guoba-yunzai/guoba-plugin)-sf插件配置-对话功能(标签页)-`模型提供商-OpenAI API`-接口列表 中

<img width="494" alt="image" src="https://github.com/user-attachments/assets/68631430-1c75-4475-84a0-3221c068af5d" />

- 对Bot使用该指令

<img width="614" height="563" alt="image" src="https://github.com/user-attachments/assets/ba6c6980-8c0a-4a90-8a56-eb8a89f0460b" />

- Bot返回

<img width="441" height="504" alt="image" src="https://github.com/user-attachments/assets/cd9fdc8d-ee06-432b-bde3-1049b34f9e7d" />


## OpenRouter.ai 配置教程

> [!TIP]
> 本篇无任何 **邀请码（AFF）**，纯发电
> 
> 目前（2025年9月5日）OpenRouter.ai 的 google/gemini-2.5-flash-image-preview:free 开始收费了
> 
> 不过它还有其他的免费模型，例如参考下面的**配置教程**用免费的 [DeepSeek: DeepSeek V3.1 (free)](https://openrouter.ai/deepseek/deepseek-chat-v3.1:free) 或 [Venice: Uncensored (free)](https://openrouter.ai/cognitivecomputations/dolphin-mistral-24b-venice-edition:free) 玩玩角色扮演对话... >///<

## OpenRouter.ai 配置教程

- 注册并登录 [openrouter.ai](https://openrouter.ai/)
- 创建你的 [key](https://openrouter.ai/settings/keys) 保存备用
- 打开 [models](https://openrouter.ai/models?max_price=0) 找到你想要的模型，例如现在介绍的手办化ai生图模型 [Google: Gemini 2.5 Flash Image Preview (free)](https://openrouter.ai/google/gemini-2.5-flash-image-preview:free)，点击 API 选项卡可以看到此模型的调用方式：
    ```js
    fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
        "Authorization": "Bearer <OPENROUTER_API_KEY>",
        "HTTP-Referer": "<YOUR_SITE_URL>", // Optional. Site URL for rankings on openrouter.ai.
        "X-Title": "<YOUR_SITE_NAME>", // Optional. Site title for rankings on openrouter.ai.
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        "model": "google/gemini-2.5-flash-image-preview:free",
        "messages": [
        {
            "role": "user",
            "content": [
            {
                "type": "text",
                "text": "What is in this image?"
            },
            {
                "type": "image_url",
                "image_url": {
                "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Gfp-wisconsin-madison-the-nature-boardwalk.jpg/2560px-Gfp-wisconsin-madison-the-nature-boardwalk.jpg"
                }
            }
            ]
        }
        ]
    })
    });
    ```
- 按照图片填入 [锅巴插件](https://github.com/guoba-yunzai/guoba-plugin)-sf插件配置-对话功能(标签页)-`模型提供商-OpenAI API`-接口列表 中

    <img width="800" alt="image" src="https://github.com/user-attachments/assets/11c60eea-b12a-42c1-83cd-88845558e98b" />

    <img width="800" alt="image" src="https://github.com/user-attachments/assets/28a6354a-e126-47af-bfb5-e00ee9853703" />

    其中提示词为:

    ```
    Please turn this photo into a figure. Behind it, there should be a packaging box with a large clear front window, printed character artwork, the product name, logo, barcode, a small specs or authenticity panel, and a handwriten price tag sticker on one corner. There is also a computer monitor screen at the back, showing the design sketch of the figure. In front of the box, on a round plastic base, place the figure version of the photo I gave you, and the figure must be three-dimensional. I'd like the PVC material to be clearly represented. It would be even better if the background is indoors.
    ```

- 对Bot使用 `#s手办化` 指令即可（可引用图片/附带图片/后续发送图片）

    <img width="400" alt="image" src="https://github.com/user-attachments/assets/b599b948-4ea1-4d38-826d-a164e3fb7400" />

# 类似 ControlNet 一般控制图片

> [!TIP]
> 同时适用于 `#s` 和 `#g` 接口
>

- 锅巴设置中如下，把 `必需图片` 改为 `2`

    <img width="400" alt="image" src="https://github.com/user-attachments/assets/36179ba7-7415-4e25-8c33-52d9f65b4715" />

- 对Bot使用该指令

    <img width="400" alt="image" src="https://github.com/user-attachments/assets/0cf678db-bc68-4cf4-9a87-af38b147d9fa" />

- Bot返回

    <img width="400" alt="image" src="https://github.com/user-attachments/assets/97a0a07d-e1c4-40b4-b9e0-74961ac22142" />


# 多模态模型的更多的提示词

- 参考[这篇文章](https://bytedance.larkoffice.com/docx/L4vCdah1DoDg7axVdYGcoplSn9f)

# DD 绘图接入 Gemini 格式

- 适用：`#dd` / `#d[接口]` / `#d[自定义命令]` 这套绘图指令，走 `POST {站点根}/v1beta/models/{模型}:generateContent`
- 与 `#g` 的区别：`#g` 是对话接口，这里只取图片；`#dd` 支持预设、CD/次数限制、多接口切换

## 锅巴配置

[锅巴插件](https://github.com/guoba-yunzai/guoba-plugin)-sf插件配置-`DD 绘图插件配置`-`DD接口列表` 新增一项：

| 字段 | 填法 |
| --- | --- |
| 接口 | `Gemini格式绘画API` |
| API地址 | 填站点根，例如 `https://new3.588686.xyz` 或 `https://generativelanguage.googleapis.com`；**留空 = Google 官方**。带 `/v1beta` 结尾、或直接粘贴完整 `...:generateContent?key=` 地址都能识别 |
| 接口Key | 中转站的 key（`sk-` 开头那种也行）；多个用英文逗号分隔，随机取一个 |
| 绘画模型 | `gemini-2.5-flash-image` / `gemini-nano-banana-3` 等，填模型 id，不要带 `models/` 前缀 |
| 支持图生图 | 需要引用图片改图时打开 |
| 额外参数 | JSON，会合并进 `generationConfig`，例如 `{"temperature":0.7}`、`{"imageConfig":{"aspectRatio":"16:9"}}` |
| 忽略安全拦截 | 打开后请求带 `BLOCK_NONE`；部分中转不认识该字段会直接报错，默认关闭 |

> Key 会同时放在 `?key=` 查询串和 `x-goog-api-key` 请求头里，官方与各类中转都能用。

## 出图比例

Gemini 只认比例，不认像素：

- 用 `--16:9` 这种语法指定比例，可用：`1:1 2:3 3:2 3:4 4:3 4:5 5:4 9:16 16:9 21:9`
- 写 `2048*2048` 这类像素不会下发，只会折算成最接近的比例（`2048*1152` → `16:9`）
- 不写就不下发 `imageConfig`，由模型自己决定
- 写 `5张` 不会额外扣额度（一次请求算一次），但这句话会**原样带给模型**，它可能真的给你画 5 张；想要几张就直接在提示词里说清楚
- 图生图只接受 PNG / JPEG / WEBP，GIF、BMP 会被上游拒绝（插件会直接提示，不会白发一次请求）

## 提示词里的高级参数

`--键 值` 会并入 `generationConfig`（支持点号写嵌套字段），已被 DD 消费的参数（`宽高/张数/upimgs/ntags`）不会转发：

```
#dd 一只猫 --topP 0.5 --temperature 1.2
#dd 一只猫 --imageConfig.aspectRatio 21:9
```

同一份配置里，锅巴的「额外参数」优先级最高，可以覆盖上面的自动值。

## 模型只返回文字 / 被拦截时

- 只返回文字 → 直接把文字当失败原因回给用户（截断 200 字），不会静默失败
- `finishReason` 为 `SAFETY` / `IMAGE_SAFETY` / `PROHIBITED_CONTENT` / `RECITATION` 等 → 回对应的中文提示
- 想放宽限制：打开「忽略安全拦截」，或换一个不拦的中转

## 相关的 `#s` / `#g` 行为

`#s` / `#g` 的接口开启 **仅绘画模式**（`paintModel`）后，如果模型没有按 `inlineData` 返回图片、而是把图片以 markdown 链接塞在文字里（例如 `![generated_image_1](https://.../gg-dl?u=...)`），插件会把链接提取出来直接发给 QQ，而不是把 markdown 原文吐出来。一张都没提取到时会退回发送原文，至少还能点链接。

---

<div align="center">

### 🎨 让AI绘画成为日常，让创意永不枯竭！✨

**[📚 查看插件主页](/) | [💬 加入交流群](https://qm.qq.com/q/unjAw930RO) | [⭐ 给个Star](/)**

</div>

