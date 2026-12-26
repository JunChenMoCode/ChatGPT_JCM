<template>
  <div class="chatHome">
    <!-- 左侧会话/模型/微调/文件导航栏 -->
    <LeftSidebar
      v-show="showPersonList"
      :fullWidth="isMobileFullSidebar"
      :cutSetting="cutSetting"
      :showCanceledFineTunes="cancelFineStatus"
      :personList="personList"
      :sessionList="sessionList"
      :fineTuningList="fineTuningList"
      :fileList="fileList"
      :pcCurrent="pcCurrent"
      :sessionCurrent="sessionCurrent"
      :ftCurrent="ftCurrent"
      :fiCurrent="fiCurrent"
      @select-tab="handleLeftTabChange"
      @select-person="clickPerson"
      @select-session="clickSession"
      @delete-session="deleteSession"
      @select-fine-tune="clickFineTuning"
      @select-file="clickFile"
    />

    <!-- 中间主对话区域 -->
    <div class="chatRight">
      <div class="top-left" @click="toggleLeft">
        <svg v-show="!showPersonList" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="30" height="30">
          <path d="M912.8 513.2C912.8 733.1 733.9 912 514 912S115.2 733.1 115.2 513.2 294.1 114.3 514 114.3s398.8 179 398.8 398.9z m-701.5 0c0 166.9 135.8 302.7 302.7 302.7s302.7-135.8 302.7-302.7S680.9 210.5 514 210.5 211.3 346.3 211.3 513.2z" fill="#BDD2EF"></path>
          <path d="M626.8 345.9c0 15-5.7 30.1-17.2 41.5L487.1 510l122.6 122.6c22.9 22.9 22.9 60.2 0 83.1-22.9 22.9-60.2 22.9-83.1 0L362.4 551.6c-22.9-22.9-22.9-60.2 0-83.1l164.1-164.1c22.9-22.9 60.2-22.9 83.1 0 11.5 11.5 17.2 26.5 17.2 41.5z" fill="#2867CE"></path>
        </svg>
        <svg v-show="showPersonList" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="30" height="30">
          <path d="M514 912c-219.9 0-398.8-178.9-398.8-398.9 0-219.9 178.9-398.8 398.8-398.8s398.8 178.9 398.8 398.8c0 220-178.9 398.9-398.8 398.9z m0-701.5c-166.9 0-302.7 135.8-302.7 302.7S347.1 815.9 514 815.9s302.7-135.8 302.7-302.7S680.9 210.5 514 210.5z" fill="#BDD2EF"></path>
          <path d="M402.5 677.3c0-15 5.7-30.1 17.2-41.5l122.6-122.6-122.6-122.6c-22.9-22.9-22.9-60.2 0-83.1 22.9-22.9 60.2-22.9 83.1 0l164.1 164.1c22.9 22.9 22.9 60.2 0 83.1L502.8 718.8c-22.9 22.9-60.2 22.9-83.1 0-11.5-11.4-17.2-26.5-17.2-41.5z" fill="#2867CE"></path>
        </svg>
      </div>

      <div class="top-right" @click="toggleRight">
        <svg v-show="!showSetupList" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="30" height="30">
          <path d="M514 912c-219.9 0-398.8-178.9-398.8-398.9 0-219.9 178.9-398.8 398.8-398.8s398.8 178.9 398.8 398.8c0 220-178.9 398.9-398.8 398.9z m0-701.5c-166.9 0-302.7 135.8-302.7 302.7S347.1 815.9 514 815.9s302.7-135.8 302.7-302.7S680.9 210.5 514 210.5z" fill="#BDD2EF"></path>
          <path d="M402.5 677.3c0-15 5.7-30.1 17.2-41.5l122.6-122.6-122.6-122.6c-22.9-22.9-22.9-60.2 0-83.1 22.9-22.9 60.2-22.9 83.1 0l164.1 164.1c22.9 22.9 22.9 60.2 0 83.1L502.8 718.8c-22.9 22.9-60.2 22.9-83.1 0-11.5-11.4-17.2-26.5-17.2-41.5z" fill="#2867CE"></path>
        </svg>
        <svg v-show="showSetupList" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="30" height="30">
          <path d="M912.8 513.2C912.8 733.1 733.9 912 514 912S115.2 733.1 115.2 513.2 294.1 114.3 514 114.3s398.8 179 398.8 398.9z m-701.5 0c0 166.9 135.8 302.7 302.7 302.7s302.7-135.8 302.7-302.7S680.9 210.5 514 210.5 211.3 346.3 211.3 513.2z" fill="#BDD2EF"></path>
          <path d="M626.8 345.9c0 15-5.7 30.1-17.2 41.5L487.1 510l122.6 122.6c22.9 22.9 22.9 60.2 0 83.1-22.9 22.9-60.2 22.9-83.1 0L362.4 551.6c-22.9-22.9-22.9-60.2 0-83.1l164.1-164.1c22.9-22.9 60.2-22.9 83.1 0 11.5 11.5 17.2 26.5 17.2 41.5z" fill="#2867CE"></path>
        </svg>
      </div>

      <div v-if="showChatWindow" v-show="showMainContent">
        <ChatWindow
          ref="chatWindow"
          :frinedInfo="chatWindowInfo"
          :settingInfo="SettingInfo"
          :storeStatu="storeStatus"
          @personCardSort="personCardSort"
          @fineTunesCardSort="fineTunesCardSort"
          @chatListChange="handleChatListChange"
        />
      </div>
    </div>

    <!-- 右侧参数设置与工具面板 -->
    <RightSettingsPanel
      v-show="showSetupList"
      :fullWidth="isMobileFullSidebar"
      :settingStatus.sync="SettingStatus"
      :settingInfo="SettingInfo"
      :apiBaseUrl="apiBaseUrl"
      :testingConnection="testingConnection"
      :showCanceledFineTunes="cancelFineStatus"
      :roleList="roleList"
      :prCurrent="prCurrent"
      @update:apiBaseUrl="handleApiBaseUrlChange"
      @clear-api-key="handleClearApiKey"
      @test-connection="testApiConnection"
      @retrieve-fine-tune="retrieveFine"
      @cancel-fine-tune="cancelFine"
      @toggle-canceled-fine-tunes="showOrHidenCancelFine"
      @delete-fine-tune="deleteFine"
      @create-fine-tune="createFine"
      @upload-file="onFileChange"
      @delete-file="deleteOnFile"
      @retrieve-file="retrieveOnFile"
      @retrieve-file-content="retrieveOnFileContent"
      @new-session="newSession"
      @export-all-sessions="exportObjArrAllToJson"
      @import-all-sessions="handleFileUploadAll"
      @clear-all-sessions="clearAllContext"
      @select-role="roleClick"
      @apply-role-system="applyRoleAsSystemPrompt"
      @change-language="changeLanguage"
    />
  </div>
</template>

<script>
import { saveAs } from 'file-saver'
import ChatWindow from './chatwindow.vue'
import LeftSidebar from './components/LeftSidebar.vue'
import RightSettingsPanel from './components/RightSettingsPanel.vue'
import { formatFileDetailMarkdown, formatFineTuneDetailMarkdown } from './fineTuneFormatter'
import { AI_HEAD_IMG_URL } from '@/store/mutation-types'
import { getApiBaseUrl, setApiBaseUrl, extractApiErrorMessage } from '@/api/index'
import {
  getModels,
  getFineTunesList,
  getFineTuneEventsList,
  getFilesList,
  uploadFile,
  createFineTune,
  cancelFineTune,
  deleteFineTuneModel,
  retrieveFineTune,
  deleteFile,
  retrieveFile,
  retrieveFileContent,
  getRoles,
} from '@/api/getData'
import {
  debounce,
  generateUUID,
  getNowTime,
  JCMFormatDate,
  isMobileDevice,
  isValidHttpUrl,
} from '@/util/util'
import { readStorage, writeStorage, STORAGE_KEYS } from '@/util/storage'

/** 窄屏自动折叠两侧栏的宽度阈值 */
const SIDEBAR_BREAKPOINT = 1150

/**
 * 创建默认用户设置对象，并与本地已保存配置安全合并
 * @returns {Object} 初始化后的完整 SettingInfo
 */
function createInitialSettingInfo() {
  const defaults = {
    cutSetting: 1,
    KeyMsg: process.env.VUE_APP_OPENAI_API_KEY || '',
    rememberApiKey: true,
    readefile: false,
    inputStatus: true,
    translateEnglish: false,
    openProductionPicture: false,
    openChangePicture: false,
    imageModel: 'dall-e-2',
    TemperatureAudio: 0,
    n: 1,
    size: '256x256',
    language: 'zh',
    chat: {
      systemPrompt: '',
      contextLimit: 16,
      suffix: '',
      MaxTokens: 1000,
      Temperature: 1,
      TopP: 1,
      n: 1,
      stream: true,
      echo: false,
      stop: '',
      FrequencyPenalty: 0,
      PresencePenalty: 0,
    },
    fineTunes: {
      training_file: '',
      validation_file: '',
      model: 'gpt-3.5-turbo',
      n_epochs: 4,
      batch_size: '',
      learning_rate_multiplier: '',
      suffix: '',
    },
  }

  const saved = readStorage(STORAGE_KEYS.SETTINGS, null)
  if (!saved || typeof saved !== 'object') {
    return defaults
  }

  const rememberApiKey = typeof saved.rememberApiKey === 'boolean' ? saved.rememberApiKey : true

  return {
    ...defaults,
    ...saved,
    rememberApiKey,
    KeyMsg: rememberApiKey ? (saved.KeyMsg || defaults.KeyMsg) : (defaults.KeyMsg || ''),
    n: Math.max(1, Number(saved.n) || defaults.n),
    chat: {
      ...defaults.chat,
      ...(saved.chat || {}),
    },
    fineTunes: {
      ...defaults.fineTunes,
      ...(saved.fineTunes || {}),
    },
  }
}

export default {
  name: 'ChatHomePage',
  components: {
    ChatWindow,
    LeftSidebar,
    RightSettingsPanel,
  },
  data() {
    return {
      cancelFineStatus: true,
      storeStatus: 0,
      testingConnection: false,
      // 0对话设置, 1图片, 2音频, 3微调, 4文件, 5会话, 6角色, 7界面设置
      SettingStatus: 0,
      // 0模型列表, 1会话列表, 2微调列表, 3文件列表
      cutSetting: 1,
      apiBaseUrl: getApiBaseUrl(),
      SettingInfo: createInitialSettingInfo(),
      // 当前选中项 ID 与对象
      fiCurrent: '',
      pcCurrent: '',
      prCurrent: '',
      sessionCurrent: '',
      ftCurrent: '',
      personInfo: null,
      fineTuningInfo: null,
      fileInfo: null,
      // 数据集合（历史会话从本地持久化恢复）
      fileList: [],
      fineTuningList: [],
      personList: [],
      sessionList: readStorage(STORAGE_KEYS.SESSIONS, []),
      roleList: [],
      // 布局显隐控制
      showChatWindow: true,
      chatWindowInfo: {},
      showPersonList: true,
      showSetupList: true,
      showMainContent: true,
      isMobileFullSidebar: false,
      lastWindowWidth: 0,
      // 防抖处理器引用
      debouncedResizeHandler: null,
      debouncedPersistSettings: null,
      debouncedFetchModels: null,
    }
  },
  created() {
    this.updateLayoutForViewport(true)
    this.debouncedResizeHandler = debounce(this.handleResize, 120)
    this.debouncedPersistSettings = debounce(this.persistSettings, 300)
    this.debouncedFetchModels = debounce(this.refreshModelsByKey, 600)
    window.addEventListener('resize', this.debouncedResizeHandler)
  },
  mounted() {
    this.chatWindowInfo = this.createDefaultModelInfo()
    if (this.SettingInfo.KeyMsg) {
      this.getModelList(this.SettingInfo.KeyMsg, { silent: true })
    }
    this.getRolesList()
  },
  destroyed() {
    if (this.debouncedResizeHandler) {
      window.removeEventListener('resize', this.debouncedResizeHandler)
    }
  },
  watch: {
    // 监听设置变更自动持久化到本地（受 rememberApiKey 开关控制是否落盘明文 Key）
    SettingInfo: {
      handler() {
        if (this.debouncedPersistSettings) {
          this.debouncedPersistSettings()
        }
      },
      deep: true,
    },
    // 仅当输入的 Key 形态较完整时才自动静默刷新模型，避免输入半截 Key 反复报错
    'SettingInfo.KeyMsg'(newKey, oldKey) {
      const trimmed = typeof newKey === 'string' ? newKey.trim() : ''
      if (trimmed.length >= 20 && trimmed !== oldKey && this.debouncedFetchModels) {
        this.debouncedFetchModels(trimmed)
      }
    },
    // 会话列表变化时自动同步持久化到 localStorage
    sessionList: {
      handler(newList) {
        writeStorage(STORAGE_KEYS.SESSIONS, newList)
      },
      deep: true,
    },
  },
  methods: {
    /**
     * 构造默认对话模型卡片信息
     * @returns {Object} 默认模型信息
     */
    createDefaultModelInfo() {
      return {
        img: '',
        name: 'ChatGPT',
        detail: this.$t('index.detail'),
        lastMsg: this.$t('index.lastMsg'),
        id: 'gpt-3.5-turbo',
        headImg: AI_HEAD_IMG_URL,
        showHeadImg: true,
      }
    },

    /**
     * 将用户设置持久化至 localStorage（若用户关闭“本地记住 Key”，则擦除存储中的 KeyMsg）
     */
    persistSettings() {
      const snapshot = {
        ...this.SettingInfo,
        KeyMsg: this.SettingInfo.rememberApiKey ? this.SettingInfo.KeyMsg : '',
      }
      writeStorage(STORAGE_KEYS.SETTINGS, snapshot)
    },

    /**
     * 清空内存及本地存储中的 API Key
     */
    handleClearApiKey() {
      this.SettingInfo.KeyMsg = ''
      this.persistSettings()
      this.$message.info(this.$t('message.key_cleared'))
    },

    /**
     * 校验并保存用户自定义的 API 根地址（自动兼容带或不带 /v1 的中转地址）
     * @param {string} nextUrl 用户输入的 API 地址
     */
    handleApiBaseUrlChange(nextUrl) {
      const trimmed = typeof nextUrl === 'string' ? nextUrl.trim() : ''
      if (trimmed && !isValidHttpUrl(trimmed)) {
        this.$message.warning(this.$t('message.invalid_api_url'))
        this.apiBaseUrl = getApiBaseUrl()
        return
      }
      this.apiBaseUrl = setApiBaseUrl(trimmed)
      const trimmedKey = (this.SettingInfo.KeyMsg || '').trim()
      if (trimmedKey && this.debouncedFetchModels) {
        this.debouncedFetchModels(trimmedKey)
      }
    },

    /**
     * 手动测试 API 连通性并刷新模型列表
     */
    async testApiConnection() {
      const apiKey = (this.SettingInfo.KeyMsg || '').trim()
      if (!apiKey) {
        this.$message.warning(this.$t('message.need_api_key'))
        return
      }
      this.testingConnection = true
      try {
        const models = await this.getModelList(apiKey, { silent: false, throwOnError: true })
        this.$message.success(`${this.$t('message.connection_succ')}${models.length}`)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.get_model_fail'))
      } finally {
        this.testingConnection = false
      }
    },

    /**
     * 防抖静默刷新模型列表
     * @param {string} apiKey API Key
     */
    refreshModelsByKey(apiKey) {
      this.getModelList(apiKey, { silent: true })
    },

    /**
     * 切换中英文界面语言并持久化
     */
    changeLanguage() {
      const lang = this.$i18n.locale === 'zh' ? 'en' : 'zh'
      window.localStorage.setItem(STORAGE_KEYS.LANG, lang)
      this.$i18n.locale = lang
    },

    /**
     * 切换显示或隐藏已取消/未成功的微调模型
     * @param {boolean} status 是否显示
     */
    showOrHidenCancelFine(status) {
      this.cancelFineStatus = status
    },

    /**
     * 左侧列表标签统一切换入口
     * @param {number} tabIndex 0模型 1会话 2微调 3文件
     */
    handleLeftTabChange(tabIndex) {
      if (tabIndex === 0) {
        this.modelClick()
      } else if (tabIndex === 1) {
        this.sessionClick()
      } else if (tabIndex === 2) {
        this.fineTuningClick()
      } else if (tabIndex === 3) {
        this.fileClick()
      }
    },

    /**
     * 根据当前窗口尺寸更新侧边栏默认展开态
     * @param {boolean} isInitial 是否为首次初始化
     */
    updateLayoutForViewport(isInitial) {
      this.lastWindowWidth = window.innerWidth
      if (window.innerWidth <= SIDEBAR_BREAKPOINT) {
        this.showPersonList = false
        this.showSetupList = false
        this.showMainContent = true
        this.isMobileFullSidebar = false
        if (isInitial) {
          this.chatWindowInfo = this.createDefaultModelInfo()
        }
      } else {
        this.showPersonList = true
        this.showSetupList = true
        this.showMainContent = true
        this.isMobileFullSidebar = false
      }
    },

    /**
     * 响应浏览器窗口大小变化
     */
    handleResize() {
      if (this.lastWindowWidth !== window.innerWidth) {
        this.updateLayoutForViewport(false)
      }
    },

    /**
     * 切换左侧面板显隐（移动端下自动全屏展开并互斥隐藏另一侧）
     */
    toggleLeft() {
      this.showPersonList = !this.showPersonList
      const mobile = isMobileDevice()
      if (mobile && this.showPersonList) {
        this.showSetupList = false
        this.showMainContent = false
        this.isMobileFullSidebar = true
      } else {
        this.showMainContent = true
        this.isMobileFullSidebar = false
      }
    },

    /**
     * 切换右侧设置面板显隐（移动端下自动全屏展开并互斥隐藏另一侧）
     */
    toggleRight() {
      this.showSetupList = !this.showSetupList
      const mobile = isMobileDevice()
      if (mobile && this.showSetupList) {
        this.showPersonList = false
        this.showMainContent = false
        this.isMobileFullSidebar = true
      } else {
        this.showMainContent = true
        this.isMobileFullSidebar = false
      }
    },

    /**
     * 获取基础模型列表，并过滤掉与微调列表重复的模型条目
     * @param {string} key API Key
     * @param {Object} [options] 静默/抛错控制选项
     * @returns {Promise<Array<Object>>}
     */
    async getModelList(key, { silent = false, throwOnError = false } = {}) {
      const apiKey = (key || '').trim()
      if (!apiKey) {
        return []
      }
      try {
        const modelsRes = await getModels(apiKey)
        let fineTuneIds = []
        try {
          const fineTunesRes = await getFineTunesList(apiKey)
          fineTuneIds = fineTunesRes.map(item => item.id)
        } catch (error) {
          fineTuneIds = []
        }
        const filtered = modelsRes.filter(item => !fineTuneIds.includes(item.id))
        this.personList = filtered
        return filtered
      } catch (error) {
        if (throwOnError) {
          throw error
        }
        if (!silent) {
          this.$message.error(extractApiErrorMessage(error) || this.$t('message.get_model_fail'))
        }
        return []
      }
    },

    /**
     * 获取微调任务列表
     * @param {string} key API Key
     */
    async getFineTunessList(key) {
      const apiKey = (key || '').trim()
      if (!apiKey) {
        return
      }
      try {
        this.fineTuningList = await getFineTunesList(apiKey)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.get_model_fail'))
      }
    },

    /**
     * 获取云端文件列表
     * @param {string} key API Key
     */
    async getFilessList(key) {
      const apiKey = (key || '').trim()
      if (!apiKey) {
        return
      }
      try {
        this.fileList = await getFilesList(apiKey)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.get_files_fail'))
      }
    },

    /**
     * 加载内置角色提示词列表
     */
    async getRolesList() {
      try {
        const res = await getRoles()
        this.roleList = Array.isArray(res.data) ? res.data : []
      } catch (error) {
        this.$message.error(this.$t('message.get_roles_fail'))
      }
    },

    /**
     * 清除左侧所有列表的当前选中高亮
     */
    clearCurrent() {
      this.ftCurrent = ''
      this.pcCurrent = ''
      this.sessionCurrent = ''
      this.fiCurrent = ''
    },

    /**
     * 切换到模型列表视图
     */
    modelClick() {
      this.clearCurrent()
      this.fineTuningInfo = null
      this.SettingStatus = 0
      this.cutSetting = 0
      this.SettingInfo.cutSetting = 0
      this.getModelList(this.SettingInfo.KeyMsg)
    },

    /**
     * 切换到会话列表视图
     */
    sessionClick() {
      this.clearCurrent()
      this.SettingStatus = 5
      this.cutSetting = 1
      this.SettingInfo.cutSetting = 1
      this.chatWindowInfo = this.createDefaultModelInfo()
    },

    /**
     * 切换到微调模型列表视图
     */
    fineTuningClick() {
      this.clearCurrent()
      this.SettingStatus = 3
      this.cutSetting = 2
      this.SettingInfo.cutSetting = 2
      this.getFineTunessList(this.SettingInfo.KeyMsg)
    },

    /**
     * 切换到云端文件列表视图
     */
    fileClick() {
      this.clearCurrent()
      this.fineTuningInfo = null
      this.SettingStatus = 4
      this.cutSetting = 3
      this.SettingInfo.cutSetting = 3
      this.getFilessList(this.SettingInfo.KeyMsg)
    },

    /**
     * 选中某个基础模型
     * @param {Object} info 模型对象
     */
    clickPerson(info) {
      this.storeStatus = 0
      this.chatWindowInfo = info
      this.personInfo = info
      this.pcCurrent = info.id
    },

    /**
     * 自动归档当前未绑定历史记录的非空对话，避免切换会话时丢失内容
     */
    archiveCurrentSessionIfNeeded() {
      if (!this.$refs.chatWindow || this.sessionCurrent) {
        return
      }
      const currentMsgs = this.$refs.chatWindow.getMesList()
      if (!Array.isArray(currentMsgs) || currentMsgs.length === 0) {
        return
      }
      const firstMsg = currentMsgs[0]
      const title = typeof firstMsg.msg === 'string' && firstMsg.msg.trim()
        ? firstMsg.msg.trim()
        : JCMFormatDate(getNowTime())
      this.sessionList.unshift({
        id: generateUUID(),
        title,
        dataList: [...currentMsgs],
      })
    },

    /**
     * 选中某条历史会话并恢复消息记录（切换前自动保存未归档对话）
     * @param {Object} info 会话对象
     */
    clickSession(info) {
      if (this.sessionCurrent === info.id) {
        return
      }
      this.archiveCurrentSessionIfNeeded()
      this.sessionCurrent = info.id
      if (this.$refs.chatWindow) {
        this.$refs.chatWindow.assignmentMesList(info.dataList || [])
      }
    },

    /**
     * 删除指定历史会话
     * @param {string|number} sessionId 目标会话 ID
     */
    deleteSession(sessionId) {
      this.sessionList = this.sessionList.filter(item => item.id !== sessionId)
      if (this.sessionCurrent === sessionId) {
        this.sessionCurrent = ''
        if (this.$refs.chatWindow) {
          this.$refs.chatWindow.clearMsgList()
        }
      }
      this.$message.success(this.$t('message.session_deleted'))
    },

    /**
     * 当聊天内容发生变化时，实时同步更新当前已选中的历史会话记录
     * @param {Array<Object>} updatedList 最新消息数组
     */
    handleChatListChange(updatedList) {
      if (!this.sessionCurrent) {
        return
      }
      const target = this.sessionList.find(item => item.id === this.sessionCurrent)
      if (target) {
        target.dataList = [...updatedList]
        if (updatedList.length > 0 && typeof updatedList[0].msg === 'string' && updatedList[0].msg.trim()) {
          target.title = updatedList[0].msg.trim()
        }
      }
    },

    /**
     * 归档当前对话并开启全新空白会话
     */
    newSession() {
      if (!this.$refs.chatWindow) {
        return
      }
      const msgList = this.$refs.chatWindow.getMesList()
      if (msgList.length > 0) {
        if (this.sessionCurrent) {
          this.handleChatListChange(msgList)
          this.sessionCurrent = ''
        } else {
          this.archiveCurrentSessionIfNeeded()
        }
      }
      this.sessionCurrent = ''
      this.$refs.chatWindow.clearMsgList()
    },

    /**
     * 导出全部历史会话为 JSON 文件
     */
    exportObjArrAllToJson() {
      const jsonString = JSON.stringify(this.sessionList, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' })
      saveAs(blob, `sessions-${Date.now()}.json`)
    },

    /**
     * 导入全部历史会话 JSON 文件并进行格式校验
     * @param {File} file 用户选中的 JSON 文件
     */
    handleFileUploadAll(file) {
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
          this.sessionList = parsed.map(item => ({
            id: (item && item.id) || generateUUID(),
            title: (item && item.title) || JCMFormatDate(getNowTime()),
            dataList: Array.isArray(item && item.dataList) ? item.dataList : [],
          }))
          this.$message.success(this.$t('message.import_succ'))
        } catch (error) {
          this.$message.error(this.$t('message.invalid_json_file'))
        }
      }
      reader.readAsText(file)
    },

    /**
     * 经二次确认后清空所有历史会话
     */
    clearAllContext() {
      if (this.sessionList.length === 0) {
        return
      }
      this.$confirm(this.$t('message.confirm_clear_all'), this.$t('message.confirm_title'), {
        confirmButtonText: this.$t('message.confirm_ok'),
        cancelButtonText: this.$t('message.confirm_cancel'),
        type: 'warning',
      })
        .then(() => {
          this.sessionList = []
          this.sessionCurrent = ''
        })
        .catch(() => {})
    },

    /**
     * 选中角色并将提示词填入聊天输入框
     * @param {Object} info 角色对象
     */
    roleClick(info) {
      this.prCurrent = info.act
      if (this.$refs.chatWindow) {
        this.$refs.chatWindow.inputMsg = info.prompt || ''
      }
    },

    /**
     * 一键将角色提示词设为当前对话的系统提示词（System Prompt）
     * @param {Object} info 角色对象
     */
    applyRoleAsSystemPrompt(info) {
      this.prCurrent = info.act
      this.SettingInfo.chat.systemPrompt = info.prompt || ''
      this.$message.success(this.$t('message.system_prompt_applied'))
    },

    /**
     * 选中微调模型（仅当微调已完成并产出模型名时更新对话窗口模型，避免把 ftjob-xxx 发往聊天接口）
     * @param {Object} info 微调对象
     */
    clickFineTuning(info) {
      this.storeStatus = 1
      this.fineTuningInfo = info
      this.ftCurrent = info.id
      if (info.name) {
        this.chatWindowInfo = info
      }
    },

    /**
     * 选中云端文件（仅记录当前操作的文件对象，不覆盖对话窗口的有效模型 ID）
     * @param {Object} info 文件对象
     */
    clickFile(info) {
      this.fiCurrent = info.fileId
      this.fileInfo = info
    },

    /**
     * 上传微调所需的 JSONL 文件
     * @param {File} file 本地 JSONL 文件
     */
    async onFileChange(file) {
      if (!file || !file.name.endsWith('.jsonl')) {
        this.$message.warning(this.$t('message.valid_json'))
        return
      }
      const formData = new FormData()
      formData.append('file', file)
      formData.append('purpose', 'fine-tune')
      try {
        const res = await uploadFile(formData, this.SettingInfo.KeyMsg.trim())
        this.$copy(res.id, `${this.$t('index.up_file_id')}${res.id}${this.$t('index.copy')}`)
        this.getFilessList(this.SettingInfo.KeyMsg)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error))
      }
    },

    /**
     * 删除当前选中的云端文件
     */
    async deleteOnFile() {
      if (!this.fileInfo || !this.fileInfo.fileId) {
        this.$message.error(this.$t('message.only_del_file'))
        return
      }
      try {
        await deleteFile(this.fileInfo.fileId, this.SettingInfo.KeyMsg.trim())
        this.$message.success(this.$t('message.del_file_succ'))
        this.fileInfo = null
        this.fiCurrent = ''
        this.getFilessList(this.SettingInfo.KeyMsg)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.del_fail'))
      }
    },

    /**
     * 检索当前选中的云端文件详情并输出至聊天窗口
     */
    async retrieveOnFile() {
      if (!this.fileInfo || !this.fileInfo.fileId) {
        this.$message.error(this.$t('message.only_file'))
        return
      }
      try {
        const res = await retrieveFile(this.fileInfo.fileId, this.SettingInfo.KeyMsg.trim())
        const markdown = formatFileDetailMarkdown(res, key => this.$t(key))
        this.$refs.chatWindow.sendMsg({
          headImg: AI_HEAD_IMG_URL,
          name: res.filename,
          time: JCMFormatDate(getNowTime()),
          msg: markdown,
          chatType: 0,
          uid: res.id,
        })
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.fail_file'))
      }
    },

    /**
     * 读取云端文件内容并展示
     */
    async retrieveOnFileContent() {
      if (!this.fileInfo || !this.fileInfo.fileId) {
        this.$message.error(this.$t('message.only_file'))
        return
      }
      try {
        const content = await retrieveFileContent(this.fileInfo.fileId, this.SettingInfo.KeyMsg.trim())
        const preview = typeof content === 'string' ? content : JSON.stringify(content, null, 2)
        this.$refs.chatWindow.sendMsg({
          headImg: AI_HEAD_IMG_URL,
          name: this.fileInfo.name,
          time: JCMFormatDate(getNowTime()),
          msg: `\`\`\`json\n${preview.slice(0, 8000)}\n\`\`\``,
          chatType: 0,
          uid: this.fileInfo.fileId,
        })
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.openai_free'))
      }
    },

    /**
     * 创建微调任务（前置校验必填 training_file）
     */
    async createFine() {
      const trainingFile = (this.SettingInfo.fineTunes.training_file || '').trim()
      if (!trainingFile) {
        this.$message.warning(this.$t('message.training_file_required'))
        return
      }
      try {
        await createFineTune(this.SettingInfo.fineTunes, this.SettingInfo.KeyMsg.trim())
        this.$message.success(this.$t('message.create_succ'))
        this.getFineTunessList(this.SettingInfo.KeyMsg)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.create_fail'))
      }
    },

    /**
     * 删除当前选中的微调模型
     */
    async deleteFine() {
      if (!this.fineTuningInfo || !this.fineTuningInfo.name) {
        this.$message.error(this.$t('message.only_del_model'))
        return
      }
      try {
        await deleteFineTuneModel(this.fineTuningInfo.name, this.SettingInfo.KeyMsg.trim())
        this.$message.success(this.$t('message.del_model_succ'))
        this.getFineTunessList(this.SettingInfo.KeyMsg)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.del_fail_ing'))
      }
    },

    /**
     * 取消正在训练的微调任务
     */
    async cancelFine() {
      if (!this.fineTuningInfo || !this.fineTuningInfo.fineTunesId || this.fineTuningInfo.fineTunesStatus === 'succeeded') {
        this.$message.error(this.$t('message.only_cancel'))
        return
      }
      try {
        await cancelFineTune(this.fineTuningInfo.fineTunesId, this.SettingInfo.KeyMsg.trim())
        this.$message.success(this.$t('message.cancel_succ'))
        this.getFineTunessList(this.SettingInfo.KeyMsg)
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.cancel_fail'))
      }
    },

    /**
     * 检索当前微调任务详情与事件列表并输出 Markdown 报告
     */
    async retrieveFine() {
      if (!this.fineTuningInfo || !this.fineTuningInfo.fineTunesId) {
        this.$message.error(this.$t('message.only_model'))
        return
      }
      const apiKey = this.SettingInfo.KeyMsg.trim()
      try {
        const job = await retrieveFineTune(this.fineTuningInfo.fineTunesId, apiKey)
        let events = []
        try {
          const eventsRes = await getFineTuneEventsList(this.fineTuningInfo.fineTunesId, apiKey)
          events = Array.isArray(eventsRes && eventsRes.data) ? eventsRes.data : []
        } catch (error) {
          events = []
        }
        const markdown = formatFineTuneDetailMarkdown(job, events, key => this.$t(key))
        this.$refs.chatWindow.sendMsg({
          headImg: AI_HEAD_IMG_URL,
          name: job.fine_tuned_model || job.id,
          time: JCMFormatDate(getNowTime()),
          msg: markdown,
          chatType: 0,
          uid: job.id,
        })
      } catch (error) {
        this.$message.error(extractApiErrorMessage(error) || this.$t('message.verify_model_fail'))
      }
    },

    /**
     * 将最近使用的模型卡片置顶
     * @param {string} id 模型 ID
     */
    personCardSort(id) {
      const idx = this.personList.findIndex(item => item.id === id)
      if (idx > 0) {
        const [target] = this.personList.splice(idx, 1)
        this.personList.unshift(target)
      }
    },

    /**
     * 将最近使用的微调模型卡片置顶
     * @param {string} id 微调模型 ID
     */
    fineTunesCardSort(id) {
      const idx = this.fineTuningList.findIndex(item => item.id === id)
      if (idx > 0) {
        const [target] = this.fineTuningList.splice(idx, 1)
        this.fineTuningList.unshift(target)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.top-left,
.top-right {
  position: absolute;
  top: 5px;
  cursor: pointer;
  z-index: 10;
}

.top-left {
  left: 5px;
}

.top-right {
  right: 5px;
}

.chatHome {
  display: flex;

  .chatRight {
    flex: 1;
    min-width: 0;
    padding-right: 0;
  }
}

@media only screen and (min-width: 768px) {
  .chatHome {
    .chatRight {
      padding-right: 30px;
    }
  }
}
</style>
