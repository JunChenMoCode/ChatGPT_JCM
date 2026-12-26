const { app, BrowserWindow, globalShortcut, ipcMain, screen } = require('electron')
const path = require('path')

let mainWindow = null

/**
 * 绑定无边框窗口的拖拽移动事件，并在窗口关闭时彻底释放定时器与监听
 * @param {BrowserWindow} win 目标 Electron 窗口实例
 */
function bindWindowDrag(win) {
  let winStartPosition = { x: 0, y: 0 }
  let mouseStartPosition = { x: 0, y: 0 }
  let movingInterval = null

  /**
   * 停止当前拖动轮询定时器
   */
  function stopDragging() {
    if (movingInterval) {
      clearInterval(movingInterval)
      movingInterval = null
    }
  }

  /**
   * 响应渲染进程发送的窗口拖动开关信号
   */
  const handleWindowMove = (event, canMoving) => {
    if (!win || win.isDestroyed()) {
      stopDragging()
      return
    }
    if (canMoving) {
      const [winX, winY] = win.getPosition()
      winStartPosition = { x: winX, y: winY }
      mouseStartPosition = screen.getCursorScreenPoint()
      stopDragging()
      movingInterval = setInterval(() => {
        if (!win || win.isDestroyed()) {
          stopDragging()
          return
        }
        const cursor = screen.getCursorScreenPoint()
        const nextX = winStartPosition.x + cursor.x - mouseStartPosition.x
        const nextY = winStartPosition.y + cursor.y - mouseStartPosition.y
        win.setPosition(nextX, nextY, true)
      }, 16)
    } else {
      stopDragging()
    }
  }

  ipcMain.on('window-move-open', handleWindowMove)

  win.on('closed', () => {
    stopDragging()
    ipcMain.removeListener('window-move-open', handleWindowMove)
  })
}

/**
 * 注册桌面端调试快捷键（移除原版全局 Esc 直接退出应用的危险设定）
 */
function registerShortcuts() {
  globalShortcut.register('Ctrl+Shift+Alt+I', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.toggleDevTools()
    }
  })
}

/**
 * 创建主应用窗口并加载页面资源
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 820,
    frame: false,
    webPreferences: {
      nodeIntegration: true,
      enableRemoteModule: false,
      contextIsolation: false,
      webSecurity: true,
    },
  })

  mainWindow.setMenu(null)

  const devServerUrl = process.env.WEBPACK_DEV_SERVER_URL || 'http://localhost:8080'
  const entryUrl = !app.isPackaged
    ? devServerUrl
    : `file://${path.join(__dirname, 'index.html')}`

  mainWindow.loadURL(entryUrl)

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // 仅在开发调试阶段自动打开 DevTools
  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools()
  }

  registerShortcuts()
  bindWindowDrag(mainWindow)
}

app.on('ready', () => {
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})
