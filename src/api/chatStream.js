import { getApiBaseUrl } from './index'
import { isReasoningModel } from './getData'
import { createSseParser, extractDeltaText } from '@/util/sseParser'

/**
 * 构建标准 Chat Completions 请求体
 * - 自动适配推理模型（o1/o3/o4/gpt-5）改用 max_completion_tokens 并省略不支持的采样参数
 * - 支持可选 systemPrompt 前置注入
 * - 自动剔除空字符串 stop 令牌
 * @param {Object} params 对话生成参数
 * @param {Array<{ role: string, content: string }>} messages 上下文消息数组
 * @returns {Object} 可直接序列化的请求体
 */
export function buildChatRequestBody(params, messages) {
  const finalMessages = []
  const systemPrompt = typeof params.systemPrompt === 'string' ? params.systemPrompt.trim() : ''
  if (systemPrompt) {
    finalMessages.push({
      role: 'system',
      content: systemPrompt,
    })
  }
  if (Array.isArray(messages)) {
    finalMessages.push(...messages)
  }

  const reasoning = isReasoningModel(params.model)
  const body = {
    model: params.model,
    messages: finalMessages,
    stream: Boolean(params.stream),
  }

  if (reasoning) {
    // 推理模型使用 max_completion_tokens，且不传递可能被拒绝的采样/惩罚参数
    if (params.max_tokens && Number(params.max_tokens) > 0) {
      body.max_completion_tokens = Number(params.max_tokens)
    }
    return body
  }

  body.max_tokens = params.max_tokens
  body.temperature = params.temperature
  body.top_p = params.top_p
  body.n = params.n || 1
  body.presence_penalty = params.presence_penalty
  body.frequency_penalty = params.frequency_penalty

  if (typeof params.stop === 'string' && params.stop.trim() !== '') {
    body.stop = params.stop.trim()
  }
  return body
}

/**
 * 构建旧版 Completions 接口请求体
 * @param {Object} params 生成参数
 * @param {string} prompt 当前输入提示词
 * @returns {Object} 可直接序列化的请求体
 */
export function buildCompletionRequestBody(params, prompt) {
  const body = {
    model: params.model,
    prompt,
    max_tokens: params.max_tokens,
    temperature: params.temperature,
    top_p: params.top_p,
    n: params.n || 1,
    stream: Boolean(params.stream),
    echo: Boolean(params.echo),
    presence_penalty: params.presence_penalty,
    frequency_penalty: params.frequency_penalty,
  }
  if (typeof params.suffix === 'string' && params.suffix !== '') {
    body.suffix = params.suffix
  }
  if (typeof params.stop === 'string' && params.stop.trim() !== '') {
    body.stop = params.stop.trim()
  }
  return body
}

/**
 * 从非 2xx 的 fetch Response 中提取可读错误信息
 * @param {Response} response fetch 响应对象
 * @returns {Promise<string>} 错误详情文本
 */
async function readHttpErrorMessage(response) {
  try {
    const text = await response.text()
    if (!text) {
      return `HTTP ${response.status} ${response.statusText || ''}`.trim()
    }
    const parsed = JSON.parse(text)
    if (parsed && parsed.error && parsed.error.message) {
      return parsed.error.message
    }
    return text.slice(0, 300)
  } catch (error) {
    return `HTTP ${response.status} ${response.statusText || ''}`.trim()
  }
}

/**
 * 以流式方式读取 fetch 响应体并交给 SSE 解析器
 * @param {Response} response 成功的 HTTP 响应
 * @param {'chat'|'completion'} mode 接口类型
 * @param {Function} onText 收到增量文本回调
 * @returns {Promise<void>}
 */
async function consumeSseResponse(response, mode, onText) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    throw new Error('当前运行环境不支持流式响应读取')
  }
  const reader = response.body.getReader()
  let streamError = null
  const parser = createSseParser({
    mode,
    onText,
    onError: err => {
      streamError = err
    },
  })

  try {
    let finished = false
    while (!finished) {
      const { done, value } = await reader.read()
      if (done) {
        finished = true
      } else if (value) {
        parser.feed(value)
        if (streamError) {
          throw streamError
        }
      }
    }
    parser.flush()
    if (streamError) {
      throw streamError
    }
  } finally {
    reader.releaseLock()
  }
}

/**
 * 执行一次文本对话或补全请求（统一支持流式、非流式与 AbortSignal 主动中断）
 * @param {Object} options 调用参数
 * @returns {Promise<void>}
 */
export async function requestTextGeneration({
  mode = 'chat',
  params,
  messages = [],
  prompt = '',
  token,
  signal,
  onText,
}) {
  const endpoint = mode === 'chat' ? '/v1/chat/completions' : '/v1/completions'
  const requestBody = mode === 'chat'
    ? buildChatRequestBody(params, messages)
    : buildCompletionRequestBody(params, prompt)

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${token || ''}`,
      'Content-Type': 'application/json',
      Accept: requestBody.stream ? 'text/event-stream' : 'application/json',
    },
    body: JSON.stringify(requestBody),
  })

  if (!response.ok) {
    const errMsg = await readHttpErrorMessage(response)
    const err = new Error(errMsg)
    err.status = response.status
    throw err
  }

  if (requestBody.stream) {
    await consumeSseResponse(response, mode, onText)
    return
  }

  const data = await response.json()
  if (data && data.error) {
    throw new Error(data.error.message || '接口返回错误')
  }
  const fullText = extractDeltaText(data, mode)
  if (fullText && typeof onText === 'function') {
    onText(fullText)
  }
}
