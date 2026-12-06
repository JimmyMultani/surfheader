// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

// Published to GitHub Pages by .github/workflows/docs.yml.
export default defineConfig({
  site: 'https://surfheader.github.io',
  base: '/surfheader',
  integrations: [
    starlight({
      title: 'SurfHeader',
      description: 'Modify HTTP request and response headers for local development.',
      logo: { src: './src/assets/logo.svg' },
      favicon: '/favicon.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/surfheader/surfheader' },
      ],
      editLink: { baseUrl: 'https://github.com/surfheader/surfheader/edit/main/docs/' },
      sidebar: [
        {
          label: 'Getting started',
          items: [{ autogenerate: { directory: 'getting-started' } }],
        },
      ],
    }),
  ],
});
