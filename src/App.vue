<template>
  <div id="app" @mousedown="handleMouseDown" @mouseup="handleMouseUp">
    <Home></Home>
  </div>
</template>

<script>
import Home from './view/home.vue'
import { isPc } from '@/util/util.js'

/** 禁止触发 Electron 窗口拖动的交互标签集合 */
const INTERACTIVE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A', 'SVG', 'PATH'])

export default {
  name: 'App',
  components: {
    Home,
  },
  data() {
    return {
      // 缓存 Electron ipcRenderer 实例，避免每次点击重复异步加载模块
      ipcRenderer: null,
      isDraggingWindow: false,
    }
  },
  created() {
    this.initElectronIpc()
  },
  methods: {
    /**
     * 在 Electron 环境下按需加载 ipcRenderer
     */
    initElectronIpc() {
      if (!isPc()) {
        return
      }
      import('electron')
        .then(electronModule => {
          this.ipcRenderer = electronModule.ipcRenderer || null
        })
        .catch(() => {
          this.ipcRenderer = null
        })
    },

    /**
     * 判断当前点击目标是否属于交互式控件（避免干扰输入和文本选择）
     * @param {MouseEvent} event 鼠标按下事件
     * @returns {boolean} 是否为交互控件
     */
    isInteractiveTarget(event) {
      if (!event || !event.target) {
        return false
      }
      const tagName = event.target.tagName ? event.target.tagName.toUpperCase() : ''
      if (INTERACTIVE_TAGS.has(tagName)) {
        return true
      }
      return Boolean(event.target.closest && event.target.closest('.chat-content, .el-slider, .el-select, .el-switch'))
    },

    /**
     * 处理窗口鼠标按下事件，在桌面端非交互区域启动无边框窗口拖动
     * @param {MouseEvent} event 鼠标事件
     */
    handleMouseDown(event) {
      if (!this.ipcRenderer || event.button !== 0 || this.isInteractiveTarget(event)) {
        return
      }
      this.isDraggingWindow = true
      this.ipcRenderer.send('window-move-open', true)
    },

    /**
     * 处理窗口鼠标抬起事件，结束桌面端窗口拖动
     */
    handleMouseUp() {
      if (!this.ipcRenderer || !this.isDraggingWindow) {
        return
      }
      this.isDraggingWindow = false
      this.ipcRenderer.send('window-move-open', false)
    },
  },
}
</script>

<style lang="scss">
@import url(./assets/font/iconfont.css);

.iconfont {
  font-family: "iconfont" !important;
  font-style: normal;
  font-size: 25px;
  vertical-align: middle;
  color: rgb(117, 120, 137);
  transition: 0.3s;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  padding: 0;
  margin: 0;
  /* 使用系统高清无衬线字体栈，彻底避免加载 5MB 额外字体的性能开销 */
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}

#app {
  width: 100vw;
  height: 100vh;
  background: url("@/assets/img/bj.png") no-repeat;
  background-size: cover;
  position: absolute;
}

::-webkit-scrollbar {
  display: none;
}
</style>
