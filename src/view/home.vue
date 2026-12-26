<template>
  <div class="home" :class="{ 'is-pc': isDesktopApp }">
    <el-container height="100%">
      <el-aside width="100px" v-show="asideStatus">
        <Nav></Nav>
      </el-aside>
      <el-main>
        <router-view></router-view>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import Nav from '../components/Nav.vue'
import { isPc, debounce } from '@/util/util.js'

/** 窄屏自动折叠侧边导航栏的像素阈值 */
const ASIDE_BREAKPOINT = 1150

export default {
  name: 'HomeLayout',
  components: {
    Nav,
  },
  data() {
    return {
      asideStatus: true,
      lastWindowWidth: 0,
      debouncedResizeHandler: null,
    }
  },
  computed: {
    /**
     * 当前是否运行在 Electron 桌面客户端
     * @returns {boolean}
     */
    isDesktopApp() {
      return isPc()
    },
  },
  created() {
    this.updateAsideVisibility()
    this.debouncedResizeHandler = debounce(this.handleResize, 120)
    window.addEventListener('resize', this.debouncedResizeHandler)
  },
  destroyed() {
    // 正确卸载全局 resize 监听，避免组件销毁后内存泄漏
    if (this.debouncedResizeHandler) {
      window.removeEventListener('resize', this.debouncedResizeHandler)
    }
  },
  methods: {
    /**
     * 根据当前窗口宽度切换左侧导航栏显隐状态
     */
    updateAsideVisibility() {
      this.lastWindowWidth = window.innerWidth
      this.asideStatus = window.innerWidth > ASIDE_BREAKPOINT
    },

    /**
     * 响应窗口尺寸变化（仅宽度真正改变时更新布局）
     */
    handleResize() {
      if (this.lastWindowWidth !== window.innerWidth) {
        this.updateAsideVisibility()
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.home {
  width: 100vw;
  height: 100vh;
  background-color: rgb(39, 42, 55);
  border-radius: 15px;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.is-pc {
  width: 100vw;
  border-radius: unset;
}
</style>
