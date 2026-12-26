/**
 * 本地持久化存储键名常量
 */
export const STORAGE_KEYS = {
  SESSIONS: 'openai_manager_sessions_v1',
  SETTINGS: 'openai_manager_settings_v1',
  API_BASE_URL: 'openai_manager_api_base_url_v1',
  LANG: 'lang',
}

/**
 * 安全读取 localStorage 中的 JSON 数据
 * @template T
 * @param {string} key 存储键名
 * @param {T} defaultValue 读取失败或无数据时的默认值
 * @returns {T} 解析后的数据或默认值
 */
export function readStorage(key, defaultValue) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null || raw === '') {
      return defaultValue
    }
    return JSON.parse(raw)
  } catch (error) {
    return defaultValue
  }
}

/**
 * 安全写入 JSON 数据到 localStorage
 * @param {string} key 存储键名
 * @param {*} value 待持久化的数据
 * @returns {boolean} 是否写入成功
 */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    return false
  }
}

/**
 * 安全删除 localStorage 指定键值
 * @param {string} key 存储键名
 */
export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    // 忽略隐私模式等场景下的存储访问异常
  }
}
