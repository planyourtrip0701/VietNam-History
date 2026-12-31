import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022', chunkSizeWarningLimit: 1500, assetsInlineLimit: 0,
    // Tách three.js, phần dựng cảnh và dữ liệu lịch sử để tải song song và giữ được bộ đệm khi chỉ sửa giao diện.
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'three', test: /node_modules[\\/]three/, priority: 3 },
      { name: 'canh', test: /src[\\/](?:kit|data[\\/]sites)[\\/]/, priority: 2 },
      { name: 'su-lieu', test: /src[\\/]data[\\/]knowledge[\\/]/, priority: 1 },
    ] } } },
  },
  test: { include: ['tests/**/*.test.ts'] },
});
