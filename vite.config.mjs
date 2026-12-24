import { Buffer } from 'node:buffer';
import process from 'node:process';
import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import contentData from './src/data/content.json' with { type: 'json' };
import contactHandler from './netlify/functions/contact.ts';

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

const CONTACT_ENV_KEYS = [
  'RESEND_API_KEY',
  'CONTACT_TO_EMAIL',
  'CONTACT_FROM_EMAIL',
];

const contactApiMiddleware = (req, res) => {
  void (async () => {
    try {
      const chunks = [];
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        for await (const chunk of req) chunks.push(chunk);
      }
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') headers.set(key, value);
        else if (Array.isArray(value))
          value.forEach(entry => headers.append(key, entry));
      }
      const request = new Request('http://localhost/api/contact', {
        method: req.method,
        headers,
        body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
      });
      const response = await contactHandler(request);
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: 'server_error' }));
    }
  })();
};

const contactApiPlugin = () => ({
  name: 'contact-api',
  configureServer(server) {
    server.middlewares.use('/api/contact', contactApiMiddleware);
  },
  configurePreviewServer(server) {
    server.middlewares.use('/api/contact', contactApiMiddleware);
  },
});

export default defineConfig(({ mode }) => {
  const loadedEnv = loadEnv(mode, process.cwd(), '');
  for (const key of CONTACT_ENV_KEYS) {
    const value = loadedEnv[key];
    if (value !== undefined && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }

  return {
    plugins: [react(), svgr(), cmsContentHtmlPlugin(), contactApiPlugin()],
    build: { outDir: 'build' },
    server: { watch: { usePolling: true } },
    test: {
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
      globals: true,
      testTimeout: 60000,
    },
  };
});
