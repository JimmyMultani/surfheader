// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

// Published to GitHub Pages by .github/workflows/docs.yml.
export default defineConfig({
  site: 'https://surfheader.github.io',
  base: '/surfheader',
  vite: {
    // Pin this project's tsconfig. Otherwise Vite's resolver walks up to the extension's root
    // tsconfig, which extends `.wxt/tsconfig.json` and fails when the root hasn't been installed.
    tsconfig: './tsconfig.json',
  },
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
        {
          label: 'Guides',
          items: [{ autogenerate: { directory: 'guides' } }],
        },
        // The Chrome Web Store listing links to this page; keep its URL stable.
        { label: 'Privacy policy', link: '/privacy/' },
      ],
    }),
  ],
});
