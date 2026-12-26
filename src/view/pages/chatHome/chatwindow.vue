<template>
  <div class="chat-window">
    <div class="top">
      <el-row style="height: 70px;">
        <el-col :span="personInfoSpan[0]">
          <div class="head-pic">
            <HeadPortrait :imgUrl="frinedInfo.headImg"></HeadPortrait>
          </div>
        </el-col>

        <el-col :span="personInfoSpan[1]">
          <div class="info-detail">
            <div class="name">{{ frinedInfo.name }}</div>
            <div class="detail">{{ frinedInfo.detail }}</div>
          </div>
        </el-col>

        <el-col :span="personInfoSpan[2]">
          <div class="other-fun">
            <label @click="clearMsgList" :title="$t('session.clear')">
              <span class="iconfont icon-qingchu"></span>
            </label>
            <label @click="importFromJsonArr" :title="$t('session.import')">
              <span class="iconfont icon-daoru"></span>
            </label>
            <label @click="exportObjArrToJson" :title="$t('session.export')">
              <span class="iconfont icon-daochu"></span>
            </label>
            <label for="imgFile" :title="$t('image.title')">
              <span class="iconfont icon-tupian"></span>
            </label>
            <label for="docFile" :title="$t('file.title')">
              <span class="iconfont icon-wenben"></span>
            </label>
            <input type="file" id="imgFile" @change="sendImg" accept="image/png" />
            <input type="file" id="docFile" @change="sendFile" accept="application/*,text/*" />
            <input
              type="file"
              ref="onupdateJosnArr"
              accept=".json,application/json"
              @change="handleFileUpload"
              style="display: none;"
            />
          </div>
        </el-col>
      </el-row>
    </div>

    <div v-show="!acqStatus">
      <div class="line"></div>
    </div>

    <div class="botoom" style="background-color: rgb(50, 54, 68);">
      <div
        class="chat-content"
        :class="{ 'is-compact': isCompactMode }"
        id="chat-content"
        ref="chatContent"
        @scroll="onScroll"
      >
        <div class="chat-wrapper" v-for="item in chatList" :key="item.id">
          <div class="chat-friend" v-if="item.uid !== 'jcm'">
            <div class="chat-text" v-if="item.chatType === 0">
              <div class="msg-toolbar">
                <svg
                  @click="$copy(item.msg, $t('message.copy_succ'))"
                  class="icon copy-btn"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                >
                  <path
                    d="M661.333333 234.666667A64 64 0 0 1 725.333333 298.666667v597.333333a64 64 0 0 1-64 64h-469.333333A64 64 0 0 1 128 896V298.666667a64 64 0 0 1 64-64z m-21.333333 85.333333H213.333333v554.666667h426.666667v-554.666667z m191.829333-256a64 64 0 0 1 63.744 57.856l0.256 6.144v575.701333a42.666667 42.666667 0 0 1-85.034666 4.992l-0.298667-4.992V149.333333H384a42.666667 42.666667 0 0 1-42.368-37.674666L341.333333 106.666667a42.666667 42.666667 0 0 1 37.674667-42.368L384 64h447.829333z"
                    fill="#909399"
                  ></path>
                </svg>
              </div>
              <markdown-it-vue :content="(item.msg || '').trim()" />
            </div>

            <div class="chat-img" v-else-if="item.chatType === 1">
              <img
                v-if="item.extend && item.extend.imgType === 1"
                :src="item.msg"
                alt="表情"
                style="width: 100px; height: 100px;"
              />
              <el-image
                v-else
                style="border-radius: 10px;"
                :src="item.msg"
                :preview-src-list="srcImgList"
              ></el-image>
            </div>

            <div class="chat-img" v-else-if="item.chatType === 2">
              <div class="word-file">
                <FileCard :fileType="item.extend ? item.extend.fileType : 0" :file="item.msg"></FileCard>
              </div>
            </div>

            <div class="info-time">
              <img :src="item.headImg" alt="" />
              <span>{{ item.name }}</span>
              <span>{{ item.time }}</span>
            </div>
          </div>

          <div class="chat-me" v-else>
            <div class="chat-text" v-if="item.chatType === 0">
              <span class="user-text">{{ item.msg }}</span>
            </div>

            <div class="chat-img" v-else-if="item.chatType === 1">
              <img
                v-if="item.extend && item.extend.imgType === 1"
                :src="item.msg"
                alt="表情"
                style="width: 100px; height: 100px;"
              />
              <el-image
                v-else
                style="max-width: 300px; border-radius: 10px;"
                :src="item.msg"
                :preview-src-list="srcImgList"
              ></el-image>
            </div>

            <div class="chat-img" v-else-if="item.chatType === 2">
              <div class="word-file">
                <FileCard :fileType="item.extend ? item.extend.fileType : 0" :file="item.msg"></FileCard>
              </div>
            </div>

            <div class="info-time">
              <span>{{ item.name }}</span>
              <span>{{ item.time }}</span>
              <img :src="item.headImg" alt="" />
            </div>
          </div>
        </div>
      </div>

      <div class="chatInputs" :class="{ 'is-mobile-inputs': isCompactMode && isMobile }">
        <!-- 表情按钮 -->
        <div class="emoji boxinput" @click="clickEmoji" v-show="buttonStatus">
          <img src="@/assets/img/emoji/smiling-face.png" alt="emoji" />
        </div>

        <!-- 录音按钮 -->
        <div class="luyin boxinput" @click="stopRecording" v-if="recording" v-show="buttonStatus">
          <i class="el-icon-microphone recording-active"></i>
        </div>
        <div class="luyin boxinput" @click="startRecording" v-else v-show="buttonStatus">
          <i class="el-icon-turn-off-microphone"></i>
        </div>

        <!-- 表情选择面板 -->
        <div class="emoji-content" v-show="buttonStatus">
          <Emoji v-show="showEmoji" @sendEmoji="sendEmoji" @closeEmoji="clickEmoji"></Emoji>
        </div>

        <!-- 消息输入框 -->
        <textarea
          ref="textareaMsg"
          id="textareaMsg"
          :placeholder="$t('placeholder.question')"
          class="inputs"
          :class="{ 'is-compact-input': isCompactMode }"
          v-autoheight
          maxlength="8192"
          rows="1"
          autocorrect="off"
          aria-autocomplete="both"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          v-model="inputMsg"
          @keydown.enter="handleEnterKey"
        ></textarea>

        <!-- 发送 / 停止生成按钮 -->
        <div>
          <div
            v-if="!acqStatus && abortController"
            class="send stop-btn boxinput"
            @click="stopGeneration"
            :title="$t('message.stop_generate')"
          >
            <i class="el-icon-video-pause"></i>
          </div>
          <div v-else class="send boxinput" @click="sendText">
            <img src="@/assets/img/emoji/rocket.png" alt="send" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { saveAs } from 'file-saver'
import MarkdownItVue from 'markdown-it-vue'
import 'markdown-it-vue/dist/markdown-it-vue.css'
import {
  animation,
  debounce,
  throttle,
  generateUUID,
  getNowTime,
  JCMFormatDate,
  isMobileDevice,
} from '@/util/util'
import {
  createImage,
  createImageEdit,
  createImageVariations,
  createTranscription,
  createTranslation,
  isChatCompletionModel,
  isChatCapableModel,
  isImageGenerationModel,
} from '@/api/getData'
import { extractApiErrorMessage } from '@/api/index'
import { requestTextGeneration } from '@/api/chatStream'
import HeadPortrait from '@/components/HeadPortrait'
import Emoji from '@/components/Emoji'
import FileCard from '@/components/FileCard.vue'
import { AI_HEAD_IMG_URL, USER_HEAD_IMG_URL, USER_NAME } from '@/store/mutation-types'

/** 窄屏切换阈值（像素） */
const COMPACT_BREAKPOINT = 700
/** 滚动吸底判定容差（像素） */
const AUTO_SCROLL_TOLERANCE = 32
/** 单张上传图片体积上限（4MB） */
const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024

/** 默认兜底对话模型 */
const FALLBACK_CHAT_MODEL = 'gpt-3.5-turbo'
/** dall-e-3 支持的合法画幅列表 */
const DALLE3_VALID_SIZES = new Set(['1024x1024', '1792x1024', '1024x1792'])

/**
 * 根据浏览器 MediaRecorder 的真实 MIME 类型推导兼容 Whisper 接口的扩展名与类型
 * @param {string} rawMime 录音器上报的 MIME 类型
 * @returns {{ mime: string, ext: string }} 标准化音频格式信息
 */
function resolveAudioFormat(rawMime) {
  const lower = String(rawMime || '').toLowerCase()
  if (lower.includes('mp4') || lower.includes('m4a')) {
    return { mime: 'audio/mp4', ext: 'm4a' }
  }
  if (lower.includes('ogg')) {
    return { mime: 'audio/ogg', ext: 'ogg' }
  }
  if (lower.includes('wav')) {
    return { mime: 'audio/wav', ext: 'wav' }
  }
  return { mime: 'audio/webm', ext: 'webm' }
}

/**
 * 从 OpenAI 图像响应条目中提取可渲染的图片地址（同时兼容 url 与 b64_json）
 * @param {Object} imgInfo 单条图像返回数据
 * @returns {string} 图片 src 地址
 */
function resolveImageSource(imgInfo) {
  if (!imgInfo) {
    return ''
  }
  if (imgInfo.url) {
    return imgInfo.url
  }
  if (imgInfo.b64_json) {
    return `data:image/png;base64,${imgInfo.b64_json}`
  }
  return ''
}

/**
 * 构造符合不同图像模型约束的生图请求体（自动兼容 dall-e-2 / dall-e-3 / gpt-image-1）
 * @param {string} promptText 图像提示词
 * @param {Object} settingInfo 当前设置对象
 * @param {string} activeModelId 左侧当前选中模型 ID
 * @returns {Object} 生图接口参数
 */
function buildImageGenerationParams(promptText, settingInfo, activeModelId) {
  const model = isImageGenerationModel(activeModelId)
    ? activeModelId
    : (settingInfo.imageModel || 'dall-e-2')
  let count = Math.max(1, Number(settingInfo.n) || 1)
  let size = settingInfo.size || '1024x1024'

  if (model === 'dall-e-3') {
    count = 1
    if (!DALLE3_VALID_SIZES.has(size)) {
      size = '1024x1024'
    }
  } else if (model.startsWith('gpt-image')) {
    if (size === '256x256' || size === '512x512') {
      size = '1024x1024'
    }
  }

  return {
    model,
    prompt: promptText,
    n: count,
    size,
  }
}

/**
 * 创建基于 requestAnimationFrame 的流式增量合并器，避免高频 token 导致 Markdown 全量重解析卡顿
 * @param {Object} targetMsg 目标 AI 消息响应式对象
 * @param {Function} onFlushed 每帧写入后的回调（如触发滚底）
 * @returns {{ push: Function, flushNow: Function, cancel: Function }}
 */
function createFrameDeltaFlusher(targetMsg, onFlushed) {
  let pending = ''
  let rafId = null

  function flushNow() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
    if (!pending) {
      return
    }
    targetMsg.msg += pending
    pending = ''
    if (typeof onFlushed === 'function') {
      onFlushed()
    }
  }

  return {
    push(delta) {
      pending += delta
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null
          flushNow()
        })
      }
    },
    flushNow,
    cancel() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
      pending = ''
    },
  }
}

/**
 * 根据 MIME 类型映射文件图标类型编号
 * @param {string} mimeType 文件 MIME 类型
 * @returns {number} 文件类型编号
 */
function resolveFileTypeCode(mimeType) {
  switch (mimeType) {
    case 'application/msword':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return 1
    case 'application/vnd.ms-excel':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return 2
    case 'application/vnd.ms-powerpoint':
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return 3
    case 'application/pdf':
      return 4
    case 'application/zip':
    case 'application/x-zip-compressed':
      return 5
    case 'text/plain':
      return 6
    default:
      return 0
  }
}

/**
 * 自适应调整 textarea 元素高度
 * @param {HTMLTextAreaElement} el 目标输入框元素
 */
function adjustTextareaHeight(el) {
  if (!el) {
    return
  }
  if (!el.value) {
    el.style.height = '50px'
    return
  }
  el.style.height = 'auto'
  const nextHeight = Math.min(Math.max(el.scrollHeight, 50), 260)
  el.style.height = `${nextHeight}px`
}

export default {
  name: 'ChatWindow',
  directives: {
    autoheight: {
      inserted(el) {
        adjustTextareaHeight(el)
      },
      update(el) {
        adjustTextareaHeight(el)
      },
    },
  },
  components: {
    HeadPortrait,
    Emoji,
    FileCard,
    MarkdownItVue,
  },
  props: {
    storeStatu: {
      type: Number,
      default: 0,
    },
    settingInfo: {
      type: Object,
      default: () => ({}),
    },
    frinedInfo: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      isAutoScroll: true,
      isCompactMode: false,
      isMobile: isMobileDevice(),
      buttonStatus: true,
      // true 表示空闲可发送，false 表示正在请求或流式输出中
      acqStatus: true,
      chatList: [],
      inputMsg: '',
      showEmoji: false,
      srcImgList: [],
      recording: false,
      recorder: null,
      recorderMimeType: '',
      mediaStream: null,
      audioChunks: [],
      updateImage: null,
      abortController: null,
      activeDeltaFlusher: null,
      personInfoSpan: [1, 17, 6],
      debouncedResizeHandler: null,
      throttledScrollBottom: null,
    }
  },
  created() {
    this.handleResize()
    this.debouncedResizeHandler = debounce(this.handleResize, 120)
    this.throttledScrollBottom = throttle(this.executeScrollBottom, 80)
    window.addEventListener('resize', this.debouncedResizeHandler)
  },
  destroyed() {
    // 组件销毁时统一清理事件监听、活动请求及麦克风占用
    if (this.debouncedResizeHandler) {
      window.removeEventListener('resize', this.debouncedResizeHandler)
    }
    this.abortActiveRequest()
    this.releaseMediaStream()
  },
  methods: {
    /**
     * 构造带唯一 ID 的标准聊天消息对象
     * @param {Object} options 消息字段
     * @returns {Object} 标准消息对象
     */
    createMessageItem({ headImg, name, msg, chatType = 0, uid, extend }) {
      const item = {
        id: generateUUID(),
        headImg,
        name,
        time: JCMFormatDate(getNowTime()),
        msg,
        chatType,
        uid,
      }
      if (extend) {
        item.extend = extend
      }
      return item
    },

    /**
     * 确保消息数组中每条消息都具备唯一 id，并同步图片预览集合
     * @param {Array<Object>} rawList 原始消息列表
     * @returns {Array<Object>} 规范化后的消息列表
     */
    normalizeMessageList(rawList) {
      if (!Array.isArray(rawList)) {
        return []
      }
      return rawList.map(item => ({
        ...item,
        id: item && item.id ? item.id : generateUUID(),
      }))
    },

    /**
     * 根据当前消息列表重建图片预览数组
     */
    rebuildImagePreviewList() {
      this.srcImgList = this.chatList
        .filter(item => item.chatType === 1 && (!item.extend || item.extend.imgType !== 1) && item.msg)
        .map(item => item.msg)
    },

    /**
     * 通知父组件当前消息列表已变更（用于持久化同步）
     */
    notifyChatListChanged() {
      this.$emit('chatListChange', this.chatList)
    },

    /**
     * 处理输入框回车事件：Enter 发送，Shift+Enter 换行，避开中文输入法组合态
     * @param {KeyboardEvent} event 键盘事件
     */
    handleEnterKey(event) {
      if (event.shiftKey || event.isComposing || event.keyCode === 229) {
        return
      }
      event.preventDefault()
      this.sendText()
    },

    /**
     * 响应窗口尺寸变化，切换紧凑模式与栏宽比例
     */
    handleResize() {
      const compact = window.innerWidth <= COMPACT_BREAKPOINT
      this.isCompactMode = compact
      this.isMobile = isMobileDevice()
      this.buttonStatus = !compact
      this.personInfoSpan = compact ? [14, 0, 10] : [1, 17, 6]
    },

    /**
     * 触发导入单会话 JSON 的隐藏文件选择器
     */
    importFromJsonArr() {
      if (this.$refs.onupdateJosnArr) {
        this.$refs.onupdateJosnArr.click()
      }
    },

    /**
     * 读取并校验导入的 JSON 会话文件
     * @param {Event} event 文件选择变更事件
     */
    handleFileUpload(event) {
      const file = event.target.files && event.target.files[0]
      if (!file) {
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result)
          if (!Array.isArray(parsed)) {
            this.$message.error(this.$t('message.invalid_json_file'))
            return
          }
          const normalized = this.normalizeMessageList(parsed)
          this.chatList = this.chatList.concat(normalized)
          this.rebuildImagePreviewList()
          this.notifyChatListChanged()
          this.scrollBottom()
          this.$message.success(this.$t('message.import_succ'))
        } catch (error) {
          this.$message.error(this.$t('message.invalid_json_file'))
        }
      }
      reader.readAsText(file)
      event.target.value = ''
    },

    /**
     * 将当前对话记录导出为 JSON 文件
     */
    exportObjArrToJson() {
      const jsonString = JSON.stringify(this.chatList, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' })
      saveAs(blob, `chat-${Date.now()}.json`)
    },

    /**
     * 替换当前对话列表（供父组件切换历史会话调用）
     * @param {Array<Object>} msgList 目标会话的消息列表
     */
    assignmentMesList(msgList) {
      this.abortActiveRequest()
      this.chatList = this.normalizeMessageList(msgList)
      this.rebuildImagePreviewList()
      this.isAutoScroll = true
      this.scrollBottom()
    },

    /**
     * 获取当前对话列表（供父组件保存会话调用）
     * @returns {Array<Object>}
     */
    getMesList() {
      return this.chatList
    },

    /**
     * 清空当前对话记录
     */
    clearMsgList() {
      this.abortActiveRequest()
      this.chatList = []
      this.srcImgList = []
      this.notifyChatListChanged()
    },

    /**
     * 重置待编辑的图片缓存
     */
    resetUpdate() {
      this.updateImage = null
    },

    /**
     * 追加一条消息并自动滚动到底部
     * @param {Object} msgItem 消息对象
     */
    sendMsg(msgItem) {
      const safeItem = msgItem && msgItem.id ? msgItem : { ...msgItem, id: generateUUID() }
      this.chatList.push(safeItem)
      this.notifyChatListChanged()
      this.scrollBottom()
    },

    /**
     * 将当前文字对话记录组装为 OpenAI Chat Completions 所需的 messages 格式，
     * 并按用户配置的 contextLimit 滑窗裁剪历史条数以控制上下文长度与费用
     * @returns {Array<{ role: string, content: string }>}
     */
    buildChatMessagesContext() {
      const allMessages = this.chatList
        .filter(chat => chat.chatType === 0 && typeof chat.msg === 'string' && chat.msg.trim() !== '')
        .map(chat => ({
          role: chat.uid === 'jcm' ? 'user' : 'assistant',
          content: chat.msg,
        }))

      const chatConfig = this.settingInfo.chat || {}
      const limit = Number(chatConfig.contextLimit)
      if (Number.isFinite(limit) && limit > 0 && allMessages.length > limit) {
        return allMessages.slice(-limit)
      }
      return allMessages
    },

    /**
     * 校验是否已配置 API Key
     * @returns {boolean} 是否通过校验
     */
    ensureApiKeyConfigured() {
      const apiKey = this.settingInfo && typeof this.settingInfo.KeyMsg === 'string'
        ? this.settingInfo.KeyMsg.trim()
        : ''
      if (!apiKey) {
        this.$message.warning(this.$t('message.need_api_key'))
        return false
      }
      return true
    },

    /**
     * 中止当前正在进行的文本生成请求并冲刷残余帧缓冲
     */
    abortActiveRequest() {
      if (this.activeDeltaFlusher) {
        this.activeDeltaFlusher.flushNow()
        this.activeDeltaFlusher = null
      }
      if (this.abortController) {
        this.abortController.abort()
        this.abortController = null
      }
    },

    /**
     * 用户点击停止生成按钮的处理函数
     */
    stopGeneration() {
      this.abortActiveRequest()
      this.acqStatus = true
      this.$message.info(this.$t('message.stop_generate'))
    },

    /**
     * 释放浏览器麦克风采集流，熄灭录音状态指示灯
     */
    releaseMediaStream() {
      if (this.mediaStream) {
        this.mediaStream.getTracks().forEach(track => track.stop())
        this.mediaStream = null
      }
    },

    /**
     * 启动麦克风语音录制
     */
    startRecording() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        this.$message.error(this.$t('message.fail_audio'))
        return
      }
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then(stream => {
          this.mediaStream = stream
          this.audioChunks = []
          this.recorder = new MediaRecorder(stream)
          this.recorderMimeType = this.recorder.mimeType || ''
          this.recorder.ondataavailable = event => {
            if (event.data && event.data.size > 0) {
              this.audioChunks.push(event.data)
            }
          }
          this.recorder.onstop = () => {
            this.handleRecordedAudio()
            this.releaseMediaStream()
          }
          this.recording = true
          this.recorder.start()
          this.$message.success(this.$t('message.start_recording'))
        })
        .catch(() => {
          this.$message.error(this.$t('message.fail_audio'))
        })
    },

    /**
     * 停止录音并触发转写流程
     */
    stopRecording() {
      if (!this.recorder || this.recorder.state === 'inactive') {
        this.recording = false
        this.releaseMediaStream()
        return
      }
      this.recording = false
      this.recorder.stop()
      this.$message.success(this.$t('message.end_recording'))
    },

    /**
     * 将录制完成的音频片断提交至 OpenAI Whisper 接口转为文本
     */
    async handleRecordedAudio() {
      if (this.audioChunks.length === 0) {
        return
      }
      if (!this.ensureApiKeyConfigured()) {
        this.audioChunks = []
        return
      }
      const firstChunkType = this.audioChunks[0] && this.audioChunks[0].type
      const audioFormat = resolveAudioFormat(this.recorderMimeType || firstChunkType)
      const blob = new Blob(this.audioChunks, { type: audioFormat.mime })
      this.audioChunks = []
      const file = new File([blob], `recording.${audioFormat.ext}`, {
        type: audioFormat.mime,
        lastModified: Date.now(),
      })

      const formData = new FormData()
      formData.append('file', file)
      formData.append('model', 'whisper-1')
      formData.append('temperature', this.settingInfo.TemperatureAudio)
      formData.append('response_format', 'text')

      try {
        const apiKey = this.settingInfo.KeyMsg.trim()
        let textResult = ''
        if (this.settingInfo.translateEnglish) {
          textResult = await createTranslation(formData, apiKey)
        } else {
          formData.append('language', this.settingInfo.language)
          textResult = await createTranscription(formData, apiKey)
        }
        this.inputMsg = typeof textResult === 'string' ? textResult.trim() : (textResult.text || '')
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.audio_fail'))
      }
    },

    /**
     * 将 OpenAI 返回的图片结果列表统一追加到对话流（同时兼容 url 与 b64_json）
     * @param {Array<Object>} imageList 接口返回的图片对象数组
     */
    appendAiImageMessages(imageList) {
      if (!Array.isArray(imageList)) {
        return
      }
      imageList.forEach(imgInfo => {
        const imgSrc = resolveImageSource(imgInfo)
        if (!imgSrc) {
          return
        }
        const imgResMsg = this.createMessageItem({
          headImg: AI_HEAD_IMG_URL,
          name: this.frinedInfo.name,
          msg: imgSrc,
          chatType: 1,
          extend: { imgType: 2 },
          uid: this.frinedInfo.id,
        })
        this.sendMsg(imgResMsg)
        this.srcImgList.push(imgSrc)
      })
    },

    /**
     * 触发当前活跃模型/微调卡片置顶事件
     */
    emitActiveCardSort() {
      if (this.storeStatu === 0) {
        this.$emit('personCardSort', this.frinedInfo.id)
      } else if (this.storeStatu === 1) {
        this.$emit('fineTunesCardSort', this.frinedInfo.id)
      }
    },

    /**
     * 处理发送文本入口，按当前模式分派到改图、生图或文字对话子流程
     */
    sendText() {
      if (!this.acqStatus) {
        return
      }
      const promptText = (this.inputMsg || '').trim()
      if (!promptText) {
        this.$message.warning(this.$t('message.msg_empty'))
        return
      }
      if (!this.ensureApiKeyConfigured()) {
        return
      }

      if (this.settingInfo.openChangePicture) {
        this.handleImageEditRequest(promptText)
        return
      }
      if (this.settingInfo.openProductionPicture || isImageGenerationModel(this.frinedInfo.id)) {
        this.handleImageGenerationRequest(promptText)
        return
      }
      this.handleTextGenerationRequest(promptText)
    },

    /**
     * 执行改图模式请求
     * @param {string} promptText 改图提示词
     */
    async handleImageEditRequest(promptText) {
      if (!this.updateImage) {
        this.$message.warning(this.$t('message.edit_picture'))
        return
      }
      const formData = new FormData()
      formData.append('image', this.updateImage)
      formData.append('prompt', promptText)
      formData.append('n', Math.max(1, Number(this.settingInfo.n) || 1))
      formData.append('size', this.settingInfo.size)

      this.sendMsg(
        this.createMessageItem({
          headImg: USER_HEAD_IMG_URL,
          name: USER_NAME,
          msg: promptText,
          chatType: 0,
          uid: 'jcm',
        })
      )
      this.inputMsg = ''
      this.acqStatus = false

      try {
        const data = await createImageEdit(formData, this.settingInfo.KeyMsg.trim())
        this.appendAiImageMessages(data)
        this.updateImage = null
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.image_fail'))
      } finally {
        this.acqStatus = true
      }
    },

    /**
     * 执行文生图模式请求
     * @param {string} promptText 生图提示词
     */
    async handleImageGenerationRequest(promptText) {
      this.sendMsg(
        this.createMessageItem({
          headImg: USER_HEAD_IMG_URL,
          name: USER_NAME,
          msg: promptText,
          chatType: 0,
          uid: 'jcm',
        })
      )
      this.inputMsg = ''
      this.emitActiveCardSort()
      this.acqStatus = false

      try {
        const params = buildImageGenerationParams(promptText, this.settingInfo, this.frinedInfo.id)
        const data = await createImage(params, this.settingInfo.KeyMsg.trim())
        this.appendAiImageMessages(data)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.image_fail'))
      } finally {
        this.acqStatus = true
      }
    },

    /**
     * 解析当前有效的文字对话模型（防止误将 file-xxx / ftjob-xxx 等非对话 ID 发往聊天接口）
     * @returns {string} 可用于对话的模型 ID
     */
    resolveActiveChatModel() {
      const rawId = this.frinedInfo && this.frinedInfo.id
      if (isChatCapableModel(rawId)) {
        return rawId
      }
      this.$message.info(`${this.$t('message.non_chat_model_fallback')}${FALLBACK_CHAT_MODEL}`)
      return FALLBACK_CHAT_MODEL
    },

    /**
     * 执行文字对话或文本补全请求，自动适配主流对话模型、推理模型与旧版补全模型
     * @param {string} promptText 用户输入内容
     */
    async handleTextGenerationRequest(promptText) {
      const modelId = this.resolveActiveChatModel()
      const useChatEndpoint = isChatCompletionModel(modelId)

      this.sendMsg(
        this.createMessageItem({
          headImg: USER_HEAD_IMG_URL,
          name: USER_NAME,
          msg: promptText,
          chatType: 0,
          uid: 'jcm',
        })
      )
      this.inputMsg = ''
      this.emitActiveCardSort()

      // 先提取滑窗上下文，再插入 AI 空占位消息避免把空回复一并发送给服务端
      const messagesContext = useChatEndpoint ? this.buildChatMessagesContext() : []
      const aiPlaceholder = this.createMessageItem({
        headImg: AI_HEAD_IMG_URL,
        name: isChatCapableModel(this.frinedInfo.id) ? (this.frinedInfo.name || modelId) : modelId,
        msg: '',
        chatType: 0,
        uid: modelId,
      })
      this.sendMsg(aiPlaceholder)

      const chatConfig = this.settingInfo.chat || {}
      const params = {
        model: modelId,
        systemPrompt: chatConfig.systemPrompt,
        max_tokens: chatConfig.MaxTokens,
        temperature: chatConfig.Temperature,
        top_p: chatConfig.TopP,
        n: chatConfig.n,
        stream: chatConfig.stream,
        stop: chatConfig.stop,
        suffix: chatConfig.suffix,
        echo: chatConfig.echo,
        presence_penalty: chatConfig.PresencePenalty,
        frequency_penalty: chatConfig.FrequencyPenalty,
      }

      this.acqStatus = false
      this.isAutoScroll = true
      this.abortController = typeof AbortController !== 'undefined' ? new AbortController() : null
      const flusher = createFrameDeltaFlusher(aiPlaceholder, () => this.scrollBottom())
      this.activeDeltaFlusher = flusher

      try {
        await requestTextGeneration({
          mode: useChatEndpoint ? 'chat' : 'completion',
          params,
          messages: messagesContext,
          prompt: promptText,
          token: this.settingInfo.KeyMsg.trim(),
          signal: this.abortController ? this.abortController.signal : undefined,
          onText: deltaText => {
            flusher.push(deltaText)
          },
        })
        flusher.flushNow()
      } catch (error) {
        flusher.flushNow()
        if (error && error.name === 'AbortError') {
          return
        }
        if (error && error.status === 404) {
          this.$message.error(this.$t('message.model_del'))
        }
        const detail = error && error.message ? error.message : this.$t('message.request_fail')
        if (!aiPlaceholder.msg) {
          aiPlaceholder.msg = detail
        } else {
          this.$message.error(detail)
        }
      } finally {
        this.activeDeltaFlusher = null
        this.abortController = null
        this.acqStatus = true
        this.notifyChatListChanged()
      }
    },

    /**
     * 监听消息区域手动滚动，带像素容差判断是否位于底部
     */
    onScroll() {
      const scrollDom = this.$refs.chatContent
      if (!scrollDom) {
        return
      }
      const distanceToBottom = scrollDom.scrollHeight - (scrollDom.scrollTop + scrollDom.offsetHeight)
      this.isAutoScroll = distanceToBottom <= AUTO_SCROLL_TOLERANCE
    },

    /**
     * 执行实际的滚动到底部操作
     */
    executeScrollBottom() {
      this.$nextTick(() => {
        if (!this.isAutoScroll) {
          return
        }
        const scrollDom = this.$refs.chatContent
        if (!scrollDom) {
          return
        }
        animation(scrollDom, scrollDom.scrollHeight - scrollDom.offsetHeight)
      })
    },

    /**
     * 节流触发滚底，避免流式输出逐字到达时频繁重排
     */
    scrollBottom() {
      if (this.throttledScrollBottom) {
        this.throttledScrollBottom()
      } else {
        this.executeScrollBottom()
      }
    },

    /**
     * 切换表情弹窗显隐
     */
    clickEmoji() {
      this.showEmoji = !this.showEmoji
    },

    /**
     * 发送所选表情贴图消息
     * @param {string} emojiUrl 表情资源路径
     */
    sendEmoji(emojiUrl) {
      const chatMsg = this.createMessageItem({
        headImg: USER_HEAD_IMG_URL,
        name: USER_NAME,
        msg: emojiUrl,
        chatType: 1,
        extend: { imgType: 1 },
        uid: 'jcm',
      })
      this.sendMsg(chatMsg)
      this.clickEmoji()
    },

    /**
     * 上传本地 PNG 图片（用于改图模式缓存或直接调用变体生成）
     * @param {Event} event 文件选择事件
     */
    async sendImg(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (!file) {
        return
      }
      if (file.type !== 'image/png') {
        this.$message.warning(this.$t('message.valid_png'))
        return
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        this.$message.warning(this.$t('message.less_4M'))
        return
      }

      if (this.settingInfo.openChangePicture) {
        this.updateImage = file
        this.$message.info(this.$t('message.upload_complete'))
        return
      }

      if (!this.ensureApiKeyConfigured()) {
        return
      }

      const chatMsg = this.createMessageItem({
        headImg: USER_HEAD_IMG_URL,
        name: USER_NAME,
        msg: '',
        chatType: 1,
        extend: { imgType: 2 },
        uid: 'jcm',
      })

      if (window.FileReader) {
        const reader = new FileReader()
        reader.onloadend = () => {
          chatMsg.msg = reader.result
          this.srcImgList.push(chatMsg.msg)
          this.notifyChatListChanged()
        }
        reader.readAsDataURL(file)
      }
      this.sendMsg(chatMsg)

      const formData = new FormData()
      formData.append('image', file)
      formData.append('n', Math.max(1, Number(this.settingInfo.n) || 1))
      formData.append('size', this.settingInfo.size)

      this.acqStatus = false
      try {
        const data = await createImageVariations(formData, this.settingInfo.KeyMsg.trim())
        this.appendAiImageMessages(data)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.image_fail'))
      } finally {
        this.acqStatus = true
      }
    },

    /**
     * 在聊天窗口展示本地选中的文件卡片（存储可序列化元数据便于会话导出）
     * @param {Event} event 文件选择事件
     */
    sendFile(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (!file) {
        return
      }
      const chatMsg = this.createMessageItem({
        headImg: USER_HEAD_IMG_URL,
        name: USER_NAME,
        msg: {
          name: file.name,
          size: file.size,
          type: file.type,
        },
        chatType: 2,
        extend: {
          fileType: resolveFileTypeCode(file.type),
        },
        uid: 'jcm',
      })
      this.sendMsg(chatMsg)
    },
  },
}
</script>

<style lang="scss" scoped>
.iconfont:hover {
  color: rgb(29, 144, 245);
}

.msg-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}

.copy-btn {
  cursor: pointer;
  opacity: 0.75;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
  }
}

.user-text {
  font-size: 16px;
  white-space: pre-wrap;
}

.recording-active {
  color: #ff5b5b;
}

pre,
.hljs {
  background-color: #211f1f !important;
  border-radius: 14px !important;
  box-shadow: 0 0 9px 0 #000000 !important;
  color: #ffffff !important;
}

textarea::-webkit-scrollbar {
  width: 3px;
}

textarea::-webkit-scrollbar-thumb {
  background-color: rgb(66, 70, 86);
  border-radius: 50%;
}

.chat-window {
  width: 100%;
  height: 100%;
  margin-left: 0;
  position: relative;

  .top {
    &::after {
      content: "";
      display: block;
      clear: both;
    }

    .head-pic {
      float: left;
    }

    .info-detail {
      float: left;
      margin: 5px 20px 0;

      .name {
        font-size: 20px;
        font-weight: 600;
        color: #fff;
      }

      .detail {
        color: #9e9e9e;
        font-size: 12px;
        margin-top: 2px;
      }
    }

    .other-fun {
      float: right;
      margin-top: 20px;

      span {
        margin-left: 24px;
        cursor: pointer;
      }

      input {
        display: none;
      }
    }
  }

  .botoom {
    width: 100%;
    height: 85vh;
    background-size: 100% 100%;
    border-radius: 20px;
    padding: 0;
    box-sizing: border-box;
    position: relative;

    .chat-content {
      width: 100%;
      height: 88%;
      overflow-y: scroll;
      padding: 20px;
      box-sizing: border-box;

      &.is-compact {
        height: 92%;
      }

      &::-webkit-scrollbar {
        width: 3px;
      }

      &::-webkit-scrollbar-thumb {
        background-color: rgb(66, 70, 86);
        border-radius: 50%;
      }

      .chat-friend {
        width: 100%;
        float: left;
        margin-bottom: 20px;
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: flex-start;

        .chat-text {
          float: left;
          max-width: min(90%, 680px);
          padding: 14px 16px;
          border-radius: 20px 20px 20px 5px;
          background-color: #fff;
          overflow-x: auto;
        }

        .chat-img {
          img {
            max-width: 300px;
            max-height: 200px;
            border-radius: 10px;
          }
        }

        .info-time {
          margin: 10px 0;
          color: #fff;
          font-size: 14px;
          display: flex;
          justify-content: flex-start;

          img {
            width: 30px;
            height: 30px;
            border-radius: 50%;
            vertical-align: middle;
            margin-right: 10px;
          }

          span {
            line-height: 30px;
          }

          span:last-child {
            color: rgb(140, 145, 160);
            margin-left: 10px;
            vertical-align: middle;
          }
        }
      }

      .chat-me {
        width: 100%;
        float: right;
        margin-bottom: 20px;
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: flex-end;

        .chat-text {
          float: right;
          max-width: min(90%, 680px);
          padding: 14px 16px;
          border-radius: 20px 20px 5px 20px;
          background-color: #95ec69;
          color: #000;
          word-break: break-word;
        }

        .chat-img {
          img {
            max-width: 300px;
            max-height: 200px;
            border-radius: 10px;
          }
        }

        .info-time {
          margin: 10px 0;
          color: #fff;
          font-size: 14px;
          display: flex;
          justify-content: flex-end;

          img {
            width: 30px;
            height: 30px;
            border-radius: 50%;
            vertical-align: middle;
            margin-left: 10px;
          }

          span {
            line-height: 30px;
          }

          span:first-child {
            color: rgb(140, 145, 160);
            margin-right: 10px;
            vertical-align: middle;
          }
        }
      }
    }

    .chatInputs {
      width: 100%;
      position: absolute;
      bottom: 0;
      margin: 2% 3%;
      display: flex;
      align-items: flex-end;
      background-color: #323644;

      &.is-mobile-inputs {
        margin: 0;
        padding: 8px;
        box-sizing: border-box;
      }

      .boxinput {
        width: 50px;
        height: 50px;
        background-color: rgb(50, 54, 68);
        border-radius: 15px;
        border: 1px solid rgb(80, 85, 103);
        box-shadow: 0 0 5px 0 rgb(0, 136, 255);
        position: relative;
        cursor: pointer;
        flex-shrink: 0;

        img {
          width: 30px;
          height: 30px;
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
        }
      }

      .emoji {
        transition: 0.3s;
        width: 50px;
        min-width: 50px;
      }

      .luyin {
        color: #fff;
        margin-left: 12px;
        font-size: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: 0.3s;
        width: 50px;
        min-width: 50px;
      }

      .inputs {
        flex: 1;
        min-height: 50px;
        max-height: 260px;
        background-color: rgb(66, 70, 86);
        border-radius: 15px;
        border: 2px solid rgb(34, 135, 225);
        padding: 10px 14px;
        box-sizing: border-box;
        transition: 0.2s;
        font-size: 16px;
        line-height: 1.5;
        color: #fff;
        margin: 0 16px;
        resize: none;

        &.is-compact-input {
          margin-left: 0;
        }

        &:focus {
          outline: none;
        }
      }

      .send {
        background-color: rgb(29, 144, 245);
        border: 0;
        transition: 0.3s;
        box-shadow: 0 0 5px 0 rgba(0, 136, 255, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;

        &:hover {
          box-shadow: 0 0 10px 0 rgba(0, 136, 255, 1);
        }
      }

      .stop-btn {
        background-color: #f56c6c;
        box-shadow: 0 0 6px 0 rgba(245, 108, 108, 0.8);
        color: #fff;
        font-size: 26px;

        &:hover {
          box-shadow: 0 0 12px 0 rgba(245, 108, 108, 1);
        }
      }
    }
  }
}

.line {
  position: relative;
  width: 94%;
  margin-left: 2%;
  height: 2px;
  background: linear-gradient(to right, red, yellow, green);
  animation: shrink-and-expand 2s ease-in-out infinite;
}

.line::before,
.line::after {
  content: "";
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  background: inherit;
}

.line::before {
  border-top-left-radius: 2px;
  border-bottom-left-radius: 2px;
  left: 0;
  transform-origin: left;
  animation: shrink-left 2s ease-in-out infinite;
}

.line::after {
  border-top-left-radius: 2px;
  border-bottom-left-radius: 2px;
  right: 0;
  transform-origin: right;
  animation: shrink-right 2s ease-in-out infinite;
}

@keyframes shrink-and-expand {
  0%,
  100% {
    transform: scaleX(1);
  }
  50% {
    transform: scaleX(0);
  }
}

@keyframes shrink-left {
  0%,
  50% {
    transform: scaleX(1);
  }
  50.1%,
  100% {
    transform: scaleX(0);
  }
}

@keyframes shrink-right {
  0%,
  50% {
    transform: scaleX(1);
  }
  50.1%,
  100% {
    transform: scaleX(0);
  }
}

@media only screen and (min-width: 768px) {
  .chat-window {
    margin-left: 20px;

    .botoom {
      padding: 20px;

      .chatInputs {
        width: 90%;
      }
    }
  }
}
</style>
