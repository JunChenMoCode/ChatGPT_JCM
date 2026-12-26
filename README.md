<div align="center">
  <img src="./src/assets/logo.png" width="48px" height="48px" alt="OpenAI Manager Logo" />
  <h1>OpenAI Manager</h1>
  <h4>基于 Vue 2 + ElementUI + Electron 构建的 OpenAI API 管理与对话客户端</h4>
  <p>
    <a href="https://github.com/JunChenMoCode/ChatGPT_JCM">
      <img src="https://img.shields.io/badge/OpenAI%20Manager-1.1.0-brightgreen.svg" alt="version" />
    </a>
    <a href="https://github.com/JunChenMoCode/ChatGPT_JCM/blob/master/LICENSE">
      <img src="https://img.shields.io/badge/license-BSD_3Clause-brightgreen.svg" alt="license" />
    </a>
  </p>
</div>

> 声明：免费且作为开源学习使用。项目基于 Vue 2 开发，提供直观易用的 OpenAI Web / 桌面端管理界面，支持官方 API 及兼容 OpenAI 协议的各类中转与模型服务。

- GitHub：<https://github.com/JunChenMoCode/ChatGPT_JCM>
- GitCode：<https://gitcode.com/2022521971/ChatGPT_JCM>

---

## 核心特性

- **多模型对话与流式输出**：支持 `gpt-4o` / `gpt-4o-mini` / `gpt-3.5-turbo` 等对话模型、旧版补全模型，以及自动适配 `o1` / `o3` / `o4` / `gpt-5` 等推理模型（自动切换 `max_completion_tokens`）；支持按帧合并的 UTF-8 安全 SSE 流式渲染与随时**停止生成**。
- **自定义接口与安全管理**：支持在界面动态配置 OpenAI 官方或兼容中转 API 地址（自动兼容末尾带或不带 `/v1`），内置地址合法性校验、一键**测试连接 / 刷新模型**、**本地记住 Key** 开关与一键清空。
- **System Prompt 与上下文裁剪**：支持自定义系统提示词（可从内置角色库一键设为系统提示词）以及单次请求携带的历史消息条数限制，降低长对话超限与 Token 消耗。
- **多会话本地持久化**：历史会话与用户参数自动持久化到浏览器 `localStorage`，支持搜索、单条删除、新建归档、切换前自动保存未归档对话，以及单会话 / 全部会话的 JSON 导入与导出。
- **多模态与全接口覆盖**：
  - 图像生成（支持 `dall-e-2` / `dall-e-3` / `gpt-image-1`，兼容 `url` 与 `b64_json` 返回）、图像编辑与变体；
  - 语音录制转写与翻译为英文（跨浏览器自适应音频格式）；
  - 云端文件上传（JSONL）、检索元数据、查看内容与删除；
  - 微调任务创建（适配新版 `/v1/fine_tuning/jobs` 与 `hyperparameters` 规范）、列表筛选、详情/事件检索、取消任务与删除微调模型。
- **中英文双语与响应式布局**：支持中英文即时切换，适配桌面宽屏与移动端窄屏折叠面板。

---

## 技术栈

| 名称 | 版本 / 说明 |
| ---- | ---- |
| Vue | `2.6.14` |
| Vue Router | `3.6.5` |
| Vue I18n | `8.28.2` |
| ElementUI | `2.15.13`（已启用 `babel-plugin-component` 按需加载） |
| Axios / Fetch | REST API 与原生 SSE 流式请求 |
| Electron | `11.5.0`（可选桌面端封装） |
| Node.js | 推荐 `18+` / `20+` / `22+` |

---

## 快速开始

### 1. Web 本地开发与构建（推荐，无需下载 Electron 二进制）

```sh
# 安装依赖（跳过 Electron 桌面端二进制下载脚本，速度更快）
npm install --ignore-scripts

# 启动本地开发服务（默认 http://localhost:8080）
npm run serve

# 生产模式打包构建（输出至 dist/）
npm run build
```

### 2. Electron 桌面端开发与打包

如需运行或打包 Electron 桌面端，请完整执行安装脚本以拉取 Electron 二进制：

```sh
npm install
npm run electron:serve
npm run electron:build
```

### 3. Docker 部署

```sh
# 可选通过构建参数传入自定义 API 地址（切勿将个人 API Key 写入镜像）
docker build --build-arg OPENAI_API_URL="https://api.openai.com" -t openai-manager .
docker run -d -p 8090:80 --name chatgpt openai-manager
```

或直接使用 `docker-compose.yml`：

```sh
docker compose up -d --build
```

---

## 配置说明

1. **API Key 与自定义地址**：
   - 在右侧顶部输入框填写 OpenAI API Key，可选择开启或关闭“本地记住 Key”；
   - 在右侧“设置”页填写自定义 API 地址（例如 `https://api.openai.com` 或 `https://your-proxy.com/v1`），点击**测试连接 / 刷新模型**即可验证连通性。
2. **默认环境变量**（可选，见 [.env.serve](./.env.serve)）：
   - `VUE_APP_OPENAI_API_URL`：默认 API 根地址；
   - `VUE_APP_OPENAI_API_KEY`：本地开发用默认 Key（请勿提交真实 Key 到代码仓库）。
3. **头像与昵称自定义**：
   - 可在 [src/store/mutation-types.js](./src/store/mutation-types.js) 中修改 `AI_HEAD_IMG_URL`、`USER_HEAD_IMG_URL` 与 `USER_NAME`。

---

## OpenAI 接口支持矩阵

| 模块 | 接口 | 说明 |
| ---- | ---- | ---- |
| Models | `GET /v1/models` | 获取可用模型列表并置顶常用对话模型 |
| Chat | `POST /v1/chat/completions` | 支持流式/非流式、System Prompt、上下文滑窗、推理模型适配与停止生成 |
| Completions | `POST /v1/completions` | 兼容传统文本补全模型（`instruct` / `davinci` 等） |
| Images | `POST /v1/images/generations` | 文生图（支持 `dall-e-2` / `dall-e-3` / `gpt-image-1`） |
| Images | `POST /v1/images/edits` | 基于 PNG 原图与提示词进行图像编辑 |
| Images | `POST /v1/images/variations` | 基于 PNG 原图生成图像变体 |
| Audio | `POST /v1/audio/transcriptions` | Whisper 语音转文字（支持源语言选择） |
| Audio | `POST /v1/audio/translations` | Whisper 语音直接翻译为英文 |
| Files | `GET / POST / DELETE /v1/files` | 上传 JSONL、列表展示、检索详情、查看内容、删除文件 |
| Fine-tuning | `GET / POST /v1/fine_tuning/jobs` | 创建微调任务、列表、检索详情与事件日志、取消任务 |
| Fine-tuning | `DELETE /v1/models/{model}` | 删除已生成的微调模型 |
| Embeddings | `POST /v1/embeddings` | 文本向量接口封装 |

---

## 参考视频

- [使用 API 调用 StableDiffusion 生成图片简单案例](https://www.bilibili.com/video/BV1BM4y187bp)
- [本地 + 云服务器部署此项目视频](https://www.bilibili.com/video/BV1iL411k7pC)
- [此项目微调使用的简单案例](https://www.bilibili.com/video/BV1ss4y1d72g)

## 贡献者

<div>
  <a href="https://github.com/JunChenMoCode/ChatGPT_JCM/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=JunChenMoCode/ChatGPT_JCM" alt="contributors" />
  </a>
</div>

## 免责声明

这不是官方的 OpenAI 产品，这是一个开源学习项目，与 OpenAI 没有任何官方隶属关系。
