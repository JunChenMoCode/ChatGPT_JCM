import i18n from '@/config/i18n'

/**
 * 防抖函数：在事件高频触发时，延迟执行最后一次回调
 * @param {Function} fn 需要防抖的目标函数
 * @param {number} delay 延迟时间（毫秒），默认 300ms
 * @returns {Function} 包装后的防抖函数
 */
export function debounce(fn, delay = 300) {
  let timer = null
  return function (...args) {
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, delay)
  }
}

/**
 * 节流函数：在指定时间窗口内最多执行一次回调
 * @param {Function} fn 需要节流的目标函数
 * @param {number} delay 节流时间间隔（毫秒），默认 200ms
 * @returns {Function} 包装后的节流函数
 */
export function throttle(fn, delay = 200) {
  let timer = null
  return function (...args) {
    if (timer) {
      return
    }
    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, delay)
  }
}

/**
 * 容器平滑垂直滚动动画
 * @param {HTMLElement} obj 目标滚动容器元素
 * @param {number} target 目标 scrollTop 值
 * @param {Function} [onComplete] 滚动完成后的可选回调
 */
export function animation(obj, target, onComplete) {
  if (!obj) {
    return
  }
  const safeTarget = Math.max(0, Math.round(target))
  if (obj.timer) {
    clearInterval(obj.timer)
  }

  obj.timer = setInterval(() => {
    const distance = safeTarget - obj.scrollTop
    // 距离小于 2px 时直接吸附到底部，避免小数像素导致的死循环
    if (Math.abs(distance) <= 2) {
      obj.scrollTop = safeTarget
      clearInterval(obj.timer)
      obj.timer = null
      if (typeof onComplete === 'function') {
        onComplete()
      }
      return
    }
    const step = distance > 0 ? Math.ceil(distance / 6) : Math.floor(distance / 6)
    const prevScrollTop = obj.scrollTop
    obj.scrollTop = prevScrollTop + step

    // 若容器已到达滚动边界无法继续移动，则主动结束定时器
    if (obj.scrollTop === prevScrollTop) {
      clearInterval(obj.timer)
      obj.timer = null
      if (typeof onComplete === 'function') {
        onComplete()
      }
    }
  }, 16)
}

/**
 * 校验文件扩展名是否为允许的图片类型
 * @param {string} fileName 文件名或路径
 * @returns {{ valid: boolean, message: string }} 校验结果与提示文本
 */
export function judgeFileType(fileName) {
  if (!fileName) {
    return { valid: false, message: i18n.t('util_js.select') }
  }
  const dotIndex = fileName.lastIndexOf('.')
  if (dotIndex === -1) {
    return { valid: false, message: i18n.t('util_js.path') }
  }
  const allowedExts = ['.jpg', '.jpeg', '.gif', '.bmp', '.png', '.webp']
  const extName = fileName.substring(dotIndex).toLowerCase()
  if (!allowedExts.includes(extName)) {
    const errMsg = i18n.t('util_js.notallowed') + allowedExts.join('|') + i18n.t('util_js.type') + extName
    return { valid: false, message: errMsg }
  }
  return { valid: true, message: '' }
}

/**
 * 获取常见 MIME 类型与文件展示分类的映射表
 * @returns {Record<string, string>} MIME 映射对象
 */
export function fileType() {
  return {
    'application/msword': 'word',
    'application/pdf': 'pdf',
    'application/vnd.ms-powerpoint': 'ppt',
    'application/vnd.ms-excel': 'excel',
    'application/zip': 'zpi',
  }
}

/**
 * 将字节数格式化为人类可读的文件大小字符串
 * @param {number} bytes 文件字节数
 * @returns {string} 格式化结果（如 "1.25 MB"）
 */
export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '0 B'
  }
  if (bytes < 1024) {
    return `${bytes} B`
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

/**
 * 数字前置补零至两位
 * @param {number} value 原始数值
 * @returns {string} 两位字符串
 */
function padZero(value) {
  return value < 10 ? `0${value}` : `${value}`
}

/**
 * 获取当前本地时间字符串（YYYY-MM-DD HH:mm:ss）
 * @returns {string} 格式化后的当前时间
 */
export function getNowTime() {
  const date = new Date()
  const year = date.getFullYear()
  const month = padZero(date.getMonth() + 1)
  const day = padZero(date.getDate())
  const hour = padZero(date.getHours())
  const minute = padZero(date.getMinutes())
  const second = padZero(date.getSeconds())
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

/**
 * 将日期字符串格式化为展示用时间（YYYY/MM/DD HH:mm:ss）
 * @param {string|number|Date} dateInput 日期输入
 * @returns {string} 格式化后的时间字符串
 */
export function JCMFormatDate(dateInput) {
  // 兼容 Safari/旧版内核对 "YYYY-MM-DD HH:mm:ss" 解析问题
  const normalized = typeof dateInput === 'string' ? dateInput.replace(/-/g, '/') : dateInput
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) {
    return String(dateInput || '')
  }
  const year = date.getFullYear()
  const month = padZero(date.getMonth() + 1)
  const day = padZero(date.getDate())
  const hour = padZero(date.getHours())
  const minute = padZero(date.getMinutes())
  const second = padZero(date.getSeconds())
  return `${year}/${month}/${day} ${hour}:${minute}:${second}`
}

/**
 * 将 Unix 秒级时间戳转换为本地可读时间
 * @param {number} timestamp 秒级时间戳
 * @returns {string} 格式化后的时间文本
 */
export function JCMFormatTimestamp(timestamp) {
  if (!timestamp) {
    return '-'
  }
  const date = new Date(timestamp * 1000)
  if (Number.isNaN(date.getTime())) {
    return '-'
  }
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }
  return date.toLocaleDateString('zh-CN', options)
}

/**
 * 使用隐藏 textarea 降级执行同步剪贴板复制
 * @param {string} content 待复制文本
 * @returns {boolean} 是否复制成功
 */
function fallbackCopyText(content) {
  if (!document.execCommand) {
    return false
  }
  const el = document.createElement('textarea')
  el.value = content
  el.setAttribute('readonly', '')
  el.style.position = 'fixed'
  el.style.left = '-9999px'
  el.style.top = '0'
  document.body.appendChild(el)
  el.select()
  let success = false
  try {
    success = document.execCommand('copy')
  } catch (error) {
    success = false
  }
  document.body.removeChild(el)
  return success
}

/**
 * 复制文本到系统剪贴板（优先现代 Clipboard API，自动兼容旧版浏览器）
 * @param {string} content 待复制的文本内容
 * @returns {Promise<boolean>} 是否复制成功
 */
export async function copyToClipboard(content) {
  const text = content == null ? '' : String(content)
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch (error) {
      // 权限受限或非 HTTPS 场景下降级使用 execCommand
      return fallbackCopyText(text)
    }
  }
  if (window.clipboardData) {
    window.clipboardData.clearData()
    window.clipboardData.setData('Text', text)
    return true
  }
  return fallbackCopyText(text)
}

/**
 * 生成唯一 UUID v4 标识
 * @returns {string} UUID 字符串
 */
export function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  let timestamp = Date.now()
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    timestamp += performance.now()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
    const random = (timestamp + Math.random() * 16) % 16 | 0
    timestamp = Math.floor(timestamp / 16)
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16)
  })
}

/**
 * 判断当前是否运行在 Electron 桌面客户端环境中
 * @returns {boolean} 是否为 Electron 端
 */
export function isPc() {
  return typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes(' electron/')
}

/**
 * 判断当前是否运行在移动端浏览器环境中
 * @returns {boolean} 是否为移动端
 */
export function isMobileDevice() {
  return typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
}

/**
 * 校验字符串是否为合法的 HTTP/HTTPS URL
 * @param {string} url 待校验地址
 * @returns {boolean} 是否合法
 */
export function isValidHttpUrl(url) {
  if (typeof url !== 'string' || !url.trim()) {
    return false
  }
  try {
    const parsed = new URL(url.trim())
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname)
  } catch (error) {
    return false
  }
}

/**
 * 规范化 API 基础地址（去除首尾空白、尾部斜杠及多余的末尾 /v1，避免拼出 /v1/v1 导致 404）
 * @param {string} url 原始地址
 * @param {string} [fallback='https://api.openai.com'] 默认兜底地址
 * @returns {string} 规范化后的根地址（不含末尾 /v1）
 */
export function normalizeBaseUrl(url, fallback = 'https://api.openai.com') {
  const trimmed = typeof url === 'string' ? url.trim() : ''
  const target = trimmed || fallback
  return target.replace(/\/+$/, '').replace(/\/v1$/i, '')
}
