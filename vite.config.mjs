import { defineConfig } from 'vite'

export default defineConfig({
  // esbuild-only build to avoid rollup native binary issues
  // on Linux ARM64
  esbuild: {
    target: 'es2022',
    drop: ['console', 'debugger'],
    legalComments: 'inline',
  },
  // Minimal rollup config to prevent Vite from loading android arm64 native module
  // Empty rollupOptions with esbuild configured should work
  rollupOptions: {
    output: {},
  },
  plugins: [],
})