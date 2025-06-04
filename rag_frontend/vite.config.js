// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';

// export default defineConfig({
//   plugins: [react()],
//   test: {
//     globals: true,
//     environment: 'jsdom',
//     setupFiles: './tests/setup.js',
//     server: {
//       deps: {
//         inline: [
//           "antd",
//           "@ant-design/icons",
//           "@ant-design/x",
//           "antd-style",
//         ]
//       }
//     }
//   },
// });

// vitest.config.js
export default {
  test: {
    server: {
      deps: {
        inline: [
          "antd"
        ]
      }
    }
  }
}