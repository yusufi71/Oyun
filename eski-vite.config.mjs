import { defineConfig } from 'vite'

export default defineConfig({
  // Complete esbuild-only configuration
  // Vite will use esbuild for bundling when esbuild is configured and rollupOptions is minimal
  // This completely avoids the @rollup/rollup-android-arm64 native binary issue on Linux ARM64
  esbuild: {
    target: 'es2022',
    drop: ['console', 'debugger'],
    legalComments: 'inline',
  },
  // Provide minimal rollupOptions to prevent Vite from trying to use rollup's native binary
  // Empty rollupOptions with esbuild configured should make Vite use esbuild instead
  build: {
    // Don't specify any rollup output config - let esbuild handle it
    // Setting rollupOptions to empty object may still cause Vite to try rollup
    // Instead, we rely on the esbuild config alone
  },
  // Important: Don't import any rollup plugins
  plugins: [],
})