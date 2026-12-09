# GLOSSARY

本仓库（siliconflow-plugin）的领域词汇。只记"是什么"，不记"怎么实现"。

## 接口

- **DD 接口**：`#dd` 绘图可用的一条接口配置，包含接口格式、地址、Key、模型、CD/次数限制等，配置在锅巴的「DD接口列表」里。
- **接口格式（formatType）**：接口的协议类型。取值 `modelscope`（魔搭）、`nebius`、`openai`（OpenAI 格式绘画API）、`gemini`（Gemini 格式绘画API）。
- **OpenAI 格式绘画API**：以 `/images/generations` 接入的绘图接口，可传像素、张数。
- **Gemini 格式绘画API**：以 `/v1beta/models/{模型}:generateContent` 接入的绘图接口，只认比例，不认像素。
- **接口 Key**：一条接口的鉴权凭据；填多个时每次随机取一个。

## 指令与模式

- **仅绘画模式（paintModel）**：`#s` / `#g` 接口的一个开关。开启后只发图片、不回复文字，不保存上下文。
- **图片对话模式（useMarkdown）**：把回复渲染成一张 markdown 截图再发出去的展示模式。
- **必须返回图片（mustReturnImgRetriesTimes）**：接口级重试次数，没拿到图片就重试。
- **高级传参**：提示词里 `--键 值` 形式的额外参数，支持点号写嵌套字段。
- **额外参数（extraParams）**：锅巴接口配置里的一个 JSON 字段，优先级高于高级传参。

## 出图结果

- **inlineData**：Gemini 响应里承载图片的字段（base64 + mimeType）。
- **图片链接**：模型没有按 inlineData 返回、而是写进文字里的 markdown 图片地址。
- **参数详情**：出图成功后随合并转发一起发出的请求参数摘要。
