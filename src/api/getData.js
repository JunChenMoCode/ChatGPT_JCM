import base, { getApiBaseUrl } from './index'
import { AI_HEAD_IMG_URL } from '@/store/mutation-types'
import { generateUUID, formatFileSize } from '@/util/util'

const apiClient = base.axios

/** 常见模型精确说明字典 */
const MODEL_DESC_MAP = {
  'gpt-4o': 'OpenAI 多模态旗舰对话模型，兼具高智能与高速响应',
  'gpt-4o-mini': '轻量级高效多模态对话模型，性价比极高',
  'gpt-4-turbo': '高性能 GPT-4 Turbo 对话模型，支持大上下文窗口',
  'gpt-4': '经典 GPT-4 对话模型，适合复杂推理与创作任务',
  'gpt-3.5-turbo': '高性价比经典 ChatGPT 对话模型',
  'gpt-5': '新一代综合推理与多模态旗舰模型',
  'o1': '面向复杂逻辑与数学推理的推理模型',
  'o1-mini': '轻量级推理模型，适合代码与数学推导',
  'o3-mini': '新一代高效推理模型',
  'o4-mini': '轻量高速推理模型',
  'whisper-1': '高精度语音转文本与翻译模型',
  'dall-e-3': '新一代高精细度图像生成模型',
  'dall-e-2': '图像生成与局部编辑模型',
  'gpt-image-1': '新一代多模态原生图像生成与编辑模型',
  'ada': '早期轻量自然语言模型，速度快成本低',
  'babbage': '早期自然语言模型，能力强于 ada',
  'curie': '早期自然语言模型，均衡速度与质量',
  'davinci': '早期能力最强的文本补全基座模型',
}

/** 模型关键词补充说明 */
const MODEL_FEATURE_MAP = {
  code: '的代码处理模型',
  similarity: '的文本相似度计算模型',
  document: '的长文档处理模型',
  text: '的文本处理模型',
  instruct: '的指令微调模型',
  embedding: '的向量嵌入模型',
  tts: '的文本转语音模型',
  realtime: '的实时交互模型',
  transcribe: '的语音识别模型',
}

/** 模型列表优先置顶顺序 */
const PRIORITY_MODELS = [
  'gpt-4o-mini',
  'gpt-4o',
  'gpt-4-turbo',
  'gpt-4',
  'gpt-3.5-turbo',
]

/** 仅支持旧版 /v1/completions 接口的模型前缀 */
const LEGACY_COMPLETION_PREFIXES = [
  'text-davinci',
  'text-curie',
  'text-babbage',
  'text-ada',
  'davinci',
  'curie',
  'babbage',
  'ada',
]

/** 不支持文本对话接口的专用模型前缀或资源 ID 前缀 */
const NON_CHAT_PREFIXES = [
  'file-',
  'ftjob-',
  'whisper',
  'tts-',
  'dall-e',
  'gpt-image',
  'text-embedding',
  'omni-moderation',
  'text-moderation',
  'sora',
]

/**
 * 判断模型是否为 OpenAI 推理系列模型（o1/o3/o4/gpt-5 等，需改用 max_completion_tokens）
 * @param {string} modelId 模型标识
 * @returns {boolean} 是否为推理系列模型
 */
export function isReasoningModel(modelId) {
  if (!modelId || typeof modelId !== 'string') {
    return false
  }
  const lowerId = modelId.toLowerCase()
  return /^(o1|o3|o4|gpt-5)($|-)/.test(lowerId)
}

/**
 * 判断模型是否为图像生成专用模型
 * @param {string} modelId 模型标识
 * @returns {boolean} 是否为生图模型
 */
export function isImageGenerationModel(modelId) {
  if (!modelId || typeof modelId !== 'string') {
    return false
  }
  const lowerId = modelId.toLowerCase()
  return lowerId.startsWith('dall-e') || lowerId.startsWith('gpt-image')
}

/**
 * 判断指定 ID 是否可用于文字对话/补全请求（拦截云端文件 ID、未完成微调任务 ID 及非文本模型）
 * @param {string} modelId 模型或资源 ID
 * @returns {boolean} 是否允许发起文字对话
 */
export function isChatCapableModel(modelId) {
  if (!modelId || typeof modelId !== 'string') {
    return false
  }
  const lowerId = modelId.toLowerCase()
  if (lowerId.includes('embedding') || lowerId.includes('transcribe') || lowerId.includes('tts')) {
    return false
  }
  return !NON_CHAT_PREFIXES.some(prefix => lowerId.startsWith(prefix))
}

/**
 * 判断指定模型是否应走 /v1/chat/completions 对话接口
 * @param {string} modelId 模型标识
 * @returns {boolean} true 表示走 Chat Completions 接口，false 表示走旧版 Completions 接口
 */
export function isChatCompletionModel(modelId) {
  if (!modelId || typeof modelId !== 'string') {
    return true
  }
  const lowerId = modelId.toLowerCase()
  if (lowerId.includes('instruct')) {
    return false
  }
  return !LEGACY_COMPLETION_PREFIXES.some(prefix => lowerId.startsWith(prefix))
}

/**
 * 根据模型 ID 生成人类可读的中文简介
 * @param {string} model 模型 ID
 * @returns {string} 模型描述文案
 */
export function produceModelDesc(model) {
  if (!model) {
    return '未知模型'
  }
  const lowerModel = model.toLowerCase()
  if (MODEL_DESC_MAP[lowerModel]) {
    return MODEL_DESC_MAP[lowerModel]
  }

  let desc = ''
  const matchedBase = Object.keys(MODEL_DESC_MAP).find(key => lowerModel.includes(key))
  if (matchedBase) {
    desc += `基于 ${matchedBase} 系列`
  }
  const matchedFeature = Object.keys(MODEL_FEATURE_MAP).find(key => lowerModel.includes(key))
  if (matchedFeature) {
    desc += MODEL_FEATURE_MAP[matchedFeature]
  }
  return desc || `${model} 模型`
}

/**
 * 构建带认证令牌的请求头
 * @param {string} token OpenAI API Key
 * @param {string|null} [contentType='application/json'] 请求体类型（FormData 传 null）
 * @returns {Record<string, string>} 请求头对象
 */
function buildAuthHeaders(token, contentType = 'application/json') {
  const headers = {
    Authorization: `Bearer ${token || ''}`,
  }
  if (contentType) {
    headers['Content-Type'] = contentType
  }
  return headers
}

/**
 * 编码模型路径片段并保留合法冒号（兼容微调模型 ID 如 ft:gpt-3.5-turbo:...）
 * @param {string} modelId 模型名称
 * @returns {string} 编码后的路径段
 */
function encodeModelPathSegment(modelId) {
  return encodeURIComponent(modelId).replace(/%3A/gi, ':')
}

/**
 * 统一发送 OpenAI 接口请求
 * @param {Object} options 请求配置
 * @returns {Promise<*>} 响应体数据
 */
function requestOpenAi({ method, path, token, data, contentType = 'application/json', responseType }) {
  const config = {
    method,
    url: `${getApiBaseUrl()}${path}`,
    headers: buildAuthHeaders(token, contentType),
  }
  if (data !== undefined) {
    config.data = data
  }
  if (responseType) {
    config.responseType = responseType
  }
  return apiClient(config).then(res => res.data)
}

/**
 * 将常用主流模型按优先级置顶排序
 * @param {Array<Object>} modelList 原始模型对象数组
 * @returns {Array<Object>} 排序后的模型对象数组
 */
function sortModelsWithPriority(modelList) {
  const list = [...modelList]
  for (let i = PRIORITY_MODELS.length - 1; i >= 0; i--) {
    const targetId = PRIORITY_MODELS[i]
    const idx = list.findIndex(item => item.id === targetId)
    if (idx !== -1) {
      const [found] = list.splice(idx, 1)
      list.unshift(found)
    }
  }
  return list
}

/**
 * 构造符合 OpenAI 新版 POST /v1/fine_tuning/jobs 规范的请求体
 * 将 n_epochs、batch_size、learning_rate_multiplier 正确嵌套进 hyperparameters，
 * 并剔除已废弃的 prompt_loss_weight 及空值字段
 * @param {Object} fineTuneConfig 前端微调表单配置
 * @returns {Object} 标准请求体
 */
export function buildFineTuneRequestBody(fineTuneConfig = {}) {
  const trainingFile = typeof fineTuneConfig.training_file === 'string'
    ? fineTuneConfig.training_file.trim()
    : ''
  const model = typeof fineTuneConfig.model === 'string' && fineTuneConfig.model.trim()
    ? fineTuneConfig.model.trim()
    : 'gpt-3.5-turbo'

  const payload = {
    training_file: trainingFile,
    model,
  }

  if (typeof fineTuneConfig.validation_file === 'string' && fineTuneConfig.validation_file.trim()) {
    payload.validation_file = fineTuneConfig.validation_file.trim()
  }
  if (typeof fineTuneConfig.suffix === 'string' && fineTuneConfig.suffix.trim()) {
    payload.suffix = fineTuneConfig.suffix.trim()
  }

  const hyperparameters = {}
  const epochVal = Number(fineTuneConfig.n_epochs)
  if (fineTuneConfig.n_epochs !== '' && fineTuneConfig.n_epochs !== null && fineTuneConfig.n_epochs !== undefined && Number.isFinite(epochVal) && epochVal > 0) {
    hyperparameters.n_epochs = Math.floor(epochVal)
  }
  const batchVal = Number(fineTuneConfig.batch_size)
  if (fineTuneConfig.batch_size !== '' && fineTuneConfig.batch_size !== null && fineTuneConfig.batch_size !== undefined && Number.isFinite(batchVal) && batchVal > 0) {
    hyperparameters.batch_size = Math.floor(batchVal)
  }
  const lrVal = Number(fineTuneConfig.learning_rate_multiplier)
  if (fineTuneConfig.learning_rate_multiplier !== '' && fineTuneConfig.learning_rate_multiplier !== null && fineTuneConfig.learning_rate_multiplier !== undefined && Number.isFinite(lrVal) && lrVal > 0) {
    hyperparameters.learning_rate_multiplier = lrVal
  }
  if (Object.keys(hyperparameters).length > 0) {
    payload.hyperparameters = hyperparameters
  }

  return payload
}

/**
 * 获取 OpenAI 可用模型列表
 * @param {string} token API Key
 * @returns {Promise<Array<Object>>} 格式化后的模型展示对象列表
 */
export const getModels = token => {
  return requestOpenAi({
    method: 'get',
    path: '/v1/models',
    token,
  }).then(payload => {
    const rawList = Array.isArray(payload && payload.data) ? payload.data : []
    const uniqueIds = [...new Set(rawList.map(model => model.id))].sort()
    const formatted = uniqueIds.map(modelId => {
      const desc = produceModelDesc(modelId)
      return {
        img: '',
        name: modelId,
        detail: desc,
        lastMsg: desc,
        id: modelId,
        headImg: AI_HEAD_IMG_URL,
        showHeadImg: true,
        itemType: 'model',
      }
    })
    return sortModelsWithPriority(formatted)
  })
}

/**
 * 获取本地内置角色提示词列表
 * @returns {Promise<Object>} Axios 响应对象
 */
export const getRoles = () => {
  return apiClient({
    method: 'get',
    url: './user_custom.json',
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

/**
 * 根据提示词生成图像
 * @param {Object} params 生图参数（含 model、prompt、n、size）
 * @param {string} token API Key
 * @returns {Promise<Array<Object>>} 生成的图片结果数组
 */
export const createImage = (params, token) => {
  return requestOpenAi({
    method: 'post',
    path: '/v1/images/generations',
    token,
    data: params,
  }).then(payload => (payload && payload.data) || [])
}

/**
 * 根据原图与提示词编辑图像
 * @param {FormData} formData 包含图片与提示词的表单数据
 * @param {string} token API Key
 * @returns {Promise<Array<Object>>} 编辑后的图片结果数组
 */
export const createImageEdit = (formData, token) => {
  return requestOpenAi({
    method: 'post',
    path: '/v1/images/edits',
    token,
    data: formData,
    contentType: null,
  }).then(payload => (payload && payload.data) || [])
}

/**
 * 根据原图生成图像变体
 * @param {FormData} formData 图片表单数据
 * @param {string} token API Key
 * @returns {Promise<Array<Object>>} 图片变体结果数组
 */
export const createImageVariations = (formData, token) => {
  return requestOpenAi({
    method: 'post',
    path: '/v1/images/variations',
    token,
    data: formData,
    contentType: null,
  }).then(payload => (payload && payload.data) || [])
}

/**
 * 将音频转写为文字
 * @param {FormData} formData 音频文件表单
 * @param {string} token API Key
 * @returns {Promise<string|Object>} 转写文本
 */
export const createTranscription = (formData, token) => {
  return requestOpenAi({
    method: 'post',
    path: '/v1/audio/transcriptions',
    token,
    data: formData,
    contentType: null,
  })
}

/**
 * 将音频翻译为英文文本
 * @param {FormData} formData 音频文件表单
 * @param {string} token API Key
 * @returns {Promise<string|Object>} 翻译文本
 */
export const createTranslation = (formData, token) => {
  return requestOpenAi({
    method: 'post',
    path: '/v1/audio/translations',
    token,
    data: formData,
    contentType: null,
  })
}

/**
 * 创建微调任务
 * @param {Object} fineTuneConfig 微调参数配置
 * @param {string} token API Key
 * @returns {Promise<Object>} 创建成功的任务信息
 */
export const createFineTune = (fineTuneConfig, token) => {
  const payload = buildFineTuneRequestBody(fineTuneConfig)
  if (!payload.training_file) {
    return Promise.reject(new Error('training_file 不能为空'))
  }
  return requestOpenAi({
    method: 'post',
    path: '/v1/fine_tuning/jobs',
    token,
    data: payload,
  })
}

/**
 * 获取微调任务列表并按创建时间倒序排列
 * @param {string} token API Key
 * @returns {Promise<Array<Object>>} 微调展示对象列表
 */
export const getFineTunesList = token => {
  return requestOpenAi({
    method: 'get',
    path: '/v1/fine_tuning/jobs',
    token,
  }).then(payload => {
    const jobs = Array.isArray(payload && payload.data) ? payload.data : []
    return jobs
      .map(job => ({
        img: '',
        name: job.fine_tuned_model || '',
        detail: `基于 ${job.model} 微调创建的模型`,
        lastMsg: `基于 ${job.model} 微调创建的模型`,
        id: job.fine_tuned_model || job.id || generateUUID(),
        headImg: AI_HEAD_IMG_URL,
        showHeadImg: true,
        createTime: job.created_at || 0,
        fineTunesId: job.id,
        fineTunesStatus: job.status,
        itemType: 'fineTune',
      }))
      .sort((a, b) => b.createTime - a.createTime)
  })
}

/**
 * 检索指定微调任务详情
 * @param {string} fineTuneId 微调任务 ID
 * @param {string} token API Key
 * @returns {Promise<Object>} 微调任务详情
 */
export const retrieveFineTune = (fineTuneId, token) => {
  return requestOpenAi({
    method: 'get',
    path: `/v1/fine_tuning/jobs/${encodeURIComponent(fineTuneId)}`,
    token,
  })
}

/**
 * 取消正在运行中的微调任务
 * @param {string} fineTuneId 微调任务 ID
 * @param {string} token API Key
 * @returns {Promise<Object>} 取消结果
 */
export const cancelFineTune = (fineTuneId, token) => {
  return requestOpenAi({
    method: 'post',
    path: `/v1/fine_tuning/jobs/${encodeURIComponent(fineTuneId)}/cancel`,
    token,
  })
}

/**
 * 获取微调任务的事件日志列表
 * @param {string} fineTuneId 微调任务 ID
 * @param {string} token API Key
 * @returns {Promise<Object>} 事件列表响应
 */
export const getFineTuneEventsList = (fineTuneId, token) => {
  return requestOpenAi({
    method: 'get',
    path: `/v1/fine_tuning/jobs/${encodeURIComponent(fineTuneId)}/events`,
    token,
  })
}

/**
 * 删除已生成的微调模型
 * @param {string} model 微调模型名称
 * @param {string} token API Key
 * @returns {Promise<Object>} 删除结果
 */
export const deleteFineTuneModel = (model, token) => {
  return requestOpenAi({
    method: 'delete',
    path: `/v1/models/${encodeModelPathSegment(model)}`,
    token,
  })
}

/**
 * 获取云端已上传的文件列表
 * @param {string} token API Key
 * @returns {Promise<Array<Object>>} 格式化后的文件列表
 */
export const getFilesList = token => {
  return requestOpenAi({
    method: 'get',
    path: '/v1/files',
    token,
  }).then(payload => {
    const files = Array.isArray(payload && payload.data) ? payload.data : []
    return files
      .map(file => {
        const desc = `文件ID: ${file.id}，大小: ${formatFileSize(file.bytes)}`
        return {
          img: '',
          name: file.filename,
          detail: desc,
          lastMsg: desc,
          id: file.id || file.filename,
          createTime: file.created_at || 0,
          fileId: file.id,
          itemType: 'file',
        }
      })
      .sort((a, b) => b.createTime - a.createTime)
  })
}

/**
 * 删除指定云端文件
 * @param {string} fileId 文件 ID
 * @param {string} token API Key
 * @returns {Promise<Object>} 删除结果
 */
export const deleteFile = (fileId, token) => {
  return requestOpenAi({
    method: 'delete',
    path: `/v1/files/${encodeURIComponent(fileId)}`,
    token,
  })
}

/**
 * 上传微调所需的 JSONL 文件
 * @param {FormData} formData 包含文件与 purpose 的表单
 * @param {string} token API Key
 * @returns {Promise<Object>} 上传成功返回的文件对象
 */
export const uploadFile = (formData, token) => {
  return requestOpenAi({
    method: 'post',
    path: '/v1/files',
    token,
    data: formData,
    contentType: null,
  })
}

/**
 * 检索单个文件的元数据信息
 * @param {string} fileId 文件 ID
 * @param {string} token API Key
 * @returns {Promise<Object>} 文件元信息
 */
export const retrieveFile = (fileId, token) => {
  return requestOpenAi({
    method: 'get',
    path: `/v1/files/${encodeURIComponent(fileId)}`,
    token,
  })
}

/**
 * 下载并读取指定云端文件的文本内容
 * @param {string} fileId 文件 ID
 * @param {string} token API Key
 * @returns {Promise<string>} 文件原始文本内容
 */
export const retrieveFileContent = (fileId, token) => {
  return requestOpenAi({
    method: 'get',
    path: `/v1/files/${encodeURIComponent(fileId)}/content`,
    token,
    responseType: 'text',
  })
}

/**
 * 生成文本向量嵌入（Embeddings）
 * @param {Object} params 嵌入参数
 * @param {string} token API Key
 * @returns {Promise<Object>} 向量结果
 */
export const createEmbeddings = (params, token) => {
  return requestOpenAi({
    method: 'post',
    path: '/v1/embeddings',
    token,
    data: params,
  })
}
