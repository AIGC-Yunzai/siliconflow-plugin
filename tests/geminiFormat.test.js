/**
 * DD 绘图 - Gemini 格式断言
 * 运行：npm test（即 node --test，自动发现 tests/ 下所有 *.test.js）
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {
    normalizeGeminiBaseUrl,
    sniffImageMimeType,
    snapAspectRatio,
    resolveAspectRatio,
    assertSupportedImages,
    buildGeminiRequestBody,
    buildGeminiRequest,
    parseExtraParams,
    parseGeminiResponse,
    DEFAULT_GEMINI_BASE_URL,
} from '../utils/dd_gemini.js'

test('接口地址：留空走 Google 官方', () => {
    assert.equal(normalizeGeminiBaseUrl(''), DEFAULT_GEMINI_BASE_URL)
    assert.equal(normalizeGeminiBaseUrl(undefined), DEFAULT_GEMINI_BASE_URL)
})

test('接口地址：站点根 / 带 /v1beta / 带完整路径 都归一到根', () => {
    assert.equal(normalizeGeminiBaseUrl('https://new3.588686.xyz'), 'https://new3.588686.xyz')
    assert.equal(normalizeGeminiBaseUrl('https://new3.588686.xyz/v1beta'), 'https://new3.588686.xyz')
    assert.equal(normalizeGeminiBaseUrl('https://new3.588686.xyz/v1beta/'), 'https://new3.588686.xyz')
    assert.equal(
        normalizeGeminiBaseUrl('https://new3.588686.xyz/v1beta/models/gemini-nano-banana-3:generateContent?key=sk-xxx'),
        'https://new3.588686.xyz'
    )
})

test('请求地址：拼出 v1beta 路径，Key 同时进 query 与请求头', () => {
    const { url, headers } = buildGeminiRequest({
        baseUrl: 'https://new3.588686.xyz/v1beta',
        model: 'gemini-nano-banana-3',
        apiKey: 'sk-abc',
    })
    assert.equal(url, 'https://new3.588686.xyz/v1beta/models/gemini-nano-banana-3:generateContent?key=sk-abc')
    assert.equal(headers['x-goog-api-key'], 'sk-abc')
    assert.equal(headers['Content-Type'], 'application/json')
})

test('MIME：按魔数识别 jpeg / png / webp / gif / bmp', () => {
    assert.equal(sniffImageMimeType('/9j/4AAQSkZJRg=='), 'image/jpeg')
    assert.equal(sniffImageMimeType('iVBORw0KGgo='), 'image/png')
    assert.equal(sniffImageMimeType('UklGRhIAAABXRUJQ'), 'image/webp')
    assert.equal(sniffImageMimeType('R0lGODlhAQAB'), 'image/gif')
    assert.equal(sniffImageMimeType('Qk1GAAAAAA=='), 'image/bmp')
    assert.equal(sniffImageMimeType(''), 'image/png')
})

test('比例：整除直接命中，非整除按最接近比例', () => {
    assert.equal(snapAspectRatio(1024, 1024), '1:1')
    assert.equal(snapAspectRatio(1024, 576), '16:9')
    assert.equal(snapAspectRatio(2048, 1152), '16:9')
    assert.equal(snapAspectRatio(1000, 1000), '1:1')
})

test('比例：非法宽高返回 null', () => {
    assert.equal(snapAspectRatio(0, 100), null)
    assert.equal(snapAspectRatio('a', 'b'), null)
})

test('比例：默认 1:1 不下发，显式指定才下发', () => {
    assert.equal(resolveAspectRatio({ ratio: '1:1' }), null)
    assert.equal(resolveAspectRatio({ ratio: '16:9', ratioExplicit: true }), '16:9')
    assert.equal(resolveAspectRatio({ ratio: '4:5', ratioExplicit: true }), '4:5')
    assert.equal(resolveAspectRatio({ width: 2048, height: 1152 }), '16:9')
})

test('请求体：纯文生图只有一个 text part', () => {
    const body = buildGeminiRequestBody({ prompt: '一只会飞的猪' })
    assert.deepEqual(body.contents[0].parts, [{ text: '一只会飞的猪' }])
    assert.deepEqual(body.contents[0].role, 'user')
    assert.deepEqual(body.generationConfig.responseModalities, ['TEXT', 'IMAGE'])
})

test('请求体：图生图的 inlineData 带嗅探出的 MIME', () => {
    const body = buildGeminiRequestBody({ prompt: '改成手办', images: ['/9j/4AAQSkZJRg=='] })
    assert.equal(body.contents[0].parts.length, 2)
    assert.deepEqual(body.contents[0].parts[1].inlineData, {
        mimeType: 'image/jpeg',
        data: '/9j/4AAQSkZJRg==',
    })
})

test('请求体：data: 前缀会被剥掉', () => {
    const body = buildGeminiRequestBody({ images: ['data:image/png;base64,iVBORw0KGgo='] })
    assert.deepEqual(body.contents[0].parts[0].inlineData, {
        mimeType: 'image/png',
        data: 'iVBORw0KGgo=',
    })
})

test('请求体：gif / bmp 直接给出可读错误，不白发一次请求', () => {
    assert.throws(() => buildGeminiRequestBody({ images: ['R0lGODlhAQAB'] }), /不支持 GIF/)
    assert.throws(() => buildGeminiRequestBody({ images: ['Qk1GAAAAAA=='] }), /不支持 BMP/)
})

test('参考图预检：不支持的格式能被单独拦住（供扣额度前调用）', () => {
    assert.doesNotThrow(() => assertSupportedImages(['/9j/4AAQ', 'iVBORw0KGgo=', 'UklGRhIAAABXRUJQ']))
    assert.throws(() => assertSupportedImages(['R0lGODlhAQAB']), /不支持 GIF/)
})

test('请求体：WxH 折算成比例，像素不发给 Gemini', () => {
    const body = buildGeminiRequestBody({ prompt: '猫', parameters: { width: 2048, height: 1152 } })
    assert.deepEqual(body.generationConfig.imageConfig, { aspectRatio: '16:9' })
    assert.equal(body.generationConfig.width, undefined)
    assert.equal(body.generationConfig.height, undefined)
})

test('请求体：高级传参进 generationConfig，已消费的键被排除', () => {
    const body = buildGeminiRequestBody({
        prompt: '猫',
        parameters: { topP: 0.5, seed: 123, n: 2, ratio: '1:1', upimgs: 2, negative_prompt: '丑', width: 512, height: 512 },
    })
    assert.equal(body.generationConfig.topP, 0.5)
    for (const key of ['seed', 'n', 'ratio', 'upimgs', 'negative_prompt', 'width', 'height']) {
        assert.equal(body.generationConfig[key], undefined, `${key} 不应被转发`)
    }
})

test('请求体：嵌套对象原样并入 generationConfig（点号写法由 parse_Oai 拆成嵌套）', () => {
    const body = buildGeminiRequestBody({ prompt: '猫', parameters: { imageConfig: { aspectRatio: '21:9' } } })
    assert.equal(body.generationConfig.imageConfig.aspectRatio, '21:9')
})

test('请求体：锅巴额外参数优先级最高', () => {
    const body = buildGeminiRequestBody({
        prompt: '猫',
        parameters: { width: 2048, height: 1152 },
        extraParams: '{"imageConfig":{"aspectRatio":"9:16"},"temperature":0.7}',
    })
    assert.equal(body.generationConfig.imageConfig.aspectRatio, '9:16')
    assert.equal(body.generationConfig.temperature, 0.7)
})

test('请求体：默认不发 safetySettings，开关打开才发（与出图模型同五类）', () => {
    assert.equal(buildGeminiRequestBody({ prompt: '猫' }).safetySettings, undefined)
    const safety = buildGeminiRequestBody({ prompt: '猫', enableSafety: true }).safetySettings
    assert.equal(safety.length, 5)
    assert.ok(safety.some(item => item.category === 'HARM_CATEGORY_CIVIC_INTEGRITY'))
})

test('额外参数：合法 JSON 解析成对象，非法 JSON 返回错误交给调用方记录', () => {
    assert.deepEqual(parseExtraParams('{"temperature":0.7}'), { value: { temperature: 0.7 }, error: null })
    assert.equal(parseExtraParams('').value, null)
    assert.ok(parseExtraParams('{不是 JSON').error instanceof Error)
    assert.ok(parseExtraParams('[1,2]').error instanceof Error)
})

test('请求体：额外参数是非法 JSON 时不抛错、也不影响出图', () => {
    const body = buildGeminiRequestBody({ prompt: '猫', extraParams: '{不是 JSON' })
    assert.deepEqual(body.generationConfig.responseModalities, ['TEXT', 'IMAGE'])
})

test('响应：多个 inlineData 全部收下', () => {
    const parsed = parseGeminiResponse({
        candidates: [{
            content: {
                role: 'model',
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: 'AAA' } },
                    { inlineData: { mimeType: 'image/png', data: 'BBB' } },
                ],
            },
            finishReason: 'STOP',
        }],
    })
    assert.deepEqual(parsed.images, ['base64://AAA', 'base64://BBB'])
    assert.equal(parsed.error, '')
})

test('响应：只返回文字时把文字作为失败原因', () => {
    const parsed = parseGeminiResponse({
        candidates: [{ content: { parts: [{ text: '我不能画这个' }] }, finishReason: 'STOP' }],
    })
    assert.equal(parsed.images.length, 0)
    assert.match(parsed.error, /只返回了文字/)
    assert.match(parsed.error, /我不能画这个/)
})

test('响应：被安全拦截时给中文文案', () => {
    assert.match(parseGeminiResponse({ promptFeedback: { blockReason: 'SAFETY' } }).error, /安全系统拦截/)
    assert.match(parseGeminiResponse({ candidates: [{ finishReason: 'IMAGE_SAFETY' }] }).error, /安全系统拦截/)
})

test('响应：上游 error 对象直接透出 message', () => {
    assert.equal(parseGeminiResponse({ error: { message: 'API key not valid' } }).error, 'API key not valid')
})
