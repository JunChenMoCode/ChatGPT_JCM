<template>
  <div class="chatRightPanel" :class="{ 'is-full-width': fullWidth }">
    <!-- API Key 与连接控制区 -->
    <el-card shadow="hover" id="jianbian" class="key-card">
      <div class="key-input-wrap">
        <input
          class="panel-input"
          v-model="settingInfo.KeyMsg"
          :placeholder="$t('placeholder.openai_key')"
          type="password"
          auto-complete="new-password"
          autocomplete="new-password"
        />
        <span
          v-if="settingInfo.KeyMsg"
          class="clear-key-btn el-icon-close"
          :title="$t('setting.clear_key')"
          @click="$emit('clear-api-key')"
        ></span>
      </div>
      <div class="key-actions">
        <label class="remember-toggle">
          <input type="checkbox" v-model="settingInfo.rememberApiKey" />
          <span>{{ $t('setting.remember_key') }}</span>
        </label>
        <button
          type="button"
          class="test-conn-btn"
          :disabled="testingConnection"
          @click="$emit('test-connection')"
        >
          {{ testingConnection ? '...' : $t('setting.test_connection') }}
        </button>
      </div>
    </el-card>

    <div class="online-person">
      <el-row :gutter="12">
        <el-col :span="6" v-for="(tab, index) in settingTabs" :key="index">
          <span
            class="setting"
            @click="$emit('update:settingStatus', index)"
            :class="{ active: settingStatus === index }"
          >
            {{ tab.name }}
          </span>
        </el-col>
      </el-row>

      <div class="s-wrapper">
        <!-- 0: 对话设置 -->
        <el-collapse-transition>
          <div v-show="settingStatus === 0">
            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.system_prompt')" placement="top">
                <span class="demonstration">{{ $t('model.system_prompt_title') }}</span>
              </el-tooltip>
              <textarea
                class="weitiao system-textarea"
                rows="3"
                v-model="settingInfo.chat.systemPrompt"
                :placeholder="$t('placeholder.system_prompt')"
              ></textarea>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.context_limit')" placement="top">
                <span class="demonstration">
                  {{ $t('model.context_limit_title') }} ({{ settingInfo.chat.contextLimit === 0 ? '∞' : settingInfo.chat.contextLimit }})
                </span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.chat.contextLimit"
                :step="2"
                :min="0"
                :max="50"
              ></el-slider>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.suffix')" placement="top">
                <span class="demonstration">{{ $t('model.suffix_title') }}</span>
              </el-tooltip>
              <input
                class="weitiao"
                v-model="settingInfo.chat.suffix"
                :placeholder="$t('placeholder.suffix')"
              />
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.stop')" placement="top">
                <span class="demonstration">{{ $t('model.stop_title') }}</span>
              </el-tooltip>
              <input
                class="weitiao"
                v-model="settingInfo.chat.stop"
                :placeholder="$t('placeholder.stop')"
              />
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.frequency_penalty')" placement="top">
                <span class="demonstration">{{ $t('model.frequency_penalty_title') }}</span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.chat.FrequencyPenalty"
                :step="0.1"
                :min="-2"
                :max="2"
              ></el-slider>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.presence_penalty')" placement="top">
                <span class="demonstration">{{ $t('model.presence_penalty_title') }}</span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.chat.PresencePenalty"
                :step="0.1"
                :min="-2"
                :max="2"
              ></el-slider>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.max_tokens')" placement="top">
                <span class="demonstration">{{ $t('model.max_tokens_title') }}</span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.chat.MaxTokens"
                :step="1"
                :min="1"
                :max="4096"
              ></el-slider>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.temperature')" placement="top">
                <span class="demonstration">{{ $t('model.temperature_title') }}</span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.chat.Temperature"
                :step="0.1"
                :min="0"
                :max="2"
              ></el-slider>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('model.top_p')" placement="top">
                <span class="demonstration">{{ $t('model.top_p_title') }}</span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.chat.TopP"
                :step="0.1"
                :min="0"
                :max="1"
              ></el-slider>
            </div>

            <div class="block switch-row">
              <el-tooltip effect="dark" :content="$t('model.stream')" placement="top">
                <span class="demonstration">{{ $t('model.stream_title') }}</span>
              </el-tooltip>
              <el-switch v-model="settingInfo.chat.stream" :width="switchWidth"></el-switch>
            </div>

            <div class="block switch-row">
              <el-tooltip effect="dark" :content="$t('model.echo')" placement="top">
                <span class="demonstration">{{ $t('model.echo_title') }}</span>
              </el-tooltip>
              <el-switch v-model="settingInfo.chat.echo" :width="switchWidth"></el-switch>
            </div>
          </div>
        </el-collapse-transition>

        <!-- 1: 图片设置 -->
        <el-collapse-transition>
          <div v-show="settingStatus === 1">
            <div class="block switch-row">
              <el-tooltip effect="dark" :content="$t('image.production_title')" placement="top">
                <span class="demonstration">{{ $t('image.production') }}</span>
              </el-tooltip>
              <el-switch
                v-model="settingInfo.openProductionPicture"
                :width="switchWidth"
                @change="handleProductionPictureToggle"
              ></el-switch>
            </div>

            <div class="block switch-row">
              <el-tooltip effect="dark" :content="$t('image.change_title')" placement="top">
                <span class="demonstration">{{ $t('image.change') }}</span>
              </el-tooltip>
              <el-switch
                v-model="settingInfo.openChangePicture"
                :width="switchWidth"
                @change="handleChangePictureToggle"
              ></el-switch>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('image.model_title')" placement="top">
                <span class="demonstration">{{ $t('image.model') }}</span>
              </el-tooltip>
              <div style="margin-top: 10px;">
                <el-select v-model="settingInfo.imageModel" @change="handleImageModelChange">
                  <el-option v-for="item in imageModels" :key="item.value" :value="item.value"></el-option>
                </el-select>
              </div>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('image.size_title')" placement="top">
                <span class="demonstration">{{ $t('image.size') }}</span>
              </el-tooltip>
              <div style="margin-top: 10px;">
                <el-select v-model="settingInfo.size">
                  <el-option v-for="item in availableImageSizes" :key="item.value" :value="item.value"></el-option>
                </el-select>
              </div>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('image.count_title')" placement="top">
                <span class="demonstration">{{ $t('image.count') }}</span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.n"
                :step="1"
                :min="1"
                :max="settingInfo.imageModel === 'dall-e-3' ? 1 : 10"
              ></el-slider>
            </div>
          </div>
        </el-collapse-transition>

        <!-- 2: 音频设置 -->
        <el-collapse-transition>
          <div v-show="settingStatus === 2">
            <div class="block switch-row">
              <el-tooltip effect="dark" :content="$t('audio.to_text_title')" placement="top">
                <span class="demonstration">{{ $t('audio.to_text') }}</span>
              </el-tooltip>
              <el-switch v-model="settingInfo.translateEnglish" :width="switchWidth"></el-switch>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('audio.language_title')" placement="top">
                <span class="demonstration">{{ $t('audio.language') }}</span>
              </el-tooltip>
              <div style="margin-top: 10px;">
                <el-select v-model="settingInfo.language">
                  <el-option v-for="item in languages" :key="item.value" :value="item.value"></el-option>
                </el-select>
              </div>
            </div>

            <div class="block">
              <el-tooltip effect="dark" :content="$t('audio.temperature_title')" placement="top">
                <span class="demonstration">{{ $t('audio.temperature') }}</span>
              </el-tooltip>
              <el-slider
                class="astrict"
                v-model="settingInfo.TemperatureAudio"
                :step="0.1"
                :min="0"
                :max="1"
              ></el-slider>
            </div>
          </div>
        </el-collapse-transition>

        <!-- 3: 微调管理（已适配新版 /v1/fine_tuning/jobs 参数规范，移除废弃的 promptLossWeight） -->
        <el-collapse-transition>
          <div v-show="settingStatus === 3">
            <div class="action-btn boxinput" @click="$emit('retrieve-fine-tune')">
              {{ $t('slightly.retrieveFineTuning') }}
            </div>
            <div class="action-btn boxinput" @click="$emit('cancel-fine-tune')">
              {{ $t('slightly.cancelFineTuning') }}
            </div>
            <div
              class="action-btn boxinput"
              @click="$emit('toggle-canceled-fine-tunes', !showCanceledFineTunes)"
            >
              {{ showCanceledFineTunes ? $t('slightly.hideCanceledFineTuning') : $t('slightly.showCanceledFineTuning') }}
            </div>
            <div class="action-btn boxinput" @click="$emit('delete-fine-tune')">
              <span class="iconfont icon-shanchu btn-icon"></span>
              {{ $t('slightly.deleteFineTuningModel') }}
            </div>
            <div class="action-btn boxinput" @click="showFineSetting = !showFineSetting">
              {{ $t('slightly.createFineTuning') }}
            </div>

            <el-collapse-transition>
              <div v-show="showFineSetting">
                <div class="block">
                  <el-tooltip effect="dark" :content="$t('slightly.fileIDTrainingData')" placement="top">
                    <span class="demonstration">trainingFile<span style="color: #f56c6c;">*</span></span>
                  </el-tooltip>
                  <input
                    class="weitiao"
                    v-model="settingInfo.fineTunes.training_file"
                    :placeholder="$t('placeholder.trainingDataFileID')"
                  />
                </div>

                <div class="block">
                  <el-tooltip effect="dark" :content="$t('slightly.fileIDValidationData')" placement="top">
                    <span class="demonstration">validationFile</span>
                  </el-tooltip>
                  <input
                    class="weitiao"
                    v-model="settingInfo.fineTunes.validation_file"
                    :placeholder="$t('placeholder.validationDataFileID')"
                  />
                </div>

                <div class="block">
                  <el-tooltip effect="dark" :content="$t('slightly.modelOptions')" placement="top">
                    <span class="demonstration">model</span>
                  </el-tooltip>
                  <input
                    class="weitiao"
                    v-model="settingInfo.fineTunes.model"
                    :placeholder="$t('placeholder.modelName')"
                  />
                </div>

                <div class="block">
                  <el-tooltip effect="dark" :content="$t('slightly.epochs')" placement="top">
                    <span class="demonstration">nEpochs</span>
                  </el-tooltip>
                  <input
                    class="weitiao"
                    v-model.number="settingInfo.fineTunes.n_epochs"
                    type="number"
                    min="1"
                    :placeholder="$t('placeholder.trainingIterations')"
                  />
                </div>

                <div class="block">
                  <el-tooltip effect="dark" :content="$t('slightly.batchSize')" placement="top">
                    <span class="demonstration">batchSize</span>
                  </el-tooltip>
                  <input
                    class="weitiao"
                    v-model.number="settingInfo.fineTunes.batch_size"
                    type="number"
                    min="1"
                    :placeholder="$t('placeholder.batchSize')"
                  />
                </div>

                <div class="block">
                  <el-tooltip effect="dark" :content="$t('slightly.learningRate')" placement="top">
                    <span class="demonstration">learningRateMultiplier</span>
                  </el-tooltip>
                  <input
                    class="weitiao"
                    v-model.number="settingInfo.fineTunes.learning_rate_multiplier"
                    type="number"
                    step="0.01"
                    :placeholder="$t('placeholder.learningRate')"
                  />
                </div>

                <div class="block">
                  <el-tooltip effect="dark" :content="$t('slightly.fineTunedName')" placement="top">
                    <span class="demonstration">suffix</span>
                  </el-tooltip>
                  <input
                    class="weitiao"
                    v-model="settingInfo.fineTunes.suffix"
                    :placeholder="$t('placeholder.ftsuffix')"
                  />
                </div>

                <div class="action-btn primary-btn boxinput" @click="$emit('create-fine-tune')">
                  {{ $t('slightly.create') }}
                </div>
              </div>
            </el-collapse-transition>
          </div>
        </el-collapse-transition>

        <!-- 4: 云端文件操作 -->
        <el-collapse-transition>
          <div v-show="settingStatus === 4">
            <div class="action-btn boxinput" @click="triggerFileUpload">
              <input
                type="file"
                ref="fileInput"
                accept=".jsonl"
                style="display: none;"
                @change="handleFineTuneFileChange"
              />
              <svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                <path d="M567.466667 634.325333v234.666667a21.333333 21.333333 0 0 1-21.333334 21.333333h-42.666666a21.333333 21.333333 0 0 1-21.333334-21.333333v-234.666667H413.866667a8.533333 8.533333 0 0 1-6.826667-13.653333l110.933333-147.925333a8.533333 8.533333 0 0 1 13.653334 0l110.933333 147.925333a8.533333 8.533333 0 0 1-6.826667 13.653333h-68.266666z" fill="#ffffff"></path>
                <path d="M768 725.333333a128 128 0 0 0 38.613333-250.112l-39.850666-12.586666-14.506667-39.253334a256.128 256.128 0 0 0-480.554667 0l-14.464 39.253334-39.850666 12.586666A128.085333 128.085333 0 0 0 256 725.333333a42.666667 42.666667 0 0 1 0 85.333334 213.333333 213.333333 0 0 1-64.341333-416.810667 341.461333 341.461333 0 0 1 640.682666 0A213.418667 213.418667 0 0 1 768 810.666667a42.666667 42.666667 0 0 1 0-85.333334z" fill="#ffffff"></path>
              </svg>
              {{ $t('file.upload') }}
            </div>
            <div class="action-btn boxinput" @click="$emit('delete-file')">
              <span class="iconfont icon-shanchu btn-icon"></span>
              {{ $t('file.delete') }}
            </div>
            <div class="action-btn boxinput" @click="$emit('retrieve-file')">
              {{ $t('file.retrieve') }}
            </div>
            <div class="action-btn boxinput" @click="$emit('retrieve-file-content')">
              {{ $t('file.view') }}
            </div>
          </div>
        </el-collapse-transition>

        <!-- 5: 会话管理 -->
        <el-collapse-transition>
          <div v-show="settingStatus === 5">
            <div class="action-btn boxinput" @click="$emit('new-session')">
              <svg class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" width="22" height="22">
                <path d="M512.001024 0A512 512 0 0 0 0.001024 512a506.88 506.88 0 0 0 92.16 292.352V972.8a51.2 51.2 0 0 0 51.2 51.2H512.001024a512 512 0 0 0 0-1024z m0 921.6H194.561024v-134.144a51.2 51.2 0 0 0-10.24-30.72A406.016 406.016 0 0 1 102.401024 512a409.6 409.6 0 1 1 409.6 409.6z" fill="#ffffff"></path>
                <path d="M716.801024 486.4a51.2 51.2 0 0 0-51.2 51.2 153.6 153.6 0 0 1-307.2 0 51.2 51.2 0 0 0-102.4 0 256 256 0 0 0 512 0 51.2 51.2 0 0 0-51.2-51.2z" fill="#ffffff"></path>
              </svg>
              {{ $t('session.create') }}
            </div>
            <div class="action-btn boxinput" @click="$emit('export-all-sessions')">
              <span class="iconfont icon-daochu btn-icon"></span>
              {{ $t('session.export') }}
            </div>
            <div class="action-btn boxinput" @click="triggerSessionsImport">
              <span class="iconfont icon-daoru btn-icon"></span>
              {{ $t('session.import') }}
              <input
                type="file"
                ref="importAllInput"
                accept=".json,application/json"
                style="display: none;"
                @change="handleSessionsImportChange"
              />
            </div>
            <div class="action-btn boxinput" @click="$emit('clear-all-sessions')">
              <span class="iconfont icon-qingchu btn-icon"></span>
              {{ $t('session.clear') }}
            </div>
          </div>
        </el-collapse-transition>

        <!-- 6: 角色提示词库（支持填入输入框或一键设为 System Prompt） -->
        <el-collapse-transition>
          <div v-show="settingStatus === 6">
            <div class="block">
              <input
                class="weitiao"
                v-model="roleSearch"
                :placeholder="$t('placeholder.role_name')"
              />
            </div>
            <div
              class="role-item-wrap"
              v-for="roleInfo in filteredRoles"
              :key="roleInfo.act"
              @click="$emit('select-role', roleInfo)"
            >
              <RoleCard :roleInfo="roleInfo" :prCurrent="prCurrent"></RoleCard>
              <button
                type="button"
                class="role-system-btn"
                @click.stop="$emit('apply-role-system', roleInfo)"
              >
                {{ $t('role.set_system') }}
              </button>
            </div>
          </div>
        </el-collapse-transition>

        <!-- 7: 界面与接口设置 -->
        <el-collapse-transition>
          <div v-show="settingStatus === 7">
            <div class="block">
              <el-tooltip effect="dark" :content="$t('setting.api_url_tip')" placement="top">
                <span class="demonstration">{{ $t('setting.api_url_title') }}</span>
              </el-tooltip>
              <input
                class="weitiao"
                v-model="apiUrlDraft"
                @blur="commitApiUrl"
                @keyup.enter="commitApiUrl"
                :placeholder="$t('placeholder.openai_url')"
              />
            </div>

            <div class="action-btn boxinput" style="margin-top: 16px;" @click="$emit('test-connection')">
              {{ $t('setting.test_connection') }}
            </div>

            <div class="action-btn boxinput" style="margin-top: 12px;" @click="$emit('change-language')">
              <span class="iconfont icon-iconyuanbanben_fanyi btn-icon"></span>
              {{ $t('setting.Language') }}
            </div>
          </div>
        </el-collapse-transition>
      </div>
    </div>
  </div>
</template>

<script>
import RoleCard from '@/components/RoleCard.vue'

export default {
  name: 'ChatRightSettingsPanel',
  components: {
    RoleCard,
  },
  props: {
    fullWidth: {
      type: Boolean,
      default: false,
    },
    settingStatus: {
      type: Number,
      default: 0,
    },
    settingInfo: {
      type: Object,
      required: true,
    },
    apiBaseUrl: {
      type: String,
      default: '',
    },
    testingConnection: {
      type: Boolean,
      default: false,
    },
    showCanceledFineTunes: {
      type: Boolean,
      default: true,
    },
    roleList: {
      type: Array,
      default: () => [],
    },
    prCurrent: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      switchWidth: 64,
      showFineSetting: false,
      roleSearch: '',
      apiUrlDraft: this.apiBaseUrl,
      imageModels: [
        { value: 'dall-e-2' },
        { value: 'dall-e-3' },
        { value: 'gpt-image-1' },
      ],
      languages: [
        { value: 'zh' },
        { value: 'en' },
        { value: 'fr' },
        { value: 'de' },
        { value: 'ja' },
      ],
    }
  },
  watch: {
    apiBaseUrl(newVal) {
      this.apiUrlDraft = newVal
    },
  },
  computed: {
    /**
     * 动态计算多语言设置标签页列表
     * @returns {Array<{ name: string }>}
     */
    settingTabs() {
      return [
        { name: this.$t('model.talk') },
        { name: this.$t('image.title') },
        { name: this.$t('audio.title') },
        { name: this.$t('slightly.title.abbreviation') },
        { name: this.$t('file.title') },
        { name: this.$t('session.title') },
        { name: this.$t('role.title') },
        { name: this.$t('setting.title') },
      ]
    },

    /**
     * 根据当前选中的图像模型返回其合法画幅尺寸选项
     * @returns {Array<{ value: string }>}
     */
    availableImageSizes() {
      if (this.settingInfo.imageModel === 'dall-e-3') {
        return [
          { value: '1024x1024' },
          { value: '1792x1024' },
          { value: '1024x1792' },
        ]
      }
      if (this.settingInfo.imageModel === 'gpt-image-1') {
        return [
          { value: '1024x1024' },
          { value: '1536x1024' },
          { value: '1024x1536' },
        ]
      }
      return [
        { value: '256x256' },
        { value: '512x512' },
        { value: '1024x1024' },
      ]
    },

    /**
     * 按角色名称实时过滤提示词列表
     * @returns {Array<Object>}
     */
    filteredRoles() {
      const keyword = this.roleSearch.trim().toLowerCase()
      if (!keyword) {
        return this.roleList
      }
      return this.roleList.filter(item => String(item.act || '').toLowerCase().includes(keyword))
    },
  },
  methods: {
    /**
     * 失焦或回车时提交自定义 API 地址，避免输入半截地址时触发无效请求
     */
    commitApiUrl() {
      this.$emit('update:apiBaseUrl', this.apiUrlDraft)
    },

    /**
     * 切换图像模型时同步合法默认尺寸与生成数量
     * @param {string} model 目标图像模型
     */
    handleImageModelChange(model) {
      const validValues = this.availableImageSizes.map(item => item.value)
      if (!validValues.includes(this.settingInfo.size)) {
        this.settingInfo.size = '1024x1024'
      }
      if (model === 'dall-e-3') {
        this.settingInfo.n = 1
      }
    },

    /**
     * 切换产图模式时自动关闭改图模式，保证二者互斥
     * @param {boolean} enabled 是否开启产图模式
     */
    handleProductionPictureToggle(enabled) {
      if (enabled) {
        this.settingInfo.openChangePicture = false
      }
    },

    /**
     * 切换改图模式时自动关闭产图模式，保证二者互斥
     * @param {boolean} enabled 是否开启改图模式
     */
    handleChangePictureToggle(enabled) {
      if (enabled) {
        this.settingInfo.openProductionPicture = false
      }
    },

    /**
     * 触发 JSONL 文件选择框
     */
    triggerFileUpload() {
      if (this.$refs.fileInput) {
        this.$refs.fileInput.click()
      }
    },

    /**
     * 向上派发微调文件上传事件并重置 input 值
     * @param {Event} event 文件变更事件
     */
    handleFineTuneFileChange(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (file) {
        this.$emit('upload-file', file)
      }
    },

    /**
     * 触发全部会话 JSON 导入选择框
     */
    triggerSessionsImport() {
      if (this.$refs.importAllInput) {
        this.$refs.importAllInput.click()
      }
    },

    /**
     * 向上派发导入全部会话文件事件并重置 input 值
     * @param {Event} event 文件变更事件
     */
    handleSessionsImportChange(event) {
      const file = event.target.files && event.target.files[0]
      event.target.value = ''
      if (file) {
        this.$emit('import-all-sessions', file)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.chatRightPanel {
  width: 20%;
  box-sizing: border-box;

  &.is-full-width {
    width: 100%;
  }

  .key-card {
    line-height: 120%;
    text-align: center;
  }

  #jianbian {
    background-color: rgb(39, 42, 55);
    border-color: #409eff;
    color: #fff;
    border-width: 0;
  }

  .key-input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .panel-input {
    width: 100%;
    height: 42px;
    background-color: rgb(66, 70, 86);
    border-radius: 12px;
    border: 2px solid rgb(34, 135, 225);
    padding: 8px 30px 8px 12px;
    box-sizing: border-box;
    font-size: 14px;
    color: #fff;

    &:focus {
      outline: none;
    }
  }

  .clear-key-btn {
    position: absolute;
    right: 10px;
    color: #a8b2c4;
    cursor: pointer;
    font-size: 14px;

    &:hover {
      color: #fff;
    }
  }

  .key-actions {
    margin-top: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .remember-toggle {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #c8d0df;
    font-size: 12px;
    cursor: pointer;
    user-select: none;
  }

  .test-conn-btn {
    background-color: rgba(29, 144, 245, 0.22);
    color: #7cc0ff;
    border: 1px solid rgba(29, 144, 245, 0.55);
    border-radius: 8px;
    padding: 4px 10px;
    font-size: 12px;
    cursor: pointer;
    transition: background-color 0.2s, color 0.2s;

    &:hover:not(:disabled) {
      background-color: #1d90f5;
      color: #fff;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .online-person {
    .setting {
      display: inline-block;
      padding: 4px 6px;
      color: rgb(176, 178, 189);
      cursor: pointer;

      &.active {
        color: #fff;
        font-weight: 600;
      }
    }

    .s-wrapper {
      padding: 0 10px;
      height: 70vh;
      margin-top: 10px;
      overflow-y: auto;
      box-sizing: border-box;

      &::-webkit-scrollbar {
        width: 0;
        height: 0;
        display: none;
      }
    }
  }

  .block {
    margin-top: 14px;

    .demonstration {
      color: aliceblue;
      font-size: 14px;
    }
  }

  .switch-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-right: 12px;
  }

  .astrict {
    width: 92%;
  }

  .weitiao {
    margin-top: 8px;
    width: 100%;
    height: 44px;
    background-color: rgb(66, 70, 86);
    border-radius: 12px;
    border: 2px solid rgb(34, 135, 225);
    padding: 8px 12px;
    box-sizing: border-box;
    font-size: 14px;
    color: #fff;

    &:focus {
      outline: none;
    }
  }

  .system-textarea {
    height: auto;
    min-height: 76px;
    resize: vertical;
    line-height: 1.5;
  }

  .role-item-wrap {
    position: relative;
  }

  .role-system-btn {
    position: absolute;
    right: 10px;
    top: 8px;
    background-color: rgba(29, 144, 245, 0.85);
    color: #fff;
    border: 0;
    border-radius: 6px;
    padding: 2px 8px;
    font-size: 11px;
    cursor: pointer;
    z-index: 2;

    &:hover {
      background-color: #409eff;
    }
  }

  .boxinput {
    height: 48px;
    line-height: 48px;
    color: #fff;
    margin-top: 10px;
    width: 99%;
    text-align: center;
    background-color: rgb(66, 70, 86);
    border-radius: 14px;
    position: relative;
    cursor: pointer;
  }

  .action-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    border: 0;
    transition: 0.3s;
    box-shadow: 0 0 5px 0 rgb(84, 89, 110);

    &:hover {
      box-shadow: 0 0 10px 0 rgb(29, 144, 245);
    }
  }

  .primary-btn {
    background-color: #409eff;
  }

  .btn-icon,
  .icon {
    color: #fff;
    margin-right: 8px;
    vertical-align: middle;
  }

  ::v-deep .el-input__inner {
    background-color: transparent;
    color: #409eff;
  }
}
</style>
