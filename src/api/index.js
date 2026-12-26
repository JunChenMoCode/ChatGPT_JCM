import axios from 'axios'
import { normalizeBaseUrl } from '@/util/util'
import { readStorage, writeStorage, removeStorage, STORAGE_KEYS } from '@/util/storage'

/** 默认 OpenAI API 根地址 */
export const DEFAULT_API_BASE_URL = normalizeBaseUrl(
  process.env.VUE_APP_OPENAI_API_URL,
  'https://api.openai.com'
)

/**
 * 获取当前生效的 OpenAI API 根地址（优先用户本地自定义配置）
 * @returns {string} 规范化后的 API 根地址
 */
export function getApiBaseUrl() {
  const savedUrl = readStorage(STORAGE_KEYS.API_BASE_URL, '')
  return normalizeBaseUrl(savedUrl, DEFAULT_API_BASE_URL)
}

/**
 * 更新并持久化用户自定义的 OpenAI API 根地址
 * @param {string} url 用户输入的地址（为空则恢复默认地址）
 * @returns {string} 生效后的地址
 */
export function setApiBaseUrl(url) {
  const trimmed = typeof url === 'string' ? url.trim() : ''
  if (!trimmed) {
    removeStorage(STORAGE_KEYS.API_BASE_URL)
    return DEFAULT_API_BASE_URL
  }
  const normalized = normalizeBaseUrl(trimmed, DEFAULT_API_BASE_URL)
  writeStorage(STORAGE_KEYS.API_BASE_URL, normalized)
  return normalized
}

/**
 * 从 Axios 错误对象中提取可读错误文案
 * @param {Error} error Axios 抛出的异常对象
 * @returns {string} 适合提示给用户的错误信息
 */
export function extractApiErrorMessage(error) {
  if (!error) {
    return '未知请求错误'
  }
  const respError = error.response && error.response.data && error.response.data.error
  if (respError && respError.message) {
    return respError.message
  }
  if (error.response && error.response.status) {
    return `HTTP ${error.response.status}: ${error.response.statusText || '请求失败'}`
  }
  return error.message || '网络请求异常'
}

/** 独立的 OpenAI HTTP 请求客户端，避免污染全局 axios 默认配置 */
const apiClient = axios.create({
  timeout: 120000,
  withCredentials: false,
})

apiClient.interceptors.response.use(
  response => response,
  error => Promise.reject(error)
)

const base = {
  axios: apiClient,
  /** 动态读取当前生效的 API 根地址，兼容既有调用方式 */
  get baseUrl() {
    return getApiBaseUrl()
  },
}

export default base
