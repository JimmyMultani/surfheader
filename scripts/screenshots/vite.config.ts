import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const src = fileURLToPath(new URL('../../src', import.meta.url));

// Serves the extension UI as a plain web page, backed by an in-memory fake of the extension
// APIs, so docs screenshots can be taken in any browser. Run with `pnpm screenshots`.
export default defineConfig({
  root,
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      '@': src,
      'wxt/browser': fileURLToPath(new URL('./browser.ts', import.meta.url)),
    },
  },
  server: { port: 4400, strictPort: true },
});
