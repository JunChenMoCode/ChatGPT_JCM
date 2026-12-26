import Vue from 'vue'
import VueRouter from 'vue-router'
import App from './App.vue'
import router from './router/index'
import i18n from '@/config/i18n'
import { registerElementUI } from '@/plugins/element'
import { copyToClipboard } from '@/util/util'

Vue.use(VueRouter)
Vue.config.productionTip = false

// 按需注册 ElementUI 组件
registerElementUI()

/**
 * 全局剪贴板复制方法（异步兼容现代 Clipboard API 与降级方案）
 * @param {string} value 待复制文本
 * @param {string} [successMessage] 复制成功时的提示文案
 */
Vue.prototype.$copy = async function (value, successMessage) {
  const copied = await copyToClipboard(value)
  if (copied) {
    this.$message.success(successMessage || this.$t('message.copy_succ'))
  } else {
    this.$message.error(this.$t('message.copy_fail'))
  }
}

new Vue({
  i18n,
  router,
  render: h => h(App),
}).$mount('#app')
