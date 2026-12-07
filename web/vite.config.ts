import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
export default defineConfig({
  build: { assetsDir: 'playground-assets', assetsInlineLimit: 0 },
  plugins: [vue()],
  resolve: {
    alias: {
      vue: fileURLToPath(
        new URL('./node_modules/vue/dist/vue.runtime.esm-bundler.js', import.meta.url),
      ),
    },
  },
});
