// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// Read at config time so Vercel's WEB3FORMS_ACCESS_KEY is baked into the static build.
const web3formsAccessKey =
  env.PUBLIC_WEB3FORMS_ACCESS_KEY ||
  env.WEB3FORMS_ACCESS_KEY ||
  process.env.PUBLIC_WEB3FORMS_ACCESS_KEY ||
  process.env.WEB3FORMS_ACCESS_KEY ||
  '';

if (!web3formsAccessKey && process.env.VERCEL) {
  throw new Error(
    'Contact form requires WEB3FORMS_ACCESS_KEY or PUBLIC_WEB3FORMS_ACCESS_KEY in Vercel environment variables (Production + Preview).'
  );
}

function readSiteUrl() {
  try {
    const settings = JSON.parse(
      readFileSync(new URL('./src/content/settings.json', import.meta.url), 'utf8'),
    );
    if (typeof settings.siteUrl === 'string' && settings.siteUrl.startsWith('http')) {
      return settings.siteUrl.replace(/\/$/, '');
    }
  } catch {
    // Content file is the source of truth once it exists.
  }
  return 'https://beliapro.org';
}

// https://astro.build/config
export default defineConfig({
  site: readSiteUrl(),
  output: 'static',
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()],
    envPrefix: ['PUBLIC_', 'WEB3FORMS_'],
    define: {
      'import.meta.env.WEB3FORMS_ACCESS_KEY': JSON.stringify(web3formsAccessKey),
    },
  },
  integrations: [
    react(),
    markdoc(),
    sitemap({
      filter: (page) => !page.includes('/keystatic') && !page.includes('/api/'),
    }),
    keystatic(),
  ],
});
