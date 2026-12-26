/**
 * 从单个 OpenAI SSE JSON 载荷中提取增量文本
 * @param {Object} payload 解析后的 JSON 对象
 * @param {'chat'|'completion'} mode 接口模式
 * @returns {string} 提取出的增量文本
 */
export function extractDeltaText(payload, mode = 'chat') {
  if (!payload || !Array.isArray(payload.choices) || payload.choices.length === 0) {
    return ''
  }
  const firstChoice = payload.choices[0]
  if (mode === 'chat') {
    if (firstChoice.delta && typeof firstChoice.delta.content === 'string') {
      return firstChoice.delta.content
    }
    if (firstChoice.message && typeof firstChoice.message.content === 'string') {
      return firstChoice.message.content
    }
    return ''
  }
  return typeof firstChoice.text === 'string' ? firstChoice.text : ''
}

/**
 * 解析单行 SSE data 字段内容并分发回调
 * @param {string} rawData 去除 "data:" 前缀后的字符串
 * @param {Object} options 解析回调配置
 * @returns {boolean} 若收到 [DONE] 信号返回 true
 */
function processDataPayload(rawData, { mode, onText, onError, onDone }) {
  const trimmed = rawData.trim()
  if (!trimmed) {
    return false
  }
  if (trimmed === '[DONE]') {
    if (typeof onDone === 'function') {
      onDone()
    }
    return true
  }

  let parsed
  try {
    parsed = JSON.parse(trimmed)
  } catch (error) {
    return false
  }

  if (parsed && parsed.error) {
    const errorMsg = parsed.error.message || 'API 返回异常错误'
    if (typeof onError === 'function') {
      onError(new Error(errorMsg))
    }
    return true
  }

  const deltaText = extractDeltaText(parsed, mode)
  if (deltaText && typeof onText === 'function') {
    onText(deltaText)
  }
  return false
}

/**
 * 创建可安全处理 UTF-8 跨分片与不完整行的 OpenAI SSE 解析器
 * @param {Object} options 配置对象
 * @param {'chat'|'completion'} [options.mode='chat'] 模型调用模式
 * @param {Function} [options.onText] 收到增量文本时的回调
 * @param {Function} [options.onError] 收到服务端错误时的回调
 * @param {Function} [options.onDone] 流结束时的回调
 * @returns {{ feed: Function, flush: Function }} 流解析器实例
 */
export function createSseParser({ mode = 'chat', onText, onError, onDone } = {}) {
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let finished = false

  /**
   * 逐行消费缓冲区中的完整 SSE 数据行
   * @param {boolean} isFinal 是否为最后一次刷新
   */
  function consumeBuffer(isFinal) {
    // 统一兼容 CRLF 与 LF 换行符
    const lines = buffer.split(/\r?\n/)
    // 非最后一次刷新时，保留末尾可能不完整的残片等待下次 chunk 拼接
    buffer = isFinal ? '' : (lines.pop() || '')

    for (const line of lines) {
      if (finished) {
        return
      }
      const trimmedLine = line.trim()
      if (!trimmedLine || trimmedLine.startsWith(':')) {
        continue
      }
      if (trimmedLine.startsWith('data:')) {
        const payloadText = trimmedLine.slice(5)
        const isDone = processDataPayload(payloadText, { mode, onText, onError, onDone })
        if (isDone) {
          finished = true
          return
        }
      }
    }

    // 兜底：若整个响应是非 SSE 的纯 JSON 错误体（如代理直接返回错误 JSON）
    if (isFinal && !finished && lines.length > 0) {
      const joined = lines.join('\n').trim()
      if (joined.startsWith('{') && joined.endsWith('}')) {
        processDataPayload(joined, { mode, onText, onError, onDone })
      }
    }
  }

  return {
    /**
     * 喂入一段二进制 chunk 并解析完整行
     * @param {Uint8Array} chunk 原始流数据块
     */
    feed(chunk) {
      if (finished || !chunk) {
        return
      }
      buffer += decoder.decode(chunk, { stream: true })
      consumeBuffer(false)
    },

    /**
     * 冲刷解码器与缓冲区中残留的末尾数据
     */
    flush() {
      if (finished) {
        return
      }
      buffer += decoder.decode()
      consumeBuffer(true)
      if (!finished) {
        finished = true
        if (typeof onDone === 'function') {
          onDone()
        }
      }
    },
  }
}
