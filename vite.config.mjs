import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import contentData from './src/data/content.json' with { type: 'json' };

const escapeHtml = value =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const cmsContentHtmlPlugin = () => ({
  name: 'cms-content-html',
  transformIndexHtml(html) {
    return html
      .replace(
        /(<meta\s+name="description"\s+content=")[^"]*(")/i,
        `$1${escapeHtml(contentData.siteSettings.metaDescription)}$2`
      )
      .replace(
        /<title>[\s\S]*?<\/title>/,
        `<title>${escapeHtml(contentData.siteSettings.siteName)}</title>`
      );
  },
});

export default defineConfig({
  plugins: [react(), svgr(), cmsContentHtmlPlugin()],
  build: { outDir: 'build' },
  server: { watch: { usePolling: true } },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    globals: true,
    testTimeout: 60000,
  },
});
