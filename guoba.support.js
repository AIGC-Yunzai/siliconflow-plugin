import Config from "./components/Config.js";
import lodash from "lodash";
import path from "path";
import { pluginRoot } from "./model/path.js";

const geminiModelsByFetch = Config.getConfig()?.geminiModelsByFetch

export function supportGuoba() {
  // /** 群列表（每个Bot-qq单独设置） */
  // let groupList_botUni = Array.from(Bot.gl.values())
  // groupList_botUni = groupList_botUni.map(item => item = { label: `${item.bot_id || Bot.uin}-${item.group_name}-${item.group_id}`, value: `${item.bot_id || Bot.uin}:${item.group_id}` })
  /** 群列表（仅群号） */
  let groupList_total = Array.from(Bot.gl.values())
  groupList_total = groupList_total.map(item => item = { label: `${item.group_name} - ${item.group_id}`, value: item.group_id.toString() })
  /** 私聊 - 8888 */
  // groupList_total = [{ label: "私聊 - 8888", value: "8888" }, ...groupList_total]
  return {
    pluginInfo: {
      name: 'SF-plugin',
      title: 'SF插件',
      author: ['@Misaka20002', '@syfantasy', '@eggacheb'],
      authorLink: ['https://github.com/Misaka20002', 'https://github.com/syfantasy', 'https://github.com/eggacheb'],
      link: 'https://github.com/Misaka20002/siliconflow-plugin',
      isV3: true,
      isV2: false,
      showInMenu: true,
      description: '基于 Yunzai 的 Synaptic Fusion 插件。SF插件——对接万物',
      // 显示图标，此为个性化配置
      // 图标可在 https://icon-sets.iconify.design 这里进行搜索
      icon: 'fluent-emoji-flat:artist-palette',
      // 图标颜色，例：#FF0000 或 rgb(255, 0, 0)
      iconColor: '#000000',
      // 如果想要显示成图片，也可以填写图标路径（绝对路径）
      iconPath: path.join(pluginRoot, 'resources/readme/girl.png'),
    },
    configInfo: {
      schemas: [
        {
          label: '绘画功能',
          component: 'SOFT_GROUP_BEGIN'
        },
        {
          component: "Divider",
          label: "Siliconflow 相关配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "sfBaseUrl",
          label: "SF接口地址",
          bottomHelpMessage: "设置SF接口地址；用于画图和翻译",
          component: "Input",
          componentProps: {
            placeholder: 'https://api.siliconflow.cn/v1',
          },
        },
        {
          field: "sf_keys",
          label: "sf keys",
          bottomHelpMessage: "设置sf的key；登录https://cloud.siliconflow.cn/account/ak 后获取API密钥；用于免费/收费画图；设置多个时可并发；配置/使用教程看帮助页",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "sf_key",
                label: "sf key",
                required: true,
                component: "Input",
                bottomHelpMessage: "登录https://cloud.siliconflow.cn/account/ak 后获取API密钥；",
                componentProps: {
                  placeholder: "sk-xxxxxxxxxxxxxxxxxxxxxxxx",
                },
              },
              {
                field: "name",
                label: "名称",
                component: "Input",
                required: false,
              },
              {
                field: "remark",
                label: "备注",
                component: "Input",
                required: false,
              },
              {
                field: "isDisable",
                label: "是否禁用",
                component: "Switch",
                required: false,
              },
            ],
          },
        },
        {
          field: "free_mode",
          label: "SF大图模式",
          bottomHelpMessage: "开启后可以绘制更大的图片和更多的步数；注意额度消耗；指令：2048*1536 或 步数30",
          component: "Switch",
        },
        {
          field: "num_inference_steps",
          label: "SF推理步数",
          bottomHelpMessage: "设置默认推理步数；注意额度消耗",
          component: "InputNumber",
          componentProps: {
            min: 1,
            step: 1,
          },
        },
        {
          field: "imageModel",
          label: "SF绘图模型",
          bottomHelpMessage: "SF设置绘图模型；只能选择/填写1个模型；可用模型来自 https://cloud.siliconflow.cn/models?types=to-image ",
          component: "Select",
          componentProps: {
            mode: 'tags',
            maxTagCount: 1,
            options: [
              { label: "stabilityai/stable-diffusion-2-1（免费/图生图）", value: "stabilityai/stable-diffusion-2-1" },
              { label: "stabilityai/stable-diffusion-3-medium（免费/图生图）", value: "stabilityai/stable-diffusion-3-medium" },
              { label: "stabilityai/stable-diffusion-3-5-large（免费/图生图）", value: "stabilityai/stable-diffusion-3-5-large" },
              { label: "stabilityai/stable-diffusion-xl-base-1.0（免费/图生图）", value: "stabilityai/stable-diffusion-xl-base-1.0" },
              { label: "deepseek-ai/Janus-Pro-7B（免费）", value: "deepseek-ai/Janus-Pro-7B" },
              { label: "black-forest-labs/FLUX.1-schnell（免费）", value: "black-forest-labs/FLUX.1-schnell" },
              { label: "black-forest-labs/FLUX.1-dev", value: "black-forest-labs/FLUX.1-dev" },
              { label: "LoRA/black-forest-labs/FLUX.1-dev", value: "LoRA/black-forest-labs/FLUX.1-dev" },
              { label: "black-forest-labs/FLUX.1-pro", value: "black-forest-labs/FLUX.1-pro" },
              { label: "Pro/black-forest-labs/FLUX.1-schnell", value: "Pro/black-forest-labs/FLUX.1-schnell" },
              { label: "stabilityai/stable-diffusion-3-5-large-turbo", value: "stabilityai/stable-diffusion-3-5-large-turbo" },
              { label: "Kwai-Kolors/Kolors（免费/图生图）", value: "Kwai-Kolors/Kolors" },
              { label: "Qwen/Qwen-Image", value: "Qwen/Qwen-Image" },
              { label: "Qwen/Qwen-Image-Edit（图生图）", value: "Qwen/Qwen-Image-Edit" },
              { label: "Qwen/Qwen-Image-Edit-2509（图生图）", value: "Qwen/Qwen-Image-Edit-2509" },
              { label: "Tongyi-MAI/Z-Image-Turbo", value: "Tongyi-MAI/Z-Image-Turbo" },
              { label: "Tongyi-MAI/Z-Image", value: "Tongyi-MAI/Z-Image" },
              { label: "baidu/ERNIE-Image-Turbo", value: "baidu/ERNIE-Image-Turbo" },
              // 添加图生图模型后，还需要添加正则表达式： SF_Painting.js 处理支持图生图模型 match(/.../)
            ],
          },
        },
        {
          field: "generatePrompt",
          label: "开启自动提示词",
          bottomHelpMessage: "sf启用自动提示词；在画图时根据文本自动使用提示词模型生成英文提示词",
          component: "Switch",
        },
        {
          field: "sf_textToPaint_Prompt",
          label: "绘画提示词设定",
          bottomHelpMessage: "sf自定义你的提示词prompt",
          component: "InputTextArea",
        },
        {
          field: "translateModel",
          label: "绘画提示词模型",
          bottomHelpMessage: "sf在画图时输入的提示词是中文的时候自动使用提示词模型，同步自 https://cloud.siliconflow.cn/models?types=chat ",
          component: "Select",
          componentProps: {
            options: [
              { label: "01-ai/Yi-1.5-6B-Chat（免费）", value: "01-ai/Yi-1.5-6B-Chat" },
              { label: "01-ai/Yi-1.5-9B-Chat-16K（免费）", value: "01-ai/Yi-1.5-9B-Chat-16K" },
              { label: "Vendor-A/Qwen/Qwen2-72B-Instruct（免费）", value: "Vendor-A/Qwen/Qwen2-72B-Instruct" },
              { label: "Qwen/Qwen2-1.5B-Instruct（免费）", value: "Qwen/Qwen2-1.5B-Instruct" },
              { label: "Qwen/Qwen2-7B-Instruct（免费）", value: "Qwen/Qwen2-7B-Instruct" },
              { label: "Qwen/Qwen2.5-7B-Instruct（免费）", value: "Qwen/Qwen2.5-7B-Instruct" },
              { label: "Qwen/Qwen2.5-Coder-7B-Instruct（免费）", value: "Qwen/Qwen2.5-Coder-7B-Instruct" },
              { label: "THUDM/chatglm3-6b（免费）", value: "THUDM/chatglm3-6b" },
              { label: "THUDM/glm-4-9b-chat（免费）", value: "THUDM/glm-4-9b-chat" },
              { label: "internlm/internlm2_5-7b-chat（免费）", value: "internlm/internlm2_5-7b-chat" },
              { label: "meta-llama/Meta-Llama-3.1-8B-Instruct（免费）", value: "meta-llama/Meta-Llama-3.1-8B-Instruct" },
              { label: "google/gemma-2-9b-it（免费）", value: "google/gemma-2-9b-it" },
              { label: "AIDC-AI/Marco-o1（免费）", value: "AIDC-AI/Marco-o1" },
              { label: "deepseek-ai/DeepSeek-R1-Distill-Llama-8B（免费）", value: "deepseek-ai/DeepSeek-R1-Distill-Llama-8B" },
              { label: "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B（免费）", value: "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B" },
              { label: "deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B（免费）", value: "deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B" },
              { label: "deepseek-ai/DeepSeek-V3", value: "deepseek-ai/DeepSeek-V3" },
              { label: "deepseek-ai/DeepSeek-R1", value: "deepseek-ai/DeepSeek-R1" },
              { label: "Pro/deepseek-ai/DeepSeek-R1", value: "Pro/deepseek-ai/DeepSeek-R1" },
              { label: "Pro/deepseek-ai/DeepSeek-V3", value: "Pro/deepseek-ai/DeepSeek-V3" },
              { label: "deepseek-ai/DeepSeek-V2-Chat", value: "deepseek-ai/DeepSeek-V2-Chat" },
              { label: "deepseek-ai/DeepSeek-Coder-V2-Instruct", value: "deepseek-ai/DeepSeek-Coder-V2-Instruct" },
              { label: "deepseek-ai/DeepSeek-V2.5", value: "deepseek-ai/DeepSeek-V2.5" },
              { label: "deepseek-ai/deepseek-vl2（视觉）", value: "deepseek-ai/deepseek-vl2" },
              { label: "01-ai/Yi-1.5-34B-Chat-16K", value: "01-ai/Yi-1.5-34B-Chat-16K" },
              { label: "DianXin/DianXin-V1-Chat", value: "DianXin/DianXin-V1-Chat" },
              { label: "Pro/01-ai/Yi-1.5-6B-Chat", value: "Pro/01-ai/Yi-1.5-6B-Chat" },
              { label: "Pro/01-ai/Yi-1.5-9B-Chat-16K", value: "Pro/01-ai/Yi-1.5-9B-Chat-16K" },
              { label: "Pro/Qwen/Qwen2-1.5B-Instruct", value: "Pro/Qwen/Qwen2-1.5B-Instruct" },
              { label: "Pro/Qwen/Qwen2-7B-Instruct", value: "Pro/Qwen/Qwen2-7B-Instruct" },
              { label: "Pro/Qwen/Qwen2.5-7B-Instruct", value: "Pro/Qwen/Qwen2.5-7B-Instruct" },
              { label: "Qwen/Qwen2-57B-A14B-Instruct", value: "Qwen/Qwen2-57B-A14B-Instruct" },
              { label: "Qwen/Qwen2-72B-Instruct", value: "Qwen/Qwen2-72B-Instruct" },
              { label: "Qwen/Qwen2-Math-72B-Instruct", value: "Qwen/Qwen2-Math-72B-Instruct" },
              { label: "Qwen/Qwen2.5-14B-Instruct", value: "Qwen/Qwen2.5-14B-Instruct" },
              { label: "Qwen/Qwen2.5-32B-Instruct", value: "Qwen/Qwen2.5-32B-Instruct" },
              { label: "Qwen/Qwen2.5-72B-Instruct", value: "Qwen/Qwen2.5-72B-Instruct" },
              { label: "Qwen/Qwen2.5-72B-Instruct-128K", value: "Qwen/Qwen2.5-72B-Instruct-128K" },
              { label: "Qwen/Qwen2.5-Math-72B-Instruct", value: "Qwen/Qwen2.5-Math-72B-Instruct" },
              { label: "Qwen/QwQ-32B-Preview", value: "Qwen/QwQ-32B-Preview" },
              { label: "Qwen/QVQ-72B-Preview（视觉）", value: "Qwen/QVQ-72B-Preview" },
              { label: "Qwen/Qwen2.5-Coder-32B-Instruct", value: "Qwen/Qwen2.5-Coder-32B-Instruct" },
              { label: "Qwen/Qwen2-VL-72B-Instruct（视觉）", value: "Qwen/Qwen2-VL-72B-Instruct" },
              { label: "Pro/Qwen/Qwen2-VL-7B-Instruct（视觉）", value: "Pro/Qwen/Qwen2-VL-7B-Instruct" },
              { label: "Pro/THUDM/chatglm3-6b", value: "Pro/THUDM/chatglm3-6b" },
              { label: "Pro/THUDM/glm-4-9b-chat", value: "Pro/THUDM/glm-4-9b-chat" },
              { label: "internlm/internlm2_5-20b-chat", value: "internlm/internlm2_5-20b-chat" },
              { label: "OpenGVLab/InternVL2-26B（视觉）", value: "OpenGVLab/InternVL2-26B" },
              { label: "Pro/OpenGVLab/InternVL2-8B（视觉）", value: "Pro/OpenGVLab/InternVL2-8B" },
              { label: "meta-llama/Llama-3.3-70B-Instruct", value: "meta-llama/Llama-3.3-70B-Instruct" },
            ],
          },
        },
        {
          component: "Divider",
          label: "MJ 相关配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "mj_apiBaseUrl",
          label: "MJ接口地址",
          bottomHelpMessage: "设置MJ接口地址，用于MJ画图；可选：https://ai.trueai.org （免费无key但每一张图片5分钟）",
          component: "Input",
          componentProps: {
            placeholder: 'https://ai.trueai.org',
          },
        },
        {
          field: "mj_apiKey",
          label: "MJ接口Key",
          bottomHelpMessage: "你的账户的API Key",
          component: "Input",
          componentProps: {
            placeholder: 'sk-xxxxxxxxxxxxxxxxxxxxxxxx',
          },
        },
        {
          field: "mj_mode",
          label: "MJ绘画模式",
          bottomHelpMessage: "MJ绘画模式",
          component: "Select",
          componentProps: {
            options: [
              { label: "fast", value: "fast" },
              { label: "slow", value: "slow" },
            ],
          },
        },
        {
          field: "mj_translationEnabled",
          label: "MJ自动提示词",
          bottomHelpMessage: "启用自动提示词；在画图时根据文本自动使用提示词模型生成英文提示词",
          component: "Switch",
        },
        {
          field: "mj_translationBaseUrl",
          label: "MJ提示词接口地址",
          bottomHelpMessage: "填写提供标准openAI API的接口地址",
          component: "Input",
          componentProps: {
            placeholder: 'https://',
          },
        },
        {
          field: "mj_translationKey",
          label: "MJ提示词接口Key",
          bottomHelpMessage: "填写提供标准openAI API的接口Key",
          component: "Input",
          componentProps: {
            placeholder: 'sk-xxxxxxxxxxxxxxxxxxxxxxxx',
          },
        },
        {
          field: "mj_translationModel",
          label: "MJ提示词模型",
          bottomHelpMessage: "填写提供标准openAI API的接口的模型",
          component: "Input",
          componentProps: {
            placeholder: 'gpt-4o',
          },
        },
        {
          component: "Divider",
          label: "绘画限制",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: 'sf_cdtime',
          label: 'CD时间',
          helpMessage: '单位：秒',
          bottomHelpMessage: 'sf绘图/mj绘图 的CD时间，设置为0则无限制',
          component: "InputNumber",
          componentProps: {
            min: 0,
            step: 1,
          },
        },
        {
          field: 'sf_dailyLimit',
          label: '次数限制',
          bottomHelpMessage: 'sf绘图/mj绘图 的每日限制次数，设置为0则无限制，设置为-1则仅限无限制用户使用',
          component: "InputNumber",
          componentProps: {
            min: -1,
            step: 1,
          },
        },
        {
          field: 'sf_unlimitedUsers',
          label: '无限制用户ID',
          bottomHelpMessage: '主人与无限制用户无CD次数限制，填写用户ID/QQ号',
          component: "GTags",
          componentProps: {
            placeholder: '请输入用户ID/QQ号',
            allowAdd: true,
            allowDel: true,
            valueParser: ((value) => value.split(',') || []),
          },
        },
        {
          field: 'sf_onlyGroupID',
          label: '白名单群',
          bottomHelpMessage: '仅白名单群可以使用此接口，留空则所有群可用；私聊用群号8888代替',
          component: 'Select',
          componentProps: {
            allowAdd: true,
            allowDel: true,
            mode: 'multiple',
            options: [{ label: "私聊 - 8888", value: "8888" }, ...groupList_total]
          }
        },
        {
          component: "Divider",
          label: "DD 绘图插件配置🍓",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "dd_APIList",
          label: "DD接口列表",
          bottomHelpMessage: "设置DD绘图的API接口列表，可添加多个接口配置；支持绘画高级语法：查看 配置/使用教程看帮助页",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "formatType",
                label: "接口",
                component: "Select",
                required: true,
                componentProps: {
                  options: [
                    { label: "魔搭modelscope", value: "modelscope" },
                    { label: "Nebius", value: "nebius" },
                    { label: "OpenAI格式绘画API", value: "openai" },
                    { label: "Gemini格式绘画API", value: "gemini" },
                  ],
                },
              },
              {
                field: "baseUrl",
                label: "API地址",
                component: "Input",
                bottomHelpMessage: "OpenAI格式填以 /v1 结尾的地址（如 https://api.openai.com/v1），留空则为 OpenAI 官方；Gemini格式填站点根地址（如 https://generativelanguage.googleapis.com 或你的中转站根域名），留空则为 Google 官方；此接口对比#s接口可以使用 2160*3840 或 5张 的语法强制控制宽高（Gemini 格式只认比例、不认张数，像素仅用于折算比例）",
                componentProps: {
                  placeholder: 'https://api.openai.com/v1',
                },
              },
              {
                field: "apiKey",
                label: "接口Key",
                component: "InputPassword",
                bottomHelpMessage: "设置接口Key，有多个key用英文逗号分割",
                componentProps: {
                  placeholder: 'sk-xxxxxxxxxxxxxxxxxxxxxxxx',
                },
              },
              {
                field: "model",
                label: "绘画模型",
                component: "Input",
                required: true,
                bottomHelpMessage: "设置模型名称，例如：Qwen/Qwen-Image；Gemini格式填模型 id，例如：gemini-2.5-flash-image 或 gemini-nano-banana-3",
                componentProps: {
                  placeholder: 'Qwen/Qwen-Image',
                },
              },
              {
                field: "enableImageUpload",
                label: "支持图生图",
                component: "Switch",
                bottomHelpMessage: "开启后将支持上传引用的图片；Gemini 格式只接受 PNG / JPEG / WEBP",
              },
              {
                field: "enableGeneratePrompt",
                label: "启用自动提示词",
                component: "Switch",
                bottomHelpMessage: "是否对该接口启用自动提示词功能（开启后将自动优化用户输入的提示词）",
              },
              {
                field: "extraParams",
                label: "额外参数",
                component: "InputTextArea",
                bottomHelpMessage: "设置额外参数，使用JSON格式，例如：{\"seed\": -1}；Gemini 格式会合并进 generationConfig（Gemini 不支持 seed），例如：{\"temperature\":0.7} 或 {\"imageConfig\":{\"aspectRatio\":\"16:9\"}}",
              },
              {
                field: "geminiIgnoreSafety",
                label: "忽略安全拦截",
                component: "Switch",
                bottomHelpMessage: "仅 Gemini格式 生效：开启后请求会带上 BLOCK_NONE 安全设置；部分中转不认识该字段会直接报错，默认关闭",
              },
              {
                field: "remark",
                label: "文件名",
                component: "Input",
                required: true,
                bottomHelpMessage: "设置接口备注",
              },
              {
                field: "customCommand",
                label: "自定义命令",
                component: "Input",
                required: true,
                rules: [
                  { pattern: '^\\D', message: '自定义命令不能以数字开头（使用数字开头的指令将根据接口序号调用）' },
                  { pattern: '^(?!(d|D))', message: '自定义命令不能与默认指令冲突' },
                ],
                bottomHelpMessage: "可选，设置后可用 #d命令名 来使用此接口，如设置为test则可用#dtest",
              },
              {
                field: "isOnlyMaster",
                label: "仅限主人使用",
                component: "Switch",
                bottomHelpMessage: "开启后仅限主人使用此接口",
              },
              {
                field: 'dd_cdtime',
                label: 'CD时间',
                helpMessage: '单位：秒',
                bottomHelpMessage: '此接口 的CD时间，设置为0则无限制',
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: 'dd_dailyLimit',
                label: '次数限制',
                bottomHelpMessage: '此接口 的每日限制次数，设置为0则无限制，设置为-1则仅限无限制用户使用',
                component: "InputNumber",
                componentProps: {
                  min: -1,
                  step: 1,
                },
              },
              {
                field: 'dd_unlimitedUsers',
                label: '无限制用户ID',
                bottomHelpMessage: '此接口的 主人与无限制用户无CD次数限制，填写用户ID/QQ号',
                component: "GTags",
                componentProps: {
                  placeholder: '请输入用户ID/QQ号',
                  allowAdd: true,
                  allowDel: true,
                  valueParser: ((value) => value.split(',') || []),
                },
              },
              {
                field: 'dd_onlyGroupID',
                label: '白名单群',
                bottomHelpMessage: '仅白名单群可以使用此接口，留空则所有群可用；私聊用群号8888代替',
                component: 'Select',
                componentProps: {
                  allowAdd: true,
                  allowDel: true,
                  mode: 'multiple',
                  options: [{ label: "私聊 - 8888", value: "8888" }, ...groupList_total]
                }
              },
            ],
          },
        },
        {
          field: 'dd_usingAPI',
          label: '[#dd]使用接口',
          bottomHelpMessage: "选择要使用的接口配置，必须选择一个接口才能使用绘图功能。其他用户可使用指令：#sfdd接口列表 #sfdd使用接口[数字]",
          component: 'Select',
          componentProps: {
            options: (Config.getConfig()?.dd_APIList || []).map((item, index) => {
              return { label: item.remark || `接口${index + 1}`, value: index + 1 }
            }).concat([{ label: "请选择一个接口", value: 0 }])
          },
        },
        {
          component: "Divider",
          label: "直链功能配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "link_domain",
          label: "直链服务器域名",
          bottomHelpMessage: "设置直链服务器域名，用于图片上传和删除，复制并打开这个链接https://huggingface.co/spaces/xiaozhian/slink/tree/main?duplicate=true，可以复制huggingface空间",
          component: "Input",
        },
        {
          field: "zhilOnlyMaster",
          label: "直链仅主人可用",
          bottomHelpMessage: "#直链 指令仅主人可用",
          component: "Switch",
        },
        {
          component: "Divider",
          label: "Jimeng-API",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "Jimeng.base_url",
          label: "Jimeng-API 地址",
          bottomHelpMessage: "该功能需要自行部署Api，根据说明文档 https://github.com/iptag/jimeng-api 部署Api后填入 http://localhost:5100 ；不会部署的可填写本插件已经部署好的地址 https://misaka20001-jimeng-api.hf.space ；支持文生图、图生图、视频生成，指令： #即梦绘画[tags] #即梦绘画帮助 #即梦视频帮助",
          component: "Input",
          componentProps: {
            placeholder: 'http://localhost:5100',
          },
        },
        {
          field: "Jimeng.sessionid",
          label: "Sessionid",
          bottomHelpMessage: "获取Sessionid：打开浏览器，访问 https://jimeng.jianying.com/ai-tool/home/ 登录你的账号，按F12打开开发者工具，切换到 `Application`或 `Storage` 标签页，在左侧展开`Cookies`，点击 `https://jimeng.jianying.com` 找到名为sessionid的cookie值；若有多个 sessionid 用英文逗号分割；可用指令: #即梦积分 #即梦签到",
          component: "Input",
        },
        {
          field: "Jimeng.model",
          label: "图片生成模型",
          bottomHelpMessage: "#即梦绘画 使用的模型；只能选择/填写1个模型；默认值 jimeng-5.0 ；也可以在绘画中使用参数例如 --model nanobanana 实时更换模型",
          component: "Select",
          componentProps: {
            mode: 'tags',
            maxTagCount: 1,
            options: [
              { label: "jimeng-5.0", value: "jimeng-5.0" },
              { label: "nanobanana", value: "nanobanana" },
              { label: "nanobananapro", value: "nanobananapro" },
              { label: "jimeng-4.6", value: "jimeng-4.6" },
              { label: "jimeng-4.5", value: "jimeng-4.5" },
              { label: "jimeng-4.1", value: "jimeng-4.1" },
              { label: "jimeng-4.0", value: "jimeng-4.0" },
              { label: "jimeng-3.1", value: "jimeng-3.1" },
              { label: "jimeng-3.0", value: "jimeng-3.0" },
            ],
          },
        },
        {
          field: "Jimeng.videoModel",
          label: "视频生成模型",
          bottomHelpMessage: "#即梦视频 使用的模型；只能选择/填写1个模型",
          component: "Select",
          componentProps: {
            mode: 'tags',
            maxTagCount: 1,
            options: [
              { label: "jimeng-video-seedance-2.0", value: "jimeng-video-seedance-2.0" },
              { label: "jimeng-video-seedance-2.0-fast", value: "jimeng-video-seedance-2.0-fast" },
              { label: "jimeng-video-3.5-pro", value: "jimeng-video-3.5-pro" },
              { label: "jimeng-video-veo3", value: "jimeng-video-veo3" },
              { label: "jimeng-video-veo3.1", value: "jimeng-video-veo3.1" },
              { label: "jimeng-video-sora2", value: "jimeng-video-sora2" },
            ],
          },
        },
        {
          field: "Jimeng.sessionid_ITN",
          label: "国际站Sessionid",
          bottomHelpMessage: "同上，访问国际站 https://dreamina.capcut.com/ ；需要自行加上不同的前缀 us-your_session_id 或 hk- 或 jp- 或 sg- ；仅当使用nanobanana时强制选择国际站Sessionid，否则Sessionid与国际站Sessionid共同轮询；若有多个 sessionid 用英文逗号分割",
          component: "Input",
        },
        {
          field: 'Jimeng.max_upimgs',
          label: '上传图片限制',
          helpMessage: '单位：张',
          bottomHelpMessage: '允许用户在图生图、图生视频时最大的上传参考图片数量',
          component: "InputNumber",
          componentProps: {
            min: 1,
            step: 1,
          },
        },
        {
          field: 'Jimeng.cdtime',
          label: 'CD时间',
          helpMessage: '单位：秒',
          bottomHelpMessage: '此接口 的CD时间，设置为0则无限制',
          component: "InputNumber",
          componentProps: {
            min: 0,
            step: 1,
          },
        },
        {
          field: 'Jimeng.dailyLimit',
          label: '次数限制',
          bottomHelpMessage: '此接口 的每日限制次数，设置为0则无限制，设置为-1则仅限无限制用户使用',
          component: "InputNumber",
          componentProps: {
            min: -1,
            step: 1,
          },
        },
        {
          field: 'Jimeng.unlimitedUsers',
          label: '无限制用户ID',
          bottomHelpMessage: '此接口的 主人与无限制用户无CD次数限制，填写用户ID/QQ号',
          component: "GTags",
          componentProps: {
            placeholder: '请输入用户ID/QQ号',
            allowAdd: true,
            allowDel: true,
            valueParser: ((value) => value.split(',') || []),
          },
        },
        {
          field: 'Jimeng.onlyGroupID',
          label: '白名单群',
          bottomHelpMessage: '仅白名单群可以使用此接口，留空则所有群可用；私聊用群号8888代替',
          component: 'Select',
          componentProps: {
            allowAdd: true,
            allowDel: true,
            mode: 'multiple',
            options: [{ label: "私聊 - 8888", value: "8888" }, ...groupList_total]
          },
        },
        // {
        //   component: "Divider",
        //   label: "Doubao-API",
        //   componentProps: {
        //     orientation: "left",
        //     plain: true,
        //   },
        // },
        // {
        //   field: "Doubao.base_url",
        //   label: "豆包API地址",
        //   bottomHelpMessage: "该功能需要自行部署Api，请根据说明文档 https://github.com/Bitsea1/doubao-free-api 部署后填入地址（如：http://localhost:8000）；支持对话和绘画功能，指令：#豆包对话帮助 #豆包绘画帮助 #豆包结束对话",
        //   component: "Input",
        //   componentProps: {
        //     placeholder: 'http://localhost:8000',
        //   },
        // },
        // {
        //   field: "Doubao.sessionid",
        //   label: "Sessionid",
        //   bottomHelpMessage: "豆包的sessionid，若有多个sessionid用英文逗号分割进行轮询",
        //   component: "Input",
        // },
        // {
        //   field: 'Doubao.contextExpiryHours',
        //   label: '上下文过期时间',
        //   helpMessage: '单位：小时',
        //   bottomHelpMessage: '对话上下文的过期时间，超过此时间后对话上下文将被清除',
        //   component: "InputNumber",
        //   componentProps: {
        //     min: 1,
        //     step: 1,
        //   },
        // },
        // {
        //   field: 'Doubao.cdtime',
        //   label: 'CD时间',
        //   helpMessage: '单位：秒',
        //   bottomHelpMessage: '豆包功能的CD时间，设置为0则无限制',
        //   component: "InputNumber",
        //   componentProps: {
        //     min: 0,
        //     step: 1,
        //   },
        // },
        // {
        //   field: 'Doubao.dailyLimit',
        //   label: '次数限制',
        //   bottomHelpMessage: '豆包功能的每日限制次数，设置为0则无限制，设置为-1则仅限无限制用户使用',
        //   component: "InputNumber",
        //   componentProps: {
        //     min: -1,
        //     step: 1,
        //   },
        // },
        // {
        //   field: 'Doubao.unlimitedUsers',
        //   label: '无限制用户ID',
        //   bottomHelpMessage: '主人与无限制用户无CD次数限制，填写用户ID/QQ号',
        //   component: "GTags",
        //   componentProps: {
        //     placeholder: '请输入用户ID/QQ号',
        //     allowAdd: true,
        //     allowDel: true,
        //     valueParser: ((value) => value.split(',') || []),
        //   },
        // },
        // {
        //   field: 'Doubao.onlyGroupID',
        //   label: '白名单群',
        //   bottomHelpMessage: '仅白名单群可以使用豆包功能，留空则所有群可用；私聊用群号8888代替',
        //   component: 'Select',
        //   componentProps: {
        //     allowAdd: true,
        //     allowDel: true,
        //     mode: 'multiple',
        //     options: [{ label: "私聊 - 8888", value: "8888" }, ...groupList_total]
        //   },
        // },
        {
          component: "Divider",
          label: "绘画全局设置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "maxCollectedImages",
          label: "最大收集图片数",
          bottomHelpMessage: "设置 #s、#g、#d 单次最多收集并下载的图片总数。引用图片优先，其次是当前消息图片，最后使用 At 用户头像补足；超出数量将静默忽略。",
          component: "InputNumber",
          componentProps: {
            min: 1,
            max: 20,
            step: 1,
          },
        },
        {
          field: "config_presets.presets",
          label: "绘画预设",
          bottomHelpMessage: "绘画预设目前支持 #sf绘画 #dd #即梦 #s（仅绘画模式） #g（仅绘画模式）；可用指令：#sf预设列表 #sf预设[添加|删除|查看]",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "name",
                label: "预设名",
                component: "Input",
                required: true,
                bottomHelpMessage: "将绘画输入文本中的 预设名 替换为 预设文本；可用指令：#sf预设列表 #sf预设[添加|删除|查看]",
              },
              {
                field: "prompt",
                label: "预设文本",
                component: "InputTextArea",
                bottomHelpMessage: "1.支持的固定参数: 横图, 竖图, 方图, --1:1, --16:9, --9:16, --upimgs 2, reference_strength = 0.8, 1024*1024 等；2.meme制作：支持将预设文本中的 _sender_name_ 替换为当前用户昵称；_at1_name_、_at2_name_、_at3_name_ ... 按 At 顺序替换为被 At 用户的昵称，对应用户不存在时替换为空字符串； _sender_id_ 替换为当前用户qq； _sender_groupid_ 替换为 当前群号； _date_ 替换为 当前日期； _time_ 替换为 当前时间；",
              },
              {
                field: "images",
                label: "预设图片",
                component: "GTags",
                bottomHelpMessage: "可选；设置此预设的参考图/底图链接数组，命中预设时自动作为图生图的参考图传入。支持 http(s) 链接、base64://、data:、file:// 或本地绝对路径。可用于 meme 表情包制作：把固定的 meme 模板图填在这里，再在预设文本里写模板文案（配合 _sender_name_ 等占位符），触发 #d/#s/#g 绘画时即生成表情包。注意：#d 需在接口开启「支持图生图」，#s/#g 需开启「仅绘画模式」并配置必需图片。\n本地路径写法：Linux 示例 /root/Downloads/image.jpg；Windows 请用正斜杠示例 D:/Downloads/image.jpg（或 file:///D:/Downloads/image.jpg）",
                componentProps: {
                  placeholder: '请输入图片链接，如 https://example.com/meme.png',
                  allowAdd: true,
                  allowDel: true,
                  valueParser: ((value) => value.split(/[,\n]/).map(v => v.trim()).filter(v => v) || []),
                },
              },
              {
                field: "isOnlyMaster",
                label: "仅主人可用",
                component: "Switch",
                bottomHelpMessage: "开启后，此预设仅主人可触发；普通用户误触发时会提示且不生效",
              },
            ],
          },
        },
        {
          field: "config_presets.antiMisoperation",
          label: "预设防误触",
          bottomHelpMessage: "开启后 绘画预设触发词更改为: {预设:预设名} ；例如 #sf绘画{预设:可爱女孩}",
          component: "Switch",
        },
        {
          field: "replyStartMsg",
          label: "绘画回复确认",
          bottomHelpMessage: "开启后将回复任务启动消息",
          component: "Switch",
        },
        {
          field: "sendImgQuote_Message",
          label: "图片引用原消息",
          bottomHelpMessage: "开启后回复图片时会引用原消息",
          component: "Switch",
        },
        {
          field: "simpleMode",
          label: "绘画简洁模式",
          bottomHelpMessage: "开启后合并输出图片与prompt",
          component: "Switch",
        },
        {
          label: '对话功能',
          component: 'SOFT_GROUP_BEGIN'
        },
        {
          component: "Divider",
          label: "BOT名称触发配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "botName",
          label: "BOT名称",
          bottomHelpMessage: "设置BOT的名称，当消息中包含这个名称时会触发对话；如果有多个触发词请用 | 符号进行分隔；留空则关闭；更改后重启生效",
          component: "Input",
          componentProps: {
            placeholder: "小助手",
            allowClear: true,
          },
        },
        {
          field: "toggleAtMode",
          label: "At模式",
          bottomHelpMessage: "开启At模式后，可以直接At Bot使用默认命令对话",
          component: "Switch",
        },
        {
          field: 'switch_ChatCooldown',
          label: '不允许并发对话',
          bottomHelpMessage: 'BOT名称触发对话时，不允许并发对话，用户要等待上一次对话完成后才可以触发下一次对话；每个群单独计算，主人不受限制',
          component: 'Switch'
        },
        {
          field: "enablePrivateChatAI",
          label: "私聊AI对话开关",
          bottomHelpMessage: "开启/关闭私聊模式下的AI对话功能",
          component: "Switch",
        },
        {
          field: "defaultCommand",
          label: "默认命令",
          bottomHelpMessage: "当触发BOT名字时使用的默认接口；选择此选项后再去选择对应 模型提供商 的 默认使用接口",
          component: "Select",
          componentProps: {
            options: [
              { label: "使用 OpenAI API 默认接口", value: "ss" },
              { label: "使用 Gemini 默认接口", value: "gg" },
            ],
          },
        },
        {
          field: "autoReply",
          label: "🌟群自动回复",
          bottomHelpMessage: "允许Bot按照概率自动回复群内的消息",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "groupId",
                label: "群号",
                required: true,
                bottomHelpMessage: "允许的群组的群号",
                component: "Input",
              },
              {
                field: 'enabled',
                label: '开启自动回复',
                bottomHelpMessage: '开启或关闭该群的自动回复',
                component: 'Switch'
              },
              {
                field: "probability",
                label: "自动回复的概率",
                bottomHelpMessage: '判断此群此次自动回复的概率，默认为0.1',
                component: 'InputNumber',
                componentProps: {
                  min: 0,
                  max: 1,
                  step: 0.01
                }
              },
            ],
          },
        },
        {
          component: "Divider",
          label: " 模型提供商-OpenAI API",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "ss_APIList",
          label: "接口列表",
          bottomHelpMessage: "设置 OpenAI API 格式的接口列表，可添加多个接口配置；配置/使用教程看帮助页",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "apiBaseUrl",
                label: "接口地址",
                component: "Input",
                bottomHelpMessage: "设置#s [对话]的API接口地址，兼容所有OpenAI格式的API接口；通常是以 /v1 结尾",
                componentProps: {
                  placeholder: 'https://api.siliconflow.cn/v1',
                },
              },
              {
                field: "apiKey",
                label: "接口密钥",
                component: "InputPassword",
                bottomHelpMessage: "设置#s [对话]的API接口密钥，多个密钥使用英文逗号分割，自动轮询。",
              },
              {
                field: "model",
                label: "接口模型",
                component: "Input",
                bottomHelpMessage: "设置#s [对话]的API接口模型",
                componentProps: {
                  placeholder: 'gpt-4',
                },
              },
              {
                field: "enableImageUpload",
                label: "多模态模型",
                component: "Switch",
                bottomHelpMessage: "是否多模态模型，开启后支持上传图片给模型，关闭后将忽略消息中的图片",
              },
              {
                component: "Divider",
                label: "输入控制",
                componentProps: {
                  orientation: "left",
                  plain: true,
                },
              },
              {
                field: "prompt",
                label: "系统提示词",
                component: "InputTextArea",
                bottomHelpMessage: "设置#s [对话]的API接口的系统提示词，并可自动将提示词中的字符串 {{user_name}} 替换为用户昵称/群昵称",
                componentProps: {
                  placeholder: 'You are a helpful assistant, you prefer to speak Chinese',
                },
              },
              {
                field: "useContext",
                label: "上下文功能",
                component: "Switch",
                bottomHelpMessage: "开启后将对该接口保留对话历史记录，默认为关闭",
              },
              {
                field: 'groupContextLength',
                label: '读取群聊天记录数',
                bottomHelpMessage: '允许机器人读取近期的最多群聊聊天记录条数（实际可获取条数取决于适配器）',
                component: 'InputNumber',
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: "mustNeedImgLength",
                label: "必需图片",
                bottomHelpMessage: "填写该接口必须使用的图片张数，若用户使用该接口时必须附带/引用图片的图片不足，则要求用户发送图片，常用于图生图/图片鉴赏/ControlNet",
                helpMessage: '单位：张',
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: "defaultImages",
                label: "默认图片",
                bottomHelpMessage: "设置此接口必需图片的默认本地图片路径，当需要图片时会自动读取这些本地图片与用户发送的图片合并（仅在必需图片数>0时生效）。Windows示例：D:\\xiazai\\image.jpg ；Linux示例：/home/user/images/ref.jpg ；支持带空格/引号的路径",
                component: "GTags",
                componentProps: {
                  placeholder: '请输入本地图片绝对路径',
                  allowAdd: true,
                  allowDel: true,
                  valueParser: ((value) => value.split(',').map(v => v.trim()).filter(v => v) || []),
                },
              },
              {
                component: "Divider",
                label: "输出控制",
                componentProps: {
                  orientation: "left",
                  plain: true,
                },
              },
              {
                field: "paintModel",
                label: "仅绘画模式",
                component: "Switch",
                bottomHelpMessage: "开启后改接口转为绘画模式：1.仅发送图片，不回复文字；2.可以使用 绘画功能-绘画全局设置-绘画预设；3.与图片对话模式兼容；4.不保存上下文；5.将发送绘画开始信息；6.支持使用 --upimgs [num] 控制必需图片张数",
              },
              {
                field: "useMarkdown",
                label: "图片对话模式",
                component: "Switch",
                bottomHelpMessage: "开启后将以图片形式显示对话内容，支持markdown格式",
              },
              {
                field: "forwardMessage",
                label: "发送合并消息",
                component: "Switch",
                bottomHelpMessage: "开启后在图片对话模式下会同时转发原始消息",
              },
              {
                field: "quoteMessage",
                label: "引用原消息",
                component: "Switch",
                bottomHelpMessage: "开启后回复时会引用原消息",
              },
              {
                field: "mustReturnImgRetriesTimes",
                label: "必须返回图片",
                bottomHelpMessage: "重试次数：该接口必须返回图片，若没有返回图片，则执行重试的次数。",
                helpMessage: '单位：重试次数',
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: "forwardThinking",
                label: "转发思考",
                component: "Switch",
                bottomHelpMessage: "开启后会转发思考过程，如果开启图片对话模式，则需要开启发送合并消息",
              },
              {
                component: "Divider",
                label: "触发控制",
                componentProps: {
                  orientation: "left",
                  plain: true,
                },
              },
              {
                field: "remark",
                label: "文件名",
                component: "Input",
                required: true,
                bottomHelpMessage: "接口配置的储存的文件名",
              },
              {
                field: "customCommand",
                label: "自定义命令",
                component: "Input",
                required: true,
                rules: [
                  { pattern: '^\\D', message: '自定义命令不能以数字开头（使用数字开头的指令将根据接口序号调用）' },
                  { pattern: '^(?!(s|S))', message: '自定义命令不能与默认指令冲突' },
                ],
                bottomHelpMessage: "可选，设置后可用 #s命令名 来使用此接口，如设置为test则可用#stest，也可以使用#stest结束对话来结束此接口的对话",
              },
              {
                field: "isOnlyMaster",
                label: "仅限主人使用",
                component: "Switch",
                bottomHelpMessage: "开启后仅限主人使用此接口",
              },
              {
                field: 'cdtime',
                label: 'CD时间',
                helpMessage: '单位：秒',
                bottomHelpMessage: '此接口 的CD时间，设置为0则无限制',
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: 'dailyLimit',
                label: '次数限制',
                bottomHelpMessage: '此接口 的每日限制次数，设置为0则无限制，设置为-1则仅限无限制用户使用',
                component: "InputNumber",
                componentProps: {
                  min: -1,
                  step: 1,
                },
              },
              {
                field: 'unlimitedUsers',
                label: '无限制用户ID',
                bottomHelpMessage: '此接口的 主人与无限制用户无CD次数限制，填写用户ID/QQ号',
                component: "GTags",
                componentProps: {
                  placeholder: '请输入用户ID/QQ号',
                  allowAdd: true,
                  allowDel: true,
                  valueParser: ((value) => value.split(',') || []),
                },
              },
              {
                field: 'onlyGroupID',
                label: '白名单群',
                bottomHelpMessage: '仅白名单群可以使用此接口，留空则所有群可用；私聊用群号8888代替',
                component: 'Select',
                componentProps: {
                  allowAdd: true,
                  allowDel: true,
                  mode: 'multiple',
                  options: [{ label: "私聊 - 8888", value: "8888" }, ...groupList_total]
                }
              },
            ],
          },
        },
        {
          field: 'ss_usingAPI',
          label: '默认使用接口',
          bottomHelpMessage: "选择 [#ss]指令/主人/BOT名称触发时要使用的接口配置；新添加的接口刷新网页后显示；可用指令：#sfss接口列表 #sfss使用接口[数字]",
          component: 'Select',
          componentProps: {
            options: (Config.getConfig()?.ss_APIList || []).map((item, index) => {
              return { label: item.remark || `接口${index + 1}`, value: index + 1 }
            }).concat([{ label: "使用默认配置", value: 0 }])
          },
        },
        // {
        //   field: "ss_apiBaseUrl",
        //   label: "[#ss]对话接口地址",
        //   bottomHelpMessage: "设置#s [对话] 的对话API接口地址，兼容所有OpenAI格式的API接口，默认无连续对话功能，如有需要可以打开下面的上下文开关，若不填则使用SF接口",
        //   component: "Input",
        //   componentProps: {
        //     placeholder: 'https://api.siliconflow.cn/v1',
        //   },
        // },
        // {
        //   field: "ss_Key",
        //   label: "[#ss]对话API Key",
        //   bottomHelpMessage: "设置#ss 对话的API接口的Key，多个密钥使用英文逗号分割，自动轮询。",
        //   component: 'InputPassword'
        // },
        // {
        //   field: "ss_model",
        //   label: "[#ss]对话API模型",
        //   bottomHelpMessage: "设置#ss 对话的API接口模型",
        //   component: "Input",
        //   componentProps: {
        //     placeholder: 'gpt-4',
        //   },
        // },
        // {
        //   field: "ss_Prompt",
        //   label: "[#ss]对话API提示词",
        //   bottomHelpMessage: "设置#ss 对话的API接口的提示词/人格/扮演的角色，自动将提示词中的字符串 {{user_name}} 替换为用户昵称/群昵称",
        //   component: "InputTextArea",
        //   componentProps: {
        //     placeholder: 'You are a helpful assistant, you prefer to speak Chinese',
        //   },
        // },
        // {
        //   field: 'ss_groupContextLength',
        //   label: '[#ss]读取群聊天记录数',
        //   bottomHelpMessage: '允许机器人读取近期的最多群聊聊天记录条数（实际可获取条数取决于适配器）',
        //   component: 'InputNumber',
        //   componentProps: {
        //     min: 0,
        //     step: 1,
        //   },
        // },
        // {
        //   field: "ss_useMarkdown",
        //   label: "[#ss]图片对话模式",
        //   bottomHelpMessage: "开启后将以图片形式显示对话内容，支持markdown格式",
        //   component: "Switch",
        // },
        // {
        //   field: "ss_forwardMessage",
        //   label: "[#ss]发送合并消息",
        //   bottomHelpMessage: "开启后在图片对话模式下会同时转发原始消息",
        //   component: "Switch",
        // },
        // {
        //   field: "ss_quoteMessage",
        //   label: "[#ss]引用原消息",
        //   bottomHelpMessage: "是否引用原消息",
        //   component: "Switch",
        // },
        // {
        //   field: "ss_enableImageUpload",
        //   label: "[#ss]图片上传功能",
        //   bottomHelpMessage: "开启后支持上传图片给模型，关闭后将忽略消息中的图片",
        //   component: "Switch",
        // },
        // {
        //   field: "ss_mustNeedImgLength",
        //   label: "[#ss]必需图片",
        //   bottomHelpMessage: "填写该接口必须使用的图片张数，若用户使用该接口时必须附带/引用图片的图片不足，则要求用户发送图片，常用于图生图/图片鉴赏/ControlNet",
        //   helpMessage: '单位：张',
        //   component: "InputNumber",
        //   componentProps: {
        //     min: 0,
        //     step: 1,
        //   },
        // },
        // {
        //   field: "ss_defaultImages",
        //   label: "[#ss]默认图片",
        //   bottomHelpMessage: "设置必需图片的默认本地图片路径，当需要图片时会自动读取这些本地图片与用户发送的图片合并，无需每次手动发送固定参考图（仅在必需图片数>0时生效）。Windows示例：D:\\xiazai\\image.jpg ；Linux示例：/home/user/images/ref.jpg ；支持带空格/引号的路径",
        //   component: "GTags",
        //   componentProps: {
        //     placeholder: '请输入本地图片绝对路径',
        //     allowAdd: true,
        //     allowDel: true,
        //     valueParser: ((value) => value.split(',').map(v => v.trim()).filter(v => v) || []),
        //   },
        // },
        // {
        //   field: "ss_mustReturnImgRetriesTimes",
        //   label: "必须返回图片",
        //   bottomHelpMessage: "[#ss]重试次数：该接口必须返回图片，若没有返回图片，则执行重试的次数。",
        //   helpMessage: '单位：重试次数',
        //   component: "InputNumber",
        //   componentProps: {
        //     min: 0,
        //     step: 1,
        //   },
        // },
        // {
        //   field: "ss_forwardThinking",
        //   label: "[#ss]转发思考",
        //   bottomHelpMessage: "是否转发思考过程",
        //   component: "Switch",
        // },
        // {
        //   field: "ss_isOnlyMaster",
        //   label: "[#ss]仅限主人使用",
        //   bottomHelpMessage: "开启后默认配置仅限主人使用",
        //   component: "Switch",
        // },
        {
          component: "Divider",
          label: " 模型提供商-Gemini",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "gg_APIList",
          label: "接口列表",
          bottomHelpMessage: "设置 Gemini 格式的接口列表，可添加多个接口配置；配置/使用教程看帮助页",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "apiBaseUrl",
                label: "接口地址",
                component: "Input",
                bottomHelpMessage: "设置#g [对话]的API接口地址，对https://generativelanguage.googleapis.com 反代，留空则使用内置反代，内置反代不可用时可选用 https://a.geminiproxy.ggff.net 或自行搭建",
                componentProps: {
                  placeholder: 'https://a.geminiproxy.ggff.net',
                },
              },
              {
                field: "apiKey",
                label: "接口密钥",
                component: "InputPassword",
                bottomHelpMessage: "设置#g [对话]的API接口密钥，Key可以在https://aistudio.google.com/app/apikey获取，多个密钥使用英文逗号分割，自动轮询。",
              },
              {
                field: "model",
                label: "接口模型",
                bottomHelpMessage: '默认值：gemini-flash-latest；只能选择/填写1个模型；可用模型每日自动更新，立即更新指令：#sf插件立即执行每日自动任务',
                component: 'Select',
                componentProps: {
                  mode: 'tags',
                  maxTagCount: 1,
                  options: geminiModelsByFetch.map(s => { return { label: s, value: s } })
                }
              },
              {
                field: "useSearch",
                label: "搜索功能",
                component: "Switch",
                bottomHelpMessage: "开启后Gemini将使用搜索引擎获取最新信息来回答问题，仅限gemini-2.0-flash-exp模型及后续支持该功能的模型",
              },
              {
                field: "enableImageGeneration",
                label: "文生图功能",
                component: "Switch",
                bottomHelpMessage: "开启后Gemini将支持文生图功能，可以生成图片，仅限gemini-2.0-flash-exp模型及后续支持该功能的模型",
              },
              {
                field: "useVertexAI",
                label: "使用Vertex AI格式",
                component: "Switch",
                bottomHelpMessage: "开启后将使用Google Vertex AI的请求格式（在Google Cloud Vertex AI平台上调用Gemini API的请求和响应格式），不知道是什么的话就关闭",
              },
              {
                component: "Divider",
                label: "输入控制",
                componentProps: {
                  orientation: "left",
                  plain: true,
                },
              },
              {
                field: "prompt",
                label: "系统提示词",
                component: "InputTextArea",
                bottomHelpMessage: "设置#g [对话]的API接口的系统提示词，并可自动将提示词中的字符串 {{user_name}} 替换为用户昵称/群昵称",
                componentProps: {
                  placeholder: '你是一个有用的助手，你更喜欢说中文。你会根据用户的问题，通过搜索引擎获取最新的信息来回答问题。你的回答会尽可能准确、客观。',
                },
              },
              {
                field: "useContext",
                label: "上下文功能",
                component: "Switch",
                bottomHelpMessage: "开启后将对该接口保留对话历史记录，默认为关闭",
              },
              {
                field: 'groupContextLength',
                label: '读取群聊天记录数',
                bottomHelpMessage: '允许机器人读取近期的最多群聊聊天记录条数（实际可获取条数取决于适配器）',
                component: 'InputNumber',
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: "mustNeedImgLength",
                label: "必需图片",
                bottomHelpMessage: "填写该接口必须使用的图片张数，若用户使用该接口时必须附带/引用图片的图片不足，则要求用户发送图片，常用于图生图/图片鉴赏/ControlNet",
                helpMessage: '单位：张',
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: "defaultImages",
                label: "默认图片",
                bottomHelpMessage: "设置此接口必需图片的默认本地图片路径，当需要图片时会自动读取这些本地图片与用户发送的图片合并（仅在必需图片数>0时生效）。Windows示例：D:\\Downloads\\image.jpg ；Linux示例：/root/Downloads/image.jpg ；支持带空格/引号的路径",
                component: "GTags",
                componentProps: {
                  placeholder: '请输入本地图片绝对路径',
                  allowAdd: true,
                  allowDel: true,
                  valueParser: ((value) => value.split(',').map(v => v.trim()).filter(v => v) || []),
                },
              },
              {
                component: "Divider",
                label: "输出控制",
                componentProps: {
                  orientation: "left",
                  plain: true,
                },
              },
              {
                field: "paintModel",
                label: "仅绘画模式",
                component: "Switch",
                bottomHelpMessage: "开启后改接口转为绘画模式：1.仅发送图片，不回复文字；2.可以使用 绘画功能-绘画全局设置-绘画预设；3.与图片对话模式兼容；4.不保存上下文；5.将发送绘画开始信息；6.支持使用  --upimgs [num] 控制必需图片张数",
              },
              {
                field: "useMarkdown",
                label: "图片对话模式",
                component: "Switch",
                bottomHelpMessage: "开启后将以图片形式显示对话内容，支持markdown格式",
              },
              {
                field: "forwardMessage",
                label: "发送合并消息",
                component: "Switch",
                bottomHelpMessage: "开启后在图片对话模式下会同时转发原始消息",
              },
              {
                field: "quoteMessage",
                label: "引用原消息",
                component: "Switch",
                bottomHelpMessage: "开启后回复时会引用原消息",
              },
              {
                field: "mustReturnImgRetriesTimes",
                label: "必须返回图片",
                bottomHelpMessage: "重试次数：该接口必须返回图片，若没有返回图片，则执行重试的次数。",
                helpMessage: '单位：重试次数',
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                component: "Divider",
                label: "触发控制",
                componentProps: {
                  orientation: "left",
                  plain: true,
                },
              },
              {
                field: "remark",
                label: "文件名",
                component: "Input",
                required: true,
                bottomHelpMessage: "接口配置的备注说明",
              },
              {
                field: "customCommand",
                label: "自定义命令",
                component: "Input",
                required: true,
                rules: [
                  { pattern: '^\\D', message: '自定义命令不能以数字开头（使用数字开头的指令将根据接口序号调用）' },
                  { pattern: '^(?!(g|G))', message: '自定义命令不能与默认指令冲突' },
                ],
                bottomHelpMessage: "可选，设置后可用 #g命令名 来使用此接口，如设置为test则可用#gtest，也可以使用#gtest结束对话来结束此接口的对话",
              },
              {
                field: "isOnlyMaster",
                label: "仅限主人使用",
                component: "Switch",
                bottomHelpMessage: "开启后仅限主人使用此接口",
              },
              {
                field: 'cdtime',
                label: 'CD时间',
                helpMessage: '单位：秒',
                bottomHelpMessage: '此接口 的CD时间，设置为0则无限制',
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  step: 1,
                },
              },
              {
                field: 'dailyLimit',
                label: '次数限制',
                bottomHelpMessage: '此接口 的每日限制次数，设置为0则无限制，设置为-1则仅限无限制用户使用',
                component: "InputNumber",
                componentProps: {
                  min: -1,
                  step: 1,
                },
              },
              {
                field: 'unlimitedUsers',
                label: '无限制用户ID',
                bottomHelpMessage: '此接口的 主人与无限制用户无CD次数限制，填写用户ID/QQ号',
                component: "GTags",
                componentProps: {
                  placeholder: '请输入用户ID/QQ号',
                  allowAdd: true,
                  allowDel: true,
                  valueParser: ((value) => value.split(',') || []),
                },
              },
              {
                field: 'onlyGroupID',
                label: '白名单群',
                bottomHelpMessage: '仅白名单群可以使用此接口，留空则所有群可用；私聊用群号8888代替',
                component: 'Select',
                componentProps: {
                  allowAdd: true,
                  allowDel: true,
                  mode: 'multiple',
                  options: [{ label: "私聊 - 8888", value: "8888" }, ...groupList_total]
                }
              },
            ],
          },
        },
        {
          field: 'gg_usingAPI',
          label: '默认使用接口',
          bottomHelpMessage: "选择 [#gg]指令/主人/BOT名称触发时要使用的接口配置；新添加的接口刷新网页后显示；其他用户可使用指令：#sfgg接口列表 #sfgg使用接口[数字]",
          component: 'Select',
          componentProps: {
            options: (Config.getConfig()?.gg_APIList || []).map((item, index) => {
              return { label: item.remark || `接口${index + 1}`, value: index + 1 }
            }).concat([{ label: "使用默认配置", value: 0 }])
          },
        },
        // {
        //   field: "ggBaseUrl",
        //   label: "[#gg]Gemini反代地址",
        //   bottomHelpMessage: "设置#g [对话] 的API接口地址，对https://generativelanguage.googleapis.com 反代；留空则使用内置地址，内置反代不可用时可选用： https://a.geminiproxy.ggff.net",
        //   component: "Input",
        //   componentProps: {
        //     placeholder: 'https://a.geminiproxy.ggff.net',
        //   },
        // },
        // {
        //   field: "ggKey",
        //   label: "[#gg]Gemini API Key",
        //   bottomHelpMessage: "设置#gg 对话的API接口的Key，Key可以在https://aistudio.google.com/app/apikey获取；留空则使用内置Key，多个密钥使用英文逗号分割，自动轮询。",
        //   component: 'InputPassword',
        // },
        // {
        //   field: 'gg_model',
        //   label: '[#gg]gemini模型',
        //   bottomHelpMessage: '默认值：gemini-2.0-flash；推荐：gemini-exp-1206,gemini-2.0-flash-thinking-exp-01-21；可用模型每日自动更新，立即更新指令：#sf插件立即执行每日自动任务',
        //   component: 'Select',
        //   componentProps: {
        //     options: geminiModelsByFetch.map(s => { return { label: s, value: s } })
        //   }
        // },
        // {
        //   field: "gg_Prompt",
        //   label: "[#gg]对话API提示词",
        //   bottomHelpMessage: "设置#gg 对话的API接口的系统提示词，自动将提示词中的字符串 {{user_name}} 替换为用户昵称/群昵称",
        //   component: "InputTextArea",
        //   componentProps: {
        //     placeholder: '你是一个有用的助手，你更喜欢说中文。你会根据用户的问题，通过搜索引擎获取最新的信息来回答问题。你的回答会尽可能准确、客观。',
        //   },
        // },
        // {
        //   field: 'gg_groupContextLength',
        //   label: '[#gg]读取群聊天记录数',
        //   bottomHelpMessage: '允许机器人读取近期的最多群聊聊天记录条数（实际可获取条数取决于适配器）',
        //   component: 'InputNumber',
        //   componentProps: {
        //     min: 0,
        //     step: 1,
        //   },
        // },
        // {
        //   field: "gg_useMarkdown",
        //   label: "[#gg]图片对话模式",
        //   bottomHelpMessage: "开启后将以图片形式显示对话内容，支持markdown格式",
        //   component: "Switch",
        // },
        // {
        //   field: "gg_forwardMessage",
        //   label: "[#gg]发送合并消息",
        //   bottomHelpMessage: "开启后在图片对话模式下会同时转发原始消息",
        //   component: "Switch",
        // },
        // {
        //   field: "gg_quoteMessage",
        //   label: "[#gg]引用原消息",
        //   bottomHelpMessage: "开启后回复时会引用原消息",
        //   component: "Switch",
        // },
        // {
        //   field: "gg_useSearch",
        //   label: "[#gg]搜索功能",
        //   bottomHelpMessage: "开启后Gemini将使用搜索引擎获取最新信息来回答问题，仅限gemini-2.0-flash-exp模型及后续支持该功能的模型",
        //   component: "Switch",
        // },
        // {
        //   field: "gg_useVertexAI",
        //   label: "[#gg]使用Vertex AI格式",
        //   bottomHelpMessage: "开启后将使用Google Vertex AI的请求格式（在Google Cloud Vertex AI平台上调用Gemini API的请求和响应格式），不知道是什么的话就关闭",
        //   component: "Switch",
        // },
        // {
        //   field: "gg_mustNeedImgLength",
        //   label: "[#gg]必需图片",
        //   bottomHelpMessage: "填写该接口必须使用的图片张数，若用户使用该接口时必须附带/引用图片的图片不足，则要求用户发送图片，常用于图生图/图片鉴赏/ControlNet",
        //   helpMessage: '单位：张',
        //   component: "InputNumber",
        //   componentProps: {
        //     min: 0,
        //     step: 1,
        //   },
        // },
        // {
        //   field: "gg_defaultImages",
        //   label: "[#gg]默认图片",
        //   bottomHelpMessage: "设置必需图片的默认本地图片路径，当需要图片时会自动读取这些本地图片与用户发送的图片合并，无需每次手动发送固定参考图（仅在必需图片数>0时生效）。Windows示例：D:\\xiazai\\image.jpg ；Linux示例：/home/user/images/ref.jpg ；支持带空格/引号的路径",
        //   component: "GTags",
        //   componentProps: {
        //     placeholder: '请输入本地图片绝对路径',
        //     allowAdd: true,
        //     allowDel: true,
        //     valueParser: ((value) => value.split(',').map(v => v.trim()).filter(v => v) || []),
        //   },
        // },
        // {
        //   field: "gg_enableImageGeneration",
        //   label: "[#gg]文生图功能",
        //   bottomHelpMessage: "开启后Gemini将支持文生图功能，可以生成图片，仅限gemini-2.0-flash-exp模型及后续支持该功能的模型",
        //   component: "Switch",
        // },
        // {
        //   field: "gg_mustReturnImgRetriesTimes",
        //   label: "[#gg]必须返回图片",
        //   bottomHelpMessage: "重试次数：该接口必须返回图片，若没有返回图片，则执行重试的次数。",
        //   helpMessage: '单位：重试次数',
        //   component: "InputNumber",
        //   componentProps: {
        //     min: 0,
        //     step: 1,
        //   },
        // },
        // {
        //   field: "gg_isOnlyMaster",
        //   label: "[#gg]仅限主人使用",
        //   bottomHelpMessage: "开启后默认配置仅限主人使用",
        //   component: "Switch",
        // },
        {
          component: "Divider",
          label: "对话全局设置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "gg_ss_useContext",
          label: "上下文功能",
          bottomHelpMessage: "使用 OpenAI API 与 Gemini 默认指令 [#ss][#gg] 时，开启后将保留对话历史记录；[#gg][#ss]的共享上下文",
          component: "Switch",
        },
        {
          field: "gg_maxHistoryLength",
          label: "历史记录条数",
          bottomHelpMessage: "使用 OpenAI API 与 Gemini 默认指令 [#ss][#gg] 时，设置保留的历史记录条数，仅保留最近的N条记录；可用指令：#sf结束对话 #sf结束全部对话",
          component: "InputNumber",
          componentProps: {
            min: 1,
            step: 1,
          },
        },
        {
          field: "gg_HistoryExTime",
          label: "历史记录过期时间",
          helpMessage: '单位：小时',
          bottomHelpMessage: "全局/所有接口 设置保留的历史记录的过期时间；可用指令：#sf结束对话 #sf结束全部对话",
          component: "InputNumber",
          componentProps: {
            min: 1,
            step: 1,
          },
        },
        {
          field: "groupMultiChat",
          label: "群聊多人对话",
          bottomHelpMessage: "全局/所有接口 开启后群聊中的用户可以在同一话题中与AI聊天，每个群聊都有独立的对话上下文；需要开启“上下文功能”",
          component: "Switch",
        },
        {
          field: "mediaMaxSizeInMB",
          label: "媒体识别最大体积",
          helpMessage: '单位：MB',
          bottomHelpMessage: "Gemini接口 图片/视频内容识别时最大体积，目前仅支持 Gemini",
          component: "InputNumber",
          componentProps: {
            min: 1,
            step: 1,
          },
        },
        {
          label: '暖群功能',
          component: 'SOFT_GROUP_BEGIN'
        },
        {
          component: "Divider",
          label: "群自动打招呼配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "groupSayHello.enabled",
          label: "启用自动打招呼",
          bottomHelpMessage: "开启后将在配置的群中定时自动打招呼，使用Gemini生成打招呼内容；更改后重启生效；可用指令：#打招呼配置 #立即打招呼",
          component: "Switch",
        },
        {
          field: 'groupSayHello.cron_time',
          label: '定时表达式配置',
          bottomHelpMessage: '定时打招呼，重启生效，默认每1小时执行一次：0 0 * * * ? *',
          component: 'EasyCron',
          componentProps: {
            placeholder: '请输入或选择Cron表达式',
          },
        },
        {
          field: "groupSayHello.allowGroups",
          label: "🍓群单独设置",
          bottomHelpMessage: "填写允许自动打招呼的群号列表，留空则不在任何群打招呼；可在群内使用 #自动打招呼开启/关闭 来管理",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "groupId",
                label: "群号",
                required: true,
                bottomHelpMessage: "允许的群组的群号；提示：可以对同一个群配置多个不同接口的配置",
                component: "Input",
              },
              {
                field: 'switchOn',
                label: '开启打招呼',
                bottomHelpMessage: '开启或关闭该群的自动打招呼',
                component: 'Switch'
              },
              {
                field: "replyRate",
                label: "打招呼的概率",
                bottomHelpMessage: '到预定的定时表达式时间后，判断此群此次打招呼的概率，默认为1',
                component: 'InputNumber',
                componentProps: {
                  min: 0,
                  max: 1,
                  step: 0.01
                }
              },
              {
                field: 'usingAPI',
                label: '使用接口',
                bottomHelpMessage: "选择要使用的Gemini接口配置，需要先在 对话功能标签页中设置-[#gg]接口，记得关闭接口中的“读取群聊天记录数”；（如果更改了接口顺序的话，记得也要修改此选项）",
                component: 'Select',
                componentProps: {
                  options: (Config.getConfig()?.gg_APIList || []).map((item, index) => {
                    return { label: item.remark || `接口${index + 1}`, value: index + 1 }
                  }).concat([{ label: "使用默认配置", value: 0 }])
                },
              },
              {
                field: "groupPrompt",
                label: "群单独提示词",
                bottomHelpMessage: '除了接口中的系统提示词(System Prompt)外，还可以在这里设置输入提示词(Input)。',
                component: "InputTextArea",
                componentProps: {
                  placeholder: '请根据以下最近的群聊记录，生成一条像真人一样的回复，长度控制在50字以内，直接输出内容，不要加任何前缀或解释。',
                },
              },
              {
                field: 'trueAtUser',
                label: 'At用户',
                bottomHelpMessage: '在打招呼中真的At用户',
                component: 'Switch'
              },
              {
                field: "botQQArr",
                label: "使用的Bot QQ号",
                bottomHelpMessage: "指定使用哪个Bot发送打招呼消息，留空则使用默认Bot；多个Bot时填写QQ号",
                component: "GTags",
                componentProps: {
                  placeholder: '请输入Bot QQ号',
                  allowAdd: true,
                  allowDel: true,
                  valueParser: ((value) => value.split(',') || []),
                },
              },
            ],
          },
        },
        {
          label: '群自动表情包配置',
          component: 'Divider'
        },
        {
          field: 'autoEmoticons.useEmojiSave',
          label: '启用表情保存',
          bottomHelpMessage: '是否启用表情保存/偷取/发送；更改后重启生效；自动偷取保存并发送表情包目录： /data/autoEmoticons/emoji_save/群号/ ； 手动下载自定义表情包目录（支持子文件夹）： /data/autoEmoticons/PaimonChuoYiChouPictures/ ；群单独指令：#哒咩 #自动表情包[开启|关闭] #表情包配置',
          component: 'Switch'
        },
        {
          field: 'autoEmoticons.maxEmojiSize',
          label: '表情大小限制',
          bottomHelpMessage: '表情包文件大小限制 (MB)，全局生效',
          component: 'InputNumber',
          componentProps: {
            min: 0,
            step: 1
          }
        },
        {
          field: 'autoEmoticons.allowGroups',
          label: '🍓群单独设置',
          bottomHelpMessage: '填写需要保存和发送表情包的群号，每个群可单独配置参数；（推荐设置该选项，设置后支持定时发送表情包，否则只能通过群内消息概率触发）；也可在群内使用 #自动表情包开启/关闭',
          component: 'GSubForm',
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: 'groupId',
                label: '群号',
                required: true,
                bottomHelpMessage: '需要启用表情包功能的群号',
                component: 'Input',
              },
              {
                field: 'switchOn',
                label: '开启自动表情包',
                bottomHelpMessage: '开启或关闭该群的自动表情包',
                component: 'Switch'
              },
              {
                field: 'replyRate',
                label: '发送表情概率',
                bottomHelpMessage: '每次触发时发送偷取表情的概率（0~1）；每5分钟判断一次是否触发 与 每次接受到消息后是否触发；默认0.05',
                component: 'InputNumber',
                componentProps: {
                  min: 0,
                  max: 1,
                  step: 0.001
                }
              },
              {
                field: 'sendCD',
                label: '发送冷却时间(秒)',
                bottomHelpMessage: '本群发送表情后的冷却时间（秒），默认299秒',
                component: 'InputNumber',
                componentProps: {
                  min: 1,
                  step: 1
                }
              },
              {
                field: 'confirmCount',
                label: '表情确认次数',
                bottomHelpMessage: '在记录时间内收到多少次同一图片才保存为表情包，默认3次',
                component: 'InputNumber',
                componentProps: {
                  min: 1,
                  step: 1
                }
              },
              {
                field: 'maxEmojiCount',
                label: '表情包最大数量',
                bottomHelpMessage: '本群最多保存多少个表情包，超出后随机删除旧表情，默认50',
                component: 'InputNumber',
                componentProps: {
                  min: 1,
                  step: 10
                }
              },
              {
                component: 'Divider',
                label: '⏰ 生效时间限制（可选）',
                componentProps: {
                  orientation: 'left',
                  plain: true,
                },
              },
              {
                field: 'timeRestrictionEnabled',
                label: '启用生效时间限制',
                bottomHelpMessage: '（本群）是否启用时间限制，启用后“限制定时任务”与“限制消息触发”至少开启1项',
                component: 'Switch'
              },
              {
                field: 'activeStartTime',
                label: '活跃开始时间',
                bottomHelpMessage: '（本群）格式：HH:mm，例如：08:00',
                component: 'Input',
                componentProps: {
                  placeholder: '08:00',
                }
              },
              {
                field: 'activeEndTime',
                label: '活跃结束时间',
                bottomHelpMessage: '（本群）格式：HH:mm，例如：23:00（支持跨夜）',
                component: 'Input',
                componentProps: {
                  placeholder: '23:00',
                }
              },
              {
                field: 'restrictScheduledTask',
                label: '限制定时任务',
                bottomHelpMessage: '（本群）开启后，在非活跃时间段不会由定时任务触发表情包',
                component: 'Switch'
              },
              {
                field: 'restrictMessageTrigger',
                label: '限制消息触发',
                bottomHelpMessage: '（本群）开启后，在非活跃时间段不会由群聊消息触发表情包',
                component: 'Switch'
              },
            ]
          }
        },
        {
          field: 'autoEmoticons.getBotByQQ_targetQQArr',
          label: 'BotQQ号',
          bottomHelpMessage: 'Bot多开qq时指定一个或多个Bot发送表情包，否则将随机使用1个已登录的Bot',
          component: "GTags",
          componentProps: {
            placeholder: '请输入qq号',
            allowAdd: true,
            allowDel: true,
            valueParser: ((value) => value.split(',') || []),
          },
        },
        {
          label: '复读 & 打断复读配置',
          component: 'Divider'
        },
        {
          field: "autoRepeat_config",
          label: "🍓群单独设置",
          bottomHelpMessage: "复读 & 打断复读；群单独指令：#自动复读[开启|关闭] #打断复读[开启|关闭] #自动复读状态",
          component: "GSubForm",
          componentProps: {
            multiple: true,
            schemas: [
              {
                field: "groupId",
                label: "群号",
                required: true,
                bottomHelpMessage: "群号",
                component: "Input",
              },
              {
                field: "enabled",
                label: "自动复读",
                required: false,
                bottomHelpMessage: "是否启用自动复读，默认关闭",
                component: 'Switch'
              },
              {
                field: "triggerCount",
                label: "触发复读的次数",
                required: false,
                bottomHelpMessage: "触发复读的次数，默认3次",
                component: "InputNumber",
                componentProps: {
                  min: 1,
                  step: 1,
                },
              },
              {
                field: "probability",
                label: "复读概率",
                required: false,
                bottomHelpMessage: "复读概率，默认1",
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  max: 1,
                  step: 0.01,
                },
              },
              {
                field: "breakEnabled",
                label: "打断复读",
                required: false,
                bottomHelpMessage: "是否启用打断复读，默认关闭",
                component: 'Switch'
              },
              {
                field: "breakCount",
                label: "打断的次数",
                required: false,
                bottomHelpMessage: "打断的次数，默认5次",
                component: "InputNumber",
                componentProps: {
                  min: 1,
                  step: 1,
                },
              },
              {
                field: "breakProbability",
                label: "打断概率",
                required: false,
                bottomHelpMessage: "打断概率，默认0.8",
                component: "InputNumber",
                componentProps: {
                  min: 0,
                  max: 1,
                  step: 0.01,
                },
              },
              {
                field: "cooldown",
                label: "冷却时间",
                required: false,
                bottomHelpMessage: "冷却时间（秒），默认30秒",
                component: "InputNumber",
                componentProps: {
                  min: 1,
                  step: 1,
                },
              },
            ],
          },
        },
        {
          label: '语音功能',
          component: 'SOFT_GROUP_BEGIN'
        },
        {
          label: 'Fish.audio的设置',
          component: 'Divider'
        },
        {
          field: "voiceSwitch",
          label: "语音功能开关",
          bottomHelpMessage: "更改后重启生效",
          component: "Switch",
        },
        {
          field: 'fish_apiKey',
          label: 'Fish ApiKey',
          bottomHelpMessage: '收费，但是用手机号接码后可以获得10刀，API KEY获取地址：https://fish.audio/zh-CN/go-api/api-keys',
          component: 'Input'
        },
        {
          field: 'fish_reference_id',
          label: '发音人ID',
          bottomHelpMessage: '这里填入你想要的模型model的代码，例如派蒙的是efc1ce3726a64bbc947d53a1465204aa；可用指令：#搜索fish音色[名称]',
          component: 'Input'
        },
        {
          field: 'fish_text_blacklist',
          label: '同传文本黑名单',
          bottomHelpMessage: '可以写上你不想发音的句子，例如一些命令反馈',
          component: "GTags",
          componentProps: {
            placeholder: '请输文本',
            allowAdd: true,
            allowDel: true,
            showPrompt: true,
            promptProps: {
              content: '请输文本',
              okText: '添加',
              rules: [
                { required: true, message: '不能为空' },
              ],
            },
            valueParser: ((value) => value.split(',') || []),
          },
        },
        {
          field: "enableTranslation",
          label: "翻译功能开关",
          bottomHelpMessage: "开启翻译功能，将要进行同传的语言变成日语",
          component: "Switch",
        },
        {
          field: "targetLang",
          label: "翻译目标语言",
          bottomHelpMessage: "翻译目标语言",
          component: "Select",
          componentProps: {
            options: [
              { label: "日语", value: "JA" },
              { label: "英语", value: "EN" },
            ],
          },
        },
        {
          label: 'WebSocket服务',
          component: 'SOFT_GROUP_BEGIN'
        },
        {
          component: "Divider",
          label: "WebSocket服务配置（远程版）",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "enableWS",
          label: "启用WebSocket服务",
          bottomHelpMessage: "是否启用WebSocket服务，用于在网页端 https://sf.maliy.top/ 或 https://sfd.maliy.top/ ，进行对话&绘图；如果是从没有ws的版本更新过来的，请重新安装依赖；重启生效",
          component: "Switch",
        },
        {
          field: "wsPort",
          label: "服务端口",
          bottomHelpMessage: "WebSocket服务监听的端口号，默认8081，请确保服务器防火墙开放此端口；重启生效",
          component: "InputNumber",
          componentProps: {
            min: 1,
            max: 65535,
            step: 1,
          },
        },
        {
          field: "wsLogLevel",
          label: "日志级别",
          bottomHelpMessage: "WebSocket服务的日志记录级别；重启生效",
          component: "Select",
          componentProps: {
            options: [
              { label: "调试", value: "debug" },
              { label: "信息", value: "info" },
              { label: "警告", value: "warn" },
              { label: "错误", value: "error" },
            ],
          },
        },
        {
          field: "wsDefaultUser",
          label: "Web端默认用户名",
          bottomHelpMessage: "设置Web端用户的默认昵称，提示词中的字符串 {{user_name}} 会被替换为该用户名；重启生效",
          component: "Input",
          componentProps: {
            placeholder: "小白",
          },
        },
        {
          field: "wsPassword",
          label: "WebSocket密码",
          bottomHelpMessage: "设置WebSocket服务的访问密码，建议修改默认密码；重启生效",
          component: "InputPassword",
          componentProps: {
            placeholder: "请输入访问密码",
          },
        },
        {
          component: "Divider",
          label: "WebSocket服务配置（远程版）↑所有配置结束↑",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          component: "Divider",
          label: "WebUI服务配置（本地版）",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "webUI.enable",
          label: "启用WebUI服务",
          bottomHelpMessage: "是否启用WebUI服务，启用后可通过 http://服务器IP:端口 直接访问对话界面，支持IPv6，无需代理；重启生效；可用指令：#sf设置webui服务开 #sf登录 #sfweb帮助",
          component: "Switch",
        },
        {
          field: "webUI.host",
          label: "监听地址",
          bottomHelpMessage: "WebUI服务监听的地址，0.0.0.0表示监听所有接口（允许外部访问），127.0.0.1仅允许本机访问；重启生效",
          component: "Input",
          componentProps: {
            placeholder: "0.0.0.0",
          },
        },
        {
          field: "webUI.basePath",
          label: "挂载路径",
          bottomHelpMessage: "WebUI服务的挂载路径，默认为根路径/；重启生效",
          component: "Input",
          componentProps: {
            placeholder: "/",
          },
        },
        {
          field: "webUI.auth.type",
          label: "认证方式",
          bottomHelpMessage: "WebUI服务的认证方式，password为密码认证，none为无认证（不推荐用于公网）；重启生效",
          component: "Select",
          componentProps: {
            options: [
              { label: "密码认证", value: "password" },
              { label: "验证码登录", value: "code" },
              { label: "无认证", value: "none" },
            ],
          },
        },
        {
          field: "webUI.auth.password",
          label: "WebUI访问密码",
          bottomHelpMessage: "设置WebUI服务的访问密码，留空表示不设置密码；重启生效",
          component: "InputPassword",
          componentProps: {
            placeholder: "请输入访问密码",
          },
        },
        {
          field: "webUI.logLevel",
          label: "WebUI日志级别",
          bottomHelpMessage: "WebUI服务的日志记录级别；重启生效",
          component: "Select",
          componentProps: {
            options: [
              { label: "调试", value: "debug" },
              { label: "信息", value: "info" },
              { label: "错误", value: "error" },
            ],
          },
        },
        {
          component: "Divider",
          label: "HTTP 配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "webUI.http.enable",
          label: "启用 HTTP",
          bottomHelpMessage: "是否启用 HTTP 服务。可单独使用，或与 HTTPS 同时使用（实现自动跳转）；重启生效",
          component: "Switch",
        },
        {
          field: "webUI.http.port",
          label: "HTTP 端口",
          bottomHelpMessage: "HTTP 服务监听端口，默认 8082。如开启 HTTPS 跳转，建议保持 80；重启生效",
          component: "InputNumber",
          componentProps: {
            min: 1,
            max: 65535,
            step: 1,
          },
        },
        {
          field: "webUI.http.redirectToHttps",
          label: "HTTP 跳转到 HTTPS",
          bottomHelpMessage: "开启后，HTTP 请求会自动 301 跳转到 HTTPS（需要先启用 HTTPS）；重启生效",
          component: "Switch",
        },
        {
          component: "Divider",
          label: "HTTPS/TLS 配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "webUI.tls.enable",
          label: "启用 HTTPS",
          bottomHelpMessage: "是否启用 HTTPS 加密传输；可与 HTTP 同时使用；重启生效",
          component: "Switch",
        },
        {
          field: "webUI.tls.port",
          label: "HTTPS 端口",
          bottomHelpMessage: "HTTPS 服务监听端口，默认 8443。如有域名证书，建议改为 443；重启生效",
          component: "InputNumber",
          componentProps: {
            min: 1,
            max: 65535,
            step: 1,
          },
        },
        {
          field: "webUI.tls.autoGenerate",
          label: "自动生成自签名证书",
          bottomHelpMessage: "无域名时自动生成证书（浏览器会显示'不安全'，但数据已加密）。如已配置证书路径，此项失效；重启生效",
          component: "Switch",
        },
        {
          field: "webUI.tls.cert",
          label: "SSL 证书路径（可选）",
          bottomHelpMessage: "SSL 证书文件(.pem/.crt)的绝对路径。留空且开启自动生成时会自动创建；重启生效",
          component: "Input",
          componentProps: {
            placeholder: "/path/to/cert.pem",
          },
        },
        {
          field: "webUI.tls.key",
          label: "SSL 私钥路径（可选）",
          bottomHelpMessage: "SSL 私钥文件(.key/.pem)的绝对路径。留空且开启自动生成时会自动创建；重启生效",
          component: "Input",
          componentProps: {
            placeholder: "/path/to/key.pem",
          },
        },
        {
          component: "Divider",
          label: "证书管理",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "webUI._certTip",
          label: "证书生成提示",
          bottomHelpMessage: "使用自动生成证书时，证书会保存在 data/sf-plugin/certs/ 目录下。首次访问会显示'不安全'，点击'高级'→'继续前往'即可",
          component: "Input",
          componentProps: {
            disabled: true,
            placeholder: "无需填写，仅作提示",
          },
        },
        {
          component: "Divider",
          label: "安全配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "webUI.security.allowedHosts",
          label: "允许的域名",
          bottomHelpMessage: '允许访问的域名列表，留空表示允许所有；示例：["example.com", "www.example.com"]；重启生效',
          component: "GTags",
          componentProps: {
            placeholder: "输入域名后回车",
            allowAdd: true,
            allowClear: true,
          },
        },
        {
          field: "webUI.security.blacklist",
          label: "IP 黑名单",
          bottomHelpMessage: "禁止访问的 IP 地址列表；重启生效",
          component: "GTags",
          componentProps: {
            placeholder: "输入 IP 后回车",
            allowAdd: true,
            allowClear: true,
          },
        },
        {
          field: "webUI.security.maxAuthAttempts",
          label: "最大认证失败次数",
          bottomHelpMessage: "允许的最大密码错误次数，超过将被锁定；0 表示不限制；重启生效",
          component: "InputNumber",
          componentProps: {
            min: 0,
            max: 10,
            step: 1,
          },
        },
        {
          field: "webUI.security.lockoutDuration",
          label: "认证锁定时间(秒)",
          bottomHelpMessage: "认证失败次数超过限制后的锁定时间（秒）；重启生效",
          component: "InputNumber",
          componentProps: {
            min: 30,
            max: 3600,
            step: 30,
          },
        },
        {
          field: "webUI.masters",
          label: "WebUI 主人列表",
          bottomHelpMessage: "指定哪些 QQ 号是 WebUI 主人（与 Bot 主人独立），可添加多个 QQ 号，主人有管理权限；留空则自动使用 Bot 配置中的主人；重启生效",
          component: "GTags",
          componentProps: {
            placeholder: "输入 QQ 号后回车",
            allowAdd: true,
            allowClear: true,
          },
        },
        {
          field: "webUI.security.onlyMaster",
          label: "仅主人可登录",
          bottomHelpMessage: "开启后只有 Bot 主人可以使用 WebUI，其他用户无法登录；重启生效",
          component: "Switch",
        },
        {
          field: "webUI.security.accessLog",
          label: "启用访问日志",
          bottomHelpMessage: "是否记录访问日志，日志文件保存在 data/sf-plugin/logs/webui-access.log；重启生效",
          component: "Switch",
        },
        {
          field: "webUI.security.approvalMode",
          label: "权限模式",
          bottomHelpMessage: "WebUI 使用权限模式：auto=所有人可用，approval=需要主人审批，master_only=仅主人可用；重启生效。approval模式下审批命令：#sf批准列表 #sf批准 编号/QQ号 #sf批准 全部 #sf拒绝 编号/QQ号",
          component: "Select",
          componentProps: {
            options: [
              { label: "所有人可用（无需审批）", value: "auto" },
              { label: "需要审批（主人批准后才能使用）", value: "approval" },
              { label: "仅主人可用", value: "master_only" },
            ],
          },
        },
        {
          component: "Divider",
          label: "CORS 跨域配置",
          componentProps: {
            orientation: "left",
            plain: true,
          },
        },
        {
          field: "webUI.security.cors.enable",
          label: "启用 CORS",
          bottomHelpMessage: "是否启用跨域支持，启用后可指定允许的源域名；重启生效",
          component: "Switch",
        },
        {
          field: "webUI.security.cors.origins",
          label: "允许的源域名",
          bottomHelpMessage: '允许跨域访问的源域名列表，留空表示允许所有（不建议），示例：["https://example.com"]；重启生效',
          component: "GTags",
          componentProps: {
            placeholder: "输入域名后回车",
            allowAdd: true,
            allowClear: true,
          },
        },
        {
          label: '小功能',
          component: 'SOFT_GROUP_BEGIN'
        },
        {
          component: 'Divider',
          label: 'LLM 模型斩杀线',
          componentProps: {
            orientation: 'left',
            plain: true,
          },
        },
        {
          field: 'llmKillLine.artificialAnalysisApiKey',
          label: 'Artificial Analysis API Key',
          bottomHelpMessage: '用于 #LLM模型斩杀线 拉取实时模型能力与任务成本数据。可在 https://artificialanalysis.ai/ 创建，免费层填 free。',
          component: 'InputPassword'
        },
        {
          field: 'llmKillLine.artificialAnalysisApiTier',
          label: 'Artificial Analysis 层级',
          bottomHelpMessage: '免费 Key 请选择 free；Pro/Commercial Key 可显示相应订阅目录。',
          component: 'Select',
          componentProps: {
            options: [
              { label: 'Free', value: 'free' },
              { label: 'Pro', value: 'pro' },
              { label: 'Commercial', value: 'commercial' },
            ],
          },
        },
        {
          field: 'llmKillLine.defaultAnchorModel',
          label: '默认斩杀锚点模型',
          bottomHelpMessage: '默认值为 DeepSeek V4 Flash。支持高级模糊匹配（如 gpt 5.6、opus 5 等）',
          component: 'Input',
          componentProps: {
            placeholder: 'deepseek 4 flash',
            allowClear: true,
          },
        },
        {
          component: 'Divider',
          label: '视频解析',
          componentProps: {
            orientation: 'left',
            plain: true,
          },
        },
        {
          field: "douyinTV",
          label: "抖音解析",
          bottomHelpMessage: "启用抖音解析；需要安装 Python3 和 依赖 pip install aiohttp",
          component: "Switch",
        },
        {
          field: "kuaishouTV",
          label: "快手解析",
          bottomHelpMessage: "启用快手解析；需要安装 Python3 和 依赖 pip3 install requests",
          component: "Switch",
        },
        {
          field: 'turnOnBilitv',
          label: 'b站解析',
          bottomHelpMessage: '开启b站后，将会解析并发送bilibili链接或小程序关联的视频',
          component: 'Switch'
        },
        {
          field: 'video_maxSizeMB',
          label: '视频大小限制',
          bottomHelpMessage: 'b站、抖音解析视频容量超过该值将不会下载，防止发送信息时爆内存重启',
          helpMessage: '单位：MB',
          component: 'InputNumber',
          componentProps: {
            min: 1,
            step: 1
          }
        },
        {
          field: 'napcat_stream_video',
          label: '以NapCat流式传输',
          bottomHelpMessage: '启用后视频通过 NapCat stream API 分片上传发送，绕过 base64 大小限制；需 NapCat OneBot 支持',
          component: 'Switch'
        },
        {
          component: 'Divider',
          label: '图片工具',
          componentProps: {
            orientation: 'left',
            plain: true,
          },
        },
        {
          field: "PY_ImageToolsSwitch",
          label: "图片操作",
          bottomHelpMessage: "开启指令 #图片操作帮助，例如 #gif变速 2x；需要安装 Python3 和 依赖 pip install Pillow requests pil-utils",
          component: "Switch",
        },
        {
          label: '帮助',
          component: 'SOFT_GROUP_BEGIN'
        },
        {
          component: 'Divider',
          label: '配置教程',
          componentProps: {
            orientation: 'left',
            plain: true,
          },
        },
        {
          field: 'readme',
          label: '插件首页（必读） 🍌',
          component: 'Input',
          componentProps: {
            readonly: true,
            defaultValue: 'https://github.com/AIGC-Yunzai/siliconflow-plugin'
          }
        },
        {
          field: 'tutorial_link',
          label: '绘画&对话接口配置教程 🍈',
          component: 'Input',
          componentProps: {
            readonly: true,
            defaultValue: 'https://aigc-yunzai.me/siliconflow/%E5%A6%82%E4%BD%95%E9%85%8D%E7%BD%AE'
          }
        },
        {
          field: 'openrouter_helper',
          label: '手办化ai生图配置教程 🍉',
          component: 'Input',
          componentProps: {
            readonly: true,
            defaultValue: 'https://github.com/AIGC-Yunzai/siliconflow-plugin/blob/main/docs/OpemAI_API_Gemini.md'
          }
        },
        {
          field: 'moscope_helper',
          label: '魔搭绘画配置教程 🍇',
          component: 'Input',
          componentProps: {
            readonly: true,
            defaultValue: 'https://github.com/AIGC-Yunzai/siliconflow-plugin/blob/main/docs/moscope.md'
          }
        },
        {
          component: 'Divider',
          label: '辅助工具',
          componentProps: {
            orientation: 'left',
            plain: true,
          },
        },
        {
          field: 'tags_link',
          label: 'AI画图Tags生产站 🥭',
          component: 'Input',
          componentProps: {
            readonly: true,
            defaultValue: 'https://nai4-tag-select.pages.dev/'
          }
        },
        {
          field: 'slink_link',
          label: '直链服务器 🍎',
          component: 'Input',
          componentProps: {
            readonly: true,
            defaultValue: 'https://huggingface.co/spaces/xiaozhian/slink/tree/main?duplicate=true'
          }
        },
      ],
      getConfigData() {
        let config = Config.getConfig()
        config.config_presets = Config.getConfig("presets")

        return config
      },

      setConfigData(data, { Result }) {
        let config = Config.getConfig()
        let config_presets = Config.getConfig("presets")

        // 根据 带点的路径 对 config 赋值
        for (let [keyPath, value] of Object.entries(data)) {
          // 注意: data 并不存在 data['config_presets'] ，仅存在 带点的路径
          if (keyPath.startsWith("config_presets.")) {
            lodash.set(config_presets, keyPath.replace(/^config_presets\./, ""), value);
          } else {
            lodash.set(config, keyPath, value)
          }
        }
        /**
         * @description: 转换 config.{} component: 'Select' 的 mode: 'tags'
         * @param {*} targetObj config
         * @param {*} sourceObj data
         * @param {*} path data[''] 中的点路径字符串值
         * @return {*}
         */
        const assignFirstElementIfExists = (targetObj, sourceObj, path) => {
          const sourceData = sourceObj[path];
          if (sourceData == null) return;
          const firstElement = Array.isArray(sourceData) ? sourceData[0] : sourceData;
          if (firstElement != null) {
            const assignPath = path.startsWith('config.') ? path.slice(7) : path;
            const keys = assignPath.split('.');
            let current = targetObj;
            for (let i = 0; i < keys.length - 1; i++) {
              const key = keys[i];
              if (current[key] == null) {
                current[key] = {};
              }
              current = current[key];
            }
            const lastKey = keys[keys.length - 1];
            current[lastKey] = firstElement;
          }
        };
        if (Array.isArray(config.gg_APIList)) {
          config.gg_APIList.forEach(item => {
            assignFirstElementIfExists(item, item, 'model');
          });
        }
        assignFirstElementIfExists(config, data, 'imageModel');
        assignFirstElementIfExists(config, data, 'Jimeng.model');
        assignFirstElementIfExists(config, data, 'Jimeng.videoModel');

        // 验证配置
        try {
          Config.validateConfig(config)
        } catch (err) {
          return Result.error('配置验证失败: ' + err.message)
        }

        config.sfBaseUrl = config.sfBaseUrl.replace(/\/$/, '')
        config.mj_apiBaseUrl = config.mj_apiBaseUrl.replace(/\/$/, '')
        config.mj_translationBaseUrl = config.mj_translationBaseUrl.replace(/\/$/, '')

        try {
          const saved = Config.setConfig(config)
          const saved_presets = Config.setConfig(config_presets, "presets")
          if (!saved || !saved_presets) {
            return Result.error('保存失败，请查看控制台')
          }
          return Result.ok({}, '保存成功~')
        } catch (err) {
          return Result.error('保存失败: ' + err.message)
        }
      },
    },
  }
}
