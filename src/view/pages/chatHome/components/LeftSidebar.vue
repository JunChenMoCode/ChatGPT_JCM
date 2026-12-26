<template>
  <div class="chatLeft" :class="{ 'is-full-width': fullWidth }">
    <div class="title">
      <img src="@/assets/logo.png" class="logo-img" alt="logo" />
      <h2>OpenAI Manager</h2>
    </div>

    <div class="online-person">
      <el-row :gutter="12">
        <el-col :span="6">
          <div class="tab-item">
            <span @click="$emit('select-tab', 1)" :class="{ whiteText: cutSetting === 1 }">
              {{ $t('session.title') }}
            </span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="tab-item">
            <span @click="$emit('select-tab', 0)" :class="{ whiteText: cutSetting === 0 }">
              {{ $t('model.title') }}
            </span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="tab-item">
            <span @click="$emit('select-tab', 2)" :class="{ whiteText: cutSetting === 2 }">
              {{ $t('slightly.title.whole') }}
            </span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="tab-item">
            <span @click="$emit('select-tab', 3)" :class="{ whiteText: cutSetting === 3 }">
              {{ $t('file.title') }}
            </span>
          </div>
        </el-col>
      </el-row>

      <!-- 模型列表 -->
      <div v-show="cutSetting === 0">
        <input
          class="search-input"
          v-model="modelSearch"
          :placeholder="$t('placeholder.model_name')"
        />
        <div class="s-wrapper">
          <div
            class="personList"
            v-for="personInfo in filteredModels"
            :key="personInfo.id"
            @click="$emit('select-person', personInfo)"
          >
            <PersonCard :personInfo="personInfo" :pcCurrent="pcCurrent"></PersonCard>
          </div>
        </div>
      </div>

      <!-- 会话列表 -->
      <div v-show="cutSetting === 1">
        <input
          class="search-input"
          v-model="sessionSearch"
          :placeholder="$t('placeholder.session_name')"
        />
        <div class="s-wrapper">
          <div
            v-for="sessionInfo in filteredSessions"
            :key="sessionInfo.id"
            @click="$emit('select-session', sessionInfo)"
          >
            <Session
              :sessionInfo="sessionInfo"
              :pcCurrent="sessionCurrent"
              @delete="$emit('delete-session', $event)"
            ></Session>
          </div>
        </div>
      </div>

      <!-- 微调模型列表 -->
      <div v-show="cutSetting === 2">
        <input
          class="search-input"
          v-model="fineTuningSearch"
          :placeholder="$t('placeholder.slightly_name')"
        />
        <div class="s-wrapper">
          <div
            class="personList"
            v-for="fineTuningInfo in filteredFineTunes"
            :key="fineTuningInfo.fineTunesId || fineTuningInfo.id"
            @click="$emit('select-fine-tune', fineTuningInfo)"
          >
            <PersonCard :personInfo="fineTuningInfo" :pcCurrent="ftCurrent"></PersonCard>
          </div>
        </div>
      </div>

      <!-- 云端文件列表 -->
      <div v-show="cutSetting === 3">
        <input
          class="search-input"
          v-model="fileSearch"
          :placeholder="$t('placeholder.file_name')"
        />
        <div class="s-wrapper">
          <div
            class="personList"
            v-for="fileInfo in filteredFiles"
            :key="fileInfo.fileId || fileInfo.id"
            @click="$emit('select-file', fileInfo)"
          >
            <File :fileInfo="fileInfo" :pcCurrent="fiCurrent"></File>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PersonCard from '@/components/PersonCard.vue'
import Session from '@/components/Session.vue'
import File from '@/components/File.vue'

export default {
  name: 'ChatLeftSidebar',
  components: {
    PersonCard,
    Session,
    File,
  },
  props: {
    fullWidth: {
      type: Boolean,
      default: false,
    },
    cutSetting: {
      type: Number,
      default: 1,
    },
    showCanceledFineTunes: {
      type: Boolean,
      default: true,
    },
    personList: {
      type: Array,
      default: () => [],
    },
    sessionList: {
      type: Array,
      default: () => [],
    },
    fineTuningList: {
      type: Array,
      default: () => [],
    },
    fileList: {
      type: Array,
      default: () => [],
    },
    pcCurrent: {
      type: [String, Number],
      default: '',
    },
    sessionCurrent: {
      type: [String, Number],
      default: '',
    },
    ftCurrent: {
      type: [String, Number],
      default: '',
    },
    fiCurrent: {
      type: [String, Number],
      default: '',
    },
  },
  data() {
    return {
      modelSearch: '',
      sessionSearch: '',
      fineTuningSearch: '',
      fileSearch: '',
    }
  },
  computed: {
    /**
     * 按关键词不区分大小写过滤模型列表
     * @returns {Array<Object>}
     */
    filteredModels() {
      const keyword = this.modelSearch.trim().toLowerCase()
      if (!keyword) {
        return this.personList
      }
      return this.personList.filter(item => String(item.id || '').toLowerCase().includes(keyword))
    },

    /**
     * 按标题关键词实时过滤历史会话列表（修复原版搜索无效问题）
     * @returns {Array<Object>}
     */
    filteredSessions() {
      const keyword = this.sessionSearch.trim().toLowerCase()
      if (!keyword) {
        return this.sessionList
      }
      return this.sessionList.filter(item => String(item.title || '').toLowerCase().includes(keyword))
    },

    /**
     * 按状态开关与关键词过滤微调模型列表
     * @returns {Array<Object>}
     */
    filteredFineTunes() {
      const keyword = this.fineTuningSearch.trim().toLowerCase()
      return this.fineTuningList.filter(item => {
        if (!this.showCanceledFineTunes && item.fineTunesStatus !== 'succeeded') {
          return false
        }
        if (!keyword) {
          return true
        }
        const matchTarget = `${item.id || ''} ${item.name || ''}`.toLowerCase()
        return matchTarget.includes(keyword)
      })
    },

    /**
     * 按文件名与文件 ID 关键词过滤云端文件列表
     * @returns {Array<Object>}
     */
    filteredFiles() {
      const keyword = this.fileSearch.trim().toLowerCase()
      if (!keyword) {
        return this.fileList
      }
      return this.fileList.filter(item => {
        const matchTarget = `${item.name || ''} ${item.fileId || ''}`.toLowerCase()
        return matchTarget.includes(keyword)
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.chatLeft {
  width: 20%;
  box-sizing: border-box;

  &.is-full-width {
    width: 100%;
  }

  .title {
    color: #fff;
    padding-left: 10px;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;

    .logo-img {
      width: 33px;
      height: 33px;
      margin-right: 6px;
    }
  }

  .online-person {
    margin-top: 16px;

    .tab-item {
      text-align: center;
      color: rgb(176, 178, 189);
      cursor: pointer;

      .whiteText {
        color: #fff;
        font-weight: 600;
      }
    }

    .search-input {
      margin-top: 12px;
      width: 90%;
      height: 44px;
      background-color: rgb(66, 70, 86);
      border-radius: 12px;
      border: 2px solid rgb(34, 135, 225);
      padding: 8px 12px;
      box-sizing: border-box;
      transition: 0.2s;
      font-size: 15px;
      color: #fff;
      margin-left: 12px;

      &:focus {
        outline: none;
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
}
</style>
