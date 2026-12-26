import Vue from 'vue'
import {
  Container,
  Header,
  Aside,
  Main,
  Row,
  Col,
  Card,
  Image,
  Tooltip,
  Switch,
  Slider,
  Select,
  Option,
  Message,
  MessageBox,
} from 'element-ui'
import CollapseTransition from 'element-ui/lib/transitions/collapse-transition'
import 'element-ui/lib/theme-chalk/base.css'

/**
 * 按需注册项目实际使用的 ElementUI 组件，减少最终构建包体积
 */
export function registerElementUI() {
  const components = [
    Container,
    Header,
    Aside,
    Main,
    Row,
    Col,
    Card,
    Image,
    Tooltip,
    Switch,
    Slider,
    Select,
    Option,
  ]

  components.forEach(component => {
    Vue.use(component)
  })

  // 注册折叠过渡动画组件
  Vue.component(CollapseTransition.name, CollapseTransition)

  // 挂载全局交互提示与确认弹窗方法
  Vue.prototype.$message = Message
  Vue.prototype.$confirm = MessageBox.confirm
}
