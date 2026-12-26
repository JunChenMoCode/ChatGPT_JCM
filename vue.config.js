const { defineConfig } = require('@vue/cli-service')
const NodePolyfillPlugin = require('node-polyfill-webpack-plugin')

module.exports = defineConfig({
  // 生产构建关闭 SourceMap，加快打包并减小产物体积
  productionSourceMap: false,
  // 第三方依赖均已预编译，关闭全量转译以避免重复编译超大库（如 markdown-it-vue）
  transpileDependencies: false,
  publicPath: './',
  configureWebpack: config => {
    config.plugins = [
      ...config.plugins,
      new NodePolyfillPlugin(),
    ]
    config.experiments = {
      syncWebAssembly: true,
    }
    // 非 Electron 浏览器环境下排除 electron 模块，避免打包报错
    if (!process.env.IS_ELECTRON) {
      config.externals = {
        electron: 'commonjs2 electron',
      }
    }
  },
  devServer: {
    hot: true,
  },
  pluginOptions: {
    electronBuilder: {
      nodeIntegration: true,
      customFileProtocol: './',
      mainProcessFile: 'src/background.js',
      builderOptions: {
        appId: 'com.jcm.openai.manager',
        productName: 'ChatGPT_JCM',
        win: {
          // 修正为 public 目录下真实存在的图标文件路径
          icon: './public/favicon.ico',
        },
        mac: {
          icon: './public/favicon.icns',
        },
      },
    },
  },
})
