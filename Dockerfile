FROM node:20-alpine AS builder
WORKDIR /app

# 优先复制依赖清单并跳过 Electron 桌面端二进制下载，充分利用 Docker 缓存
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# 仅透传非敏感 API 代理地址，避免将个人 API Key 硬编码进前端构建产物
ARG OPENAI_API_URL=""
ENV VUE_APP_OPENAI_API_URL="${OPENAI_API_URL}"
ENV NODE_OPTIONS="--openssl-legacy-provider"

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
