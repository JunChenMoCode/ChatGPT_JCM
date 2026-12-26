const path = require('path')
const minimist = require('minimist')
const { isPlugin, error } = require('@vue/cli-shared-utils')
const Service = require('@vue/cli-service/lib/Service')

/** 纯 Web 构建模式下需要排除的桌面端插件列表 */
const EXCLUDED_WEB_PLUGINS = new Set(['vue-cli-plugin-electron-builder'])

/**
 * 解析项目中的 Vue CLI 插件，排除仅用于 Electron 桌面端的构建插件
 * 这样在 --ignore-scripts 或 Docker 纯 Web 环境中无需下载 Electron 二进制即可正常构建
 * @param {string} context 项目根目录路径
 * @returns {Array<{ id: string, apply: Function }>} 过滤后的插件列表
 */
function loadWebPlugins(context) {
  const pkg = require(path.join(context, 'package.json'))
  const allDeps = [
    ...Object.keys(pkg.devDependencies || {}),
    ...Object.keys(pkg.dependencies || {}),
  ]
  return allDeps
    .filter(dep => isPlugin(dep) && !EXCLUDED_WEB_PLUGINS.has(dep))
    .map(id => ({
      id,
      apply: require(require.resolve(id, { paths: [context] })),
    }))
}

/**
 * 解析命令行参数并启动 Vue CLI Web 服务或生产构建
 */
function runWebCli() {
  const context = process.env.VUE_CLI_CONTEXT || process.cwd()
  const rawArgv = process.argv.slice(2)
  const args = minimist(rawArgv, {
    boolean: [
      'modern',
      'report',
      'report-json',
      'inline-vue',
      'watch',
      'open',
      'copy',
      'https',
      'verbose',
    ],
  })
  const command = args._[0]
  // build 命令使用自定义 mode（如 serve）时，Vue CLI 默认会回退为 development，
  // 此处确保生产构建启用 production 压缩与 CSS 抽离，同时保留 .env.serve 中的 VUE_APP_* 变量
  if (command === 'build' && !process.env.NODE_ENV) {
    process.env.NODE_ENV = 'production'
  }
  const webPlugins = loadWebPlugins(context)
  const service = new Service(context, {
    plugins: webPlugins,
    useBuiltIn: true,
  })

  service.run(command, args, rawArgv).catch(err => {
    error(err)
    process.exit(1)
  })
}

runWebCli()
