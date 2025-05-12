import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom', // 模拟浏览器环境
    setupFiles: './tests/setup.js', // 初始化配置
  },
});