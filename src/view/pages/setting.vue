<template>
  <div class="setting">
    <el-container>
      <el-header>
        <transition name="el-zoom-in-top">
          <div v-show="show" class="transition-box">
            <h3>JUN CHEN MO</h3>
          </div>
        </transition>
      </el-header>
      <el-main>
        <transition name="el-zoom-in-top">
          <div v-show="show" class="transition-box">
            <p class="intro-text">
              现已接入 OpenAI 的 Models API、Completions API、Chat API、Audio API、Images API、Files API、Fine-tuning API，支持自定义中转地址与本地会话持久化。
            </p>
            <div class="links">
              <a href="https://space.bilibili.com/326625155?spm_id_from=333.337.0.0" target="_blank" rel="noopener noreferrer">BiliBili</a>
              <span> --- </span>
              <a href="https://github.com/202252197/ChatGPT_JCM" target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>
            <div class="motto">
              <h3>愿半生编码，如一生老友</h3>
            </div>
          </div>
        </transition>
      </el-main>
    </el-container>
  </div>
</template>

<script>
export default {
  name: 'SettingAboutPage',
  data() {
    return {
      show: false,
    }
  },
  mounted() {
    this.show = true
  },
}
</script>

<style lang="scss" scoped>
.transition-box {
  text-align: center;
  margin-top: 5%;
  color: #f2f6fc;
  font-size: 24px;
}

.intro-text {
  max-width: 780px;
  margin: 0 auto 24px;
  line-height: 1.8;
  font-size: 18px;
}

.links {
  margin-bottom: 24px;
}

.motto {
  margin-top: 16px;
}

a {
  text-decoration: none;
  color: #67c23a;

  &:hover {
    text-decoration: underline;
  }
}
</style>
