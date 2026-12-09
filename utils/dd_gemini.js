/**
 * DD 绘图 - Gemini 格式（v1beta generateContent）请求构建与响应解析
 *
 * 纯函数模块：不依赖 Yunzai 全局对象（logger/segment 等），
 * 因此可以被 tests/geminiFormat.test.js 直接 import 做断言。
 */

/** Gemini 支持的宽高比（imageConfig.aspectRatio 合法值） */
export const GEMINI_ASPECT_RATIOS = [
    "1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9",
];

/** 默认接口地址（Q8：留空走 Google 官方） */
export const DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com";

/**
 * 已被 DD 其它逻辑消费、不应转发给 Gemini 的参数键。
 * 这些键要么在别的地方用掉了（宽高/张数/负面词），要么 Gemini 根本不认。
 */
const CONSUMED_PARAM_KEYS = new Set([
    "ratio", "ratioExplicit", "width", "height", "n", "upimgs",
    "negative_prompt", "steps", "seed",
]);

/** finishReason / blockReason 的友好文案 */
const FINISH_REASON_TEXT = {
    SAFETY: "内容被安全系统拦截，请修改提示词后重试",
    IMAGE_SAFETY: "生成的图片被安全系统拦截，请修改提示词后重试",
    PROHIBITED_CONTENT: "内容被禁止，可能包含违规内容",
    RECITATION: "内容可能涉及版权问题，请重新组织语言",
    BLOCKLIST: "提示词命中禁用词列表",
    SPII: "提示词可能包含敏感个人信息",
    MAX_TOKENS: "输出被截断（MAX_TOKENS），没有拿到图片",
    OTHER: "请求被拦截，原因未知",
};

function stripDataUrl(input) {
    if (typeof input !== "string") return "";
    const value = input.trim();
    if (!value) return "";
    if (value.startsWith("data:")) {
        const match = value.match(/^data:[^;]+;base64,(.+)$/s);
        return match ? match[1] : "";
    }
    if (value.startsWith("base64://")) return value.slice("base64://".length);
    return value;
}

function parseJsonObject(value) {
    if (!value) return null;
    if (typeof value === "object" && !Array.isArray(value)) return value;
    if (typeof value !== "string") return null;
    try {
        const parsed = JSON.parse(value);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

/**
 * 解析锅巴「额外参数」，错误交给调用方记录（本模块不依赖 logger）
 * @param {string|object} value
 * @return {{value: object|null, error: Error|null}}
 */
export function parseExtraParams(value) {
    if (!value) return { value: null, error: null };
    if (typeof value === "object" && !Array.isArray(value)) return { value, error: null };
    if (typeof value !== "string") return { value: null, error: new Error("额外参数必须是 JSON 对象") };
    try {
        const parsed = JSON.parse(value);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return { value: null, error: new Error("额外参数必须是 JSON 对象") };
        }
        return { value: parsed, error: null };
    } catch (error) {
        return { value: null, error };
    }
}

function deepMerge(target, source) {
    for (const [key, value] of Object.entries(source || {})) {
        const isPlainObject = value && typeof value === "object" && !Array.isArray(value);
        const targetIsPlainObject = target[key] && typeof target[key] === "object" && !Array.isArray(target[key]);
        if (isPlainObject && targetIsPlainObject) deepMerge(target[key], value);
        else target[key] = value;
    }
    return target;
}

function truncate(text, max = 200) {
    if (typeof text !== "string") return "";
    return text.length > max ? `${text.slice(0, max)}…` : text;
}

/**
 * 归一化接口地址。
 * 允许用户填：空 / 站点根 / 带 /v1(beta) / 直接粘贴完整 generateContent 地址。
 * @param {string} baseUrl
 * @return {string} 站点根地址（不含末尾斜杠）
 */
export function normalizeGeminiBaseUrl(baseUrl) {
    let raw = typeof baseUrl === "string" ? baseUrl.trim() : "";
    if (!raw) return DEFAULT_GEMINI_BASE_URL;

    raw = raw.replace(/[?#].*$/, "");
    raw = raw.replace(/\/+$/, "");
    raw = raw.replace(/\/v1(?:beta)?\/models\/[^/]+$/i, "");
    raw = raw.replace(/\/+$/, "");
    raw = raw.replace(/\/v1(?:beta)?$/i, "");
    raw = raw.replace(/\/+$/, "");

    return raw || DEFAULT_GEMINI_BASE_URL;
}

/** Gemini inlineData 接受的图片类型（gif/bmp 会被上游 400） */
export const SUPPORTED_IMAGE_MIME_TYPES = ["image/png", "image/jpeg", "image/webp", "image/heic"];

/** 用魔数猜图片 MIME（DD 的图生图只有裸 base64，没有 MIME 信息） */
export function sniffImageMimeType(base64) {
    const head = typeof base64 === "string" ? base64.slice(0, 24) : "";
    if (!head) return "image/png";
    if (head.startsWith("/9j/")) return "image/jpeg";
    if (head.startsWith("iVBOR")) return "image/png";
    if (head.startsWith("R0lGOD")) return "image/gif";
    if (head.startsWith("UklGR")) return "image/webp";
    if (head.startsWith("Qk")) return "image/bmp";
    return "image/png";
}

function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y) {
        [x, y] = [y, x % y];
    }
    return x || 1;
}

/**
 * 把任意宽高折算到最接近的 Gemini 合法宽高比
 * @param {number} width
 * @param {number} height
 * @return {string|null}
 */
export function snapAspectRatio(width, height) {
    const w = Number(width);
    const h = Number(height);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;

    // 先按最大公约数化简，能整除就直接命中
    const divisor = gcd(Math.round(w), Math.round(h));
    const simplified = `${Math.round(w) / divisor}:${Math.round(h) / divisor}`;
    if (GEMINI_ASPECT_RATIOS.includes(simplified)) return simplified;

    // 否则按对数距离找最接近的比例（避免 1:8 和 8:1 距离不对称）
    const target = Math.log(w / h);
    let best = null;
    let bestDiff = Infinity;
    for (const ratio of GEMINI_ASPECT_RATIOS) {
        const [rw, rh] = ratio.split(":").map(Number);
        const diff = Math.abs(Math.log(rw / rh) - target);
        if (diff < bestDiff) {
            bestDiff = diff;
            best = ratio;
        }
    }
    return best;
}

/**
 * 决定这次请求要不要带 imageConfig.aspectRatio
 * 优先：用户显式写的 --16:9 > WxH 语法折算 > 不带（交给模型自己决定）
 * @param {object} parameters handleParam 解析出的参数
 * @return {string|null}
 */
export function resolveAspectRatio(parameters = {}) {
    if (parameters?.ratioExplicit && GEMINI_ASPECT_RATIOS.includes(parameters.ratio)) {
        return parameters.ratio;
    }
    if (parameters?.width && parameters?.height) {
        return snapAspectRatio(parameters.width, parameters.height);
    }
    return null;
}

/**
 * 校验参考图格式：不在支持列表里的（gif/bmp）原样发上去只会被上游 400
 * @param {string[]} images 裸 base64 或 data URL
 * @throws {Error} 有不受支持的图片时抛出可读中文错误
 */
export function assertSupportedImages(images = []) {
    for (const image of Array.isArray(images) ? images : []) {
        const data = stripDataUrl(image);
        if (!data) continue;
        const mimeType = sniffImageMimeType(data);
        if (!SUPPORTED_IMAGE_MIME_TYPES.includes(mimeType)) {
            const format = mimeType.replace("image/", "").toUpperCase();
            throw new Error(`Gemini 图生图不支持 ${format} 格式，请换成 PNG / JPEG / WEBP 后重试`);
        }
    }
}

/**
 * 构建 generateContent 请求体
 * @param {object} options
 * @param {string} options.prompt 提示词
 * @param {string[]} options.images 裸 base64 图片数组
 * @param {object} options.parameters handleParam 解析出的参数
 * @param {string|object} options.extraParams 锅巴「额外参数」，合并进 generationConfig 且优先级最高
 * @param {boolean} options.enableSafety 是否发送 safetySettings（默认不发）
 * @return {object}
 */
export function buildGeminiRequestBody({
    prompt = "",
    images = [],
    parameters = {},
    extraParams = null,
    enableSafety = false,
} = {}) {
    const parts = [];

    // 先校验格式，避免带着必被拒的图去发请求
    assertSupportedImages(images);

    const text = typeof prompt === "string" ? prompt : "";
    if (text.trim()) parts.push({ text });

    for (const image of Array.isArray(images) ? images : []) {
        const data = stripDataUrl(image);
        if (!data) continue;
        parts.push({ inlineData: { mimeType: sniffImageMimeType(data), data } });
    }

    // Gemini 不接受空 contents
    if (parts.length === 0) parts.push({ text: " " });

    const generationConfig = { responseModalities: ["TEXT", "IMAGE"] };

    const aspectRatio = resolveAspectRatio(parameters);
    if (aspectRatio) generationConfig.imageConfig = { aspectRatio };

    // 提示词里的 --topP 0.5 这类高级传参，剩余键并入 generationConfig
    const advanced = {};
    for (const [key, value] of Object.entries(parameters || {})) {
        if (CONSUMED_PARAM_KEYS.has(key)) continue;
        advanced[key] = value;
    }
    deepMerge(generationConfig, advanced);

    // 锅巴「额外参数」优先级最高（可以对 imageConfig 做整体覆盖）
    const extra = parseJsonObject(extraParams);
    if (extra) deepMerge(generationConfig, extra);

    const body = {
        contents: [{ role: "user", parts }],
        generationConfig,
    };

    if (enableSafety) {
        // 与 SF_Painting 出图模型使用的安全设置保持一致，少一项 CIVIC_INTEGRITY 会被上游拒
        body.safetySettings = [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_CIVIC_INTEGRITY", threshold: "BLOCK_NONE" },
        ];
    }

    return body;
}

/**
 * 构建请求地址与请求头（key 同时放 query 与 header，兼容官方与各类中转）
 * @param {object} options
 * @return {{url: string, headers: object}}
 */
export function buildGeminiRequest({ baseUrl, model, apiKey } = {}) {
    const base = normalizeGeminiBaseUrl(baseUrl);
    const modelName = String(model || "").replace(/^models\//, "").trim();

    const url = `${base}/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey || "")}`;
    const headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey || "",
    };

    return { url, headers };
}

/**
 * 解析 generateContent 响应
 * @param {object} data 响应 JSON
 * @return {{images: string[], text: string, finishReason: string, error: string}}
 */
export function parseGeminiResponse(data) {
    const result = { images: [], text: "", finishReason: "", error: "" };

    if (!data || typeof data !== "object") {
        result.error = "接口返回内容为空或不是 JSON";
        return result;
    }

    if (data.error) {
        result.error = data.error.message || JSON.stringify(data.error);
        return result;
    }

    const candidate = data.candidates?.[0];
    result.finishReason = candidate?.finishReason || "";
    const blockReason = data.promptFeedback?.blockReason || "";

    for (const part of candidate?.content?.parts || []) {
        if (!part) continue;
        if (part.inlineData?.data) {
            result.images.push(`base64://${part.inlineData.data}`);
        } else if (part.text) {
            result.text += part.text;
        }
    }

    if (result.images.length === 0) {
        const reason = blockReason || result.finishReason;
        if (reason && reason !== "STOP") {
            result.error = FINISH_REASON_TEXT[reason] || `请求被拦截，原因：${reason}`;
        } else if (result.text.trim()) {
            result.error = `模型只返回了文字（没有生成图片）：${truncate(result.text.trim())}`;
        } else {
            result.error = "接口未返回图片数据";
        }
    }

    return result;
}
