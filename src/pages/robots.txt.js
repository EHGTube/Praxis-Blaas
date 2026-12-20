// robots.txt follows the CMS switch "Vor Suchmaschinen verbergen".
// Note: crawlers only read robots.txt at the domain root, so this takes effect with a custom domain
// (or via a ehgtube.github.io user-site repo); the meta tags in Base.astro work everywhere.
import texte from '../content/allgemein.json' with { type: 'json' };

const aiBots = [
	'GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'Claude-Web', 'anthropic-ai', 'Google-Extended',
	'PerplexityBot', 'Perplexity-User', 'CCBot', 'Bytespider', 'Applebot-Extended', 'Meta-ExternalAgent',
	'FacebookBot', 'Amazonbot', 'cohere-ai', 'Diffbot', 'YouBot', 'omgili', 'ImagesiftBot', 'Timpibot',
];

export function GET() {
	const body = texte.suchmaschinenAusschliessen
		? ['User-agent: *', 'Disallow: /', '', ...aiBots.flatMap((b) => [`User-agent: ${b}`, 'Disallow: /', ''])].join('\n')
		: 'User-agent: *\nAllow: /\n';
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
