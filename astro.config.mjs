// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import links from './integrations/links.mjs';

// Pages kept out of the sitemap (they also set noindex via BaseHead).
const SITEMAP_EXCLUDE = ['/landing/', '/landing-meta/', '/landing-meta-libreta/', '/aviso-legal/', '/politica-privacidad/', '/gracias/', '/gracias-bolas/', '/confirmacion-suscripcion/', '/dentro-claustro/'];

// https://astro.build/config
export default defineConfig({
	site: 'https://codigofp.com',
	// The old Astro placeholder route now lives at /sobre-mi/.
	redirects: {
		'/about': '/sobre-mi/',
	},
	// Light code blocks on hueso, framed in niebla (styled in src/layouts/Guide.astro).
	markdown: {
		shikiConfig: { theme: 'github-light' },
	},
	integrations: [
		mdx(),
		// Regenerates Links.md (git-ignored page inventory) after every build.
		links(),
		sitemap({
			filter: (page) => !SITEMAP_EXCLUDE.includes(new URL(page).pathname),
		}),
	],
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Inter',
			cssVariable: '--font-inter',
			weights: [400, 500, 600, 700],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['sans-serif'],
		},
		{
			provider: fontProviders.google(),
			name: 'JetBrains Mono',
			cssVariable: '--font-mono',
			weights: [400, 500],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['monospace'],
		},
		{
			// Handwritten notes; only loaded by /landing-meta-libreta.
			provider: fontProviders.google(),
			name: 'Kalam',
			cssVariable: '--font-kalam',
			weights: [400],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['cursive'],
		},
	],
});
