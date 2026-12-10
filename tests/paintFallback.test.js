/**
 * 仅绘画模式 / 必须返回图片：出图没出成时回复该说什么
 * 运行：npm test（即 node --test，自动发现 tests/ 下所有 *.test.js）
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { describeMissingDraw, isImageRequested, truncateText } from '../utils/common.js'

// 文案故意写死：与 #dd 保持同一口径本身是验收要求，改文案就要同步改这里
const HINT_PREFIX = '绘画生成失败: 模型只返回了文字（没有生成图片）：'
const EMPTY_TEXT = '接口没有返回图片，也没有返回任何文字，可能是接口异常或被模型拒绝，请稍后重试或换一个接口'

// 思考标签的尖括号用码点拼：写文件时源码里的 "<think" 字面量容易被工具链吞掉半个标签
const LT = String.fromCharCode(60)
const GT = String.fromCharCode(62)
const think = (inner) => `${LT}think${GT}${inner}${LT}/think${GT}`

test('仅绘画 + 无图 + 纯文字：改写成绘画失败提示，并带上模型原话', () => {
    const hint = describeMissingDraw({ text: '抱歉，我无法生成这张图。', paintModel: true, hasImages: false })
    assert.equal(hint, `${HINT_PREFIX}抱歉，我无法生成这张图。`)
})

test('仅绘画 + 有图：不改写', () => {
    assert.equal(describeMissingDraw({ text: '给你画好了', paintModel: true, hasImages: true }), null)
})

test('仅绘画 + 文字里还有链接：保留原文，用户还能点', () => {
    assert.equal(
        describeMissingDraw({ text: '图在这 https://example.com/a.png', paintModel: true, hasImages: false }),
        null
    )
})

test('仅绘画 + 文字里是 markdown 图片：保留原文（图可能只是没被提取出来）', () => {
    assert.equal(
        describeMissingDraw({ text: '![生成的图片](https://example.com/b.png)', paintModel: true, hasImages: false }),
        null
    )
})

test('仅绘画 + 文字里是 data URI 图：保留原文（useMarkdown 只检查不提取）', () => {
    const dataUri = `data:image/png;base64,${'A'.repeat(64)}`
    assert.equal(describeMissingDraw({ text: `![图](${dataUri})`, paintModel: true, hasImages: false }), null)
})

test('没开仅绘画、也没要求必须返回图片：普通对话不动', () => {
    assert.equal(describeMissingDraw({ text: '我不太确定', paintModel: false, hasImages: false }), null)
    assert.equal(describeMissingDraw({ text: '', paintModel: false, hasImages: false }), null)
})

test('只开了必须返回图片：保留模型原话，不冒充成绘画失败', () => {
    assert.equal(
        describeMissingDraw({ text: '这张画我不能画', paintModel: false, mustReturnImages: true, hasImages: false }),
        null
    )
})

test('既没图也没字：仍给既有兜底文案', () => {
    for (const paintModel of [true, false]) {
        const hint = describeMissingDraw({ text: '   ', paintModel, mustReturnImages: true, hasImages: false })
        assert.equal(hint, EMPTY_TEXT, `paintModel=${paintModel} 应回兜底文案，实际：${hint}`)
    }
})

test('只有 think 块、没有正文：回兜底文案，不留一个孤零零的冒号', () => {
    const hint = describeMissingDraw({ text: ` ${think('用户要画猫，我先想构图')}`, paintModel: true, hasImages: false })
    assert.equal(hint, EMPTY_TEXT)
})

test('think 块 + 正文：正文进入提示，思考过程不泄露', () => {
    const hint = describeMissingDraw({
        text: `抱歉，画不了。${think('我先想想怎么措辞')}`,
        paintModel: true,
        hasImages: false,
    })
    assert.equal(hint, `${HINT_PREFIX}抱歉，画不了。`)
})

test('超长原话：截断到 200 字并以 … 结尾', () => {
    const hint = describeMissingDraw({ text: '啊'.repeat(500), paintModel: true, hasImages: false })
    assert.ok(hint.endsWith('…'))
    assert.equal(hint.length, HINT_PREFIX.length + 200 + 1)
})

test('truncateText：短文本原样，长文本加省略号', () => {
    assert.equal(truncateText('短句'), '短句')
    assert.equal(truncateText('a'.repeat(201), 200), `${'a'.repeat(200)}…`)
    assert.equal(truncateText(null), '')
})

test('isImageRequested：仅绘画或必须返回图片才算在要图', () => {
    assert.equal(isImageRequested({ paintModel: true }), true)
    assert.equal(isImageRequested({ mustReturnImgRetriesTimes: 2 }), true)
    assert.equal(isImageRequested({ paintModel: false, mustReturnImgRetriesTimes: 0 }), false)
    assert.equal(isImageRequested({}), false)
})
