// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig, fontProviders } from 'astro/config';

// GitHub Pages: without a custom domain the site lives at https://<owner>.github.io/<repo>/,
// so it needs base "/<repo>". With public/CNAME (custom domain) it lives at the domain root.
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const domain = existsSync('public/CNAME') ? readFileSync('public/CNAME', 'utf8').trim() : '';
const projectPage = !domain && repo && !repo.endsWith('.github.io');

// https://astro.build/config
export default defineConfig({
	site: domain ? `https://${domain}` : owner ? `https://${owner}.github.io` : undefined,
	base: projectPage ? `/${repo}` : undefined,
	// Fonts are downloaded at build time and self-hosted (no Google request from visitors, DSGVO)
	fonts: [
		{ provider: fontProviders.google(), name: 'Instrument Sans', cssVariable: '--font-sans', weights: ['400 600'] },
		{ provider: fontProviders.google(), name: 'Newsreader', cssVariable: '--font-serif', weights: [400, 500] },
	],
});
