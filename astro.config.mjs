import { defineConfig, fontProviders } from 'astro/config';
import { napiImageService } from '@astrojs/image-napi';
import fs from 'node:fs';
import path from 'node:path';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { satteriKatex } from 'satteri-katex';
import { satteriEngineeringAnnotations } from './src/lib/satteri/satteriEngineeringAnnotations.ts';
import react from '@astrojs/react';
import pagefind from 'astro-pagefind';

function loadContentDates() {
  const dates = new Map();
  let latest = new Date('2026-11-09T00:00:00Z');

  function scan(dir, prefix) {
    if (!fs.existsSync(dir)) return;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
      const id = file.replace(/\.(md|mdx)$/, '');
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const updatedMatch = raw.match(/^updated:\s*([^\n\r]+)/m);
      const dateMatch = raw.match(/^date:\s*([^\n\r]+)/m);
      const str = (updatedMatch ? updatedMatch[1] : (dateMatch ? dateMatch[1] : '')).trim();
      if (str) {
        const d = new Date(str);
        dates.set(`${prefix}${id}/`.toLowerCase(), d);
        if (d > latest) latest = d;
      }
    }
  }

  scan('./src/content/writing', 'writing/');
  scan('./src/content/projects', 'projects/');
  return { dates, latest };
}

const { dates: contentDates, latest: latestDate } = loadContentDates();

export default defineConfig({
  prefetch: { prefetchAll: true },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Fraunces',
      cssVariable: '--serif-display',
      weights: [400, 500, 600],
      styles: ['normal', 'italic'],
      fallbacks: ['Newsreader', 'Garamond', 'Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Newsreader',
      cssVariable: '--serif',
      weights: [400, 500],
      styles: ['normal', 'italic'],
      fallbacks: ['Garamond', 'Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--sans',
      weights: [400, 500, 600],
      styles: ['normal'],
      fallbacks: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Mono',
      cssVariable: '--mono',
      weights: [400, 500, 600],
      styles: ['normal'],
      fallbacks: ['SF Mono', 'Menlo', 'Consolas', 'monospace'],
    },
  ],
  site: process.env.SITE_URL || 'https://glitchslayed.github.io',
  base: process.env.BASE_PATH || '/Site/',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: true,
  image: { service: napiImageService() },
  build: {
    concurrency: 4,
  },

  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/og/') &&
        !page.includes('/404') &&
        !page.includes('/__checks/'),
      serialize(item) {
        try {
          const urlObj = new URL(item.url);
          const subpath = urlObj.pathname
            .replace(/^\/Site\//, '')
            .replace(/^\//, '')
            .toLowerCase();
          const matched = contentDates.get(subpath);
          item.lastmod = (matched || latestDate).toISOString();
        } catch {
          item.lastmod = latestDate.toISOString();
        }
        return item;
      },
    }),
    react(),
    ...(process.env.FAST_BUILD === '1' ? [] : [pagefind()]),
    ...(process.env.SITE_BROWSER_TESTS === '1'
      ? [
          {
            name: 'browser-test-fixtures',
            hooks: {
              'astro:config:setup': ({ injectRoute }) => {
                injectRoute({
                  pattern: '/__checks/[case]',
                  entrypoint: './src/pages/__checks/[case].astro',
                });
              },
            },
          },
        ]
      : []),
  ],

  markdown: {
    processor: satteri({
      features: {
        math: true,
        rawHtml: true,
      },
      mdastPlugins: [satteriKatex()],
      hastPlugins: [satteriEngineeringAnnotations()],
    }),
    shikiConfig: {
      theme: 'github-dark-high-contrast',
    },
  },
});
