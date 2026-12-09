// @ts-check
import { defineConfig } from 'astro/config';
import sanity from '@sanity/astro';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'development', '.', '');
const configuredProjectId = env.PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';
const projectId = /^[a-z0-9]{8}$/.test(configuredProjectId) ? configuredProjectId : 'a1b2c3d4';

export default defineConfig({
	image: {
		remotePatterns: [
			{ protocol: 'https', hostname: 'images.unsplash.com' },
			{ protocol: 'https', hostname: 'images.pexels.com' },
			{ protocol: 'https', hostname: 'upload.wikimedia.org' },
		],
	},
	output: 'static',
	adapter: vercel(),
	integrations: [
		sanity({
			projectId,
			dataset: env.PUBLIC_SANITY_DATASET || 'production',
			apiVersion: '2026-03-01',
			useCdn: false,
			studioBasePath: '/admin',
			studioRouterHistory: 'hash',
			injectTypes: true,
		}),
		react(),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});