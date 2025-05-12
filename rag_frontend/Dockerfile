# build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
# 安装依赖
RUN npm install

# 手动补充 rollup native binding（在Docker Linux环境里）
RUN npm install @rollup/rollup-linux-x64-gnu --save-dev || true


RUN npm run test
RUN npm run build
# deploy stage
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 5173
CMD ["nginx", "-g", "daemon off;"]
