// Self-check: every content JSON field is editable in Sveltia. Run: node src/lib/cms-coverage.test.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';

const cfg = parse(readFileSync('public/admin/config.yml', 'utf8'));
const keys = (v, pre = '') =>
	Array.isArray(v) ? v.flatMap((x) => keys(x, pre))
	: v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => [pre + k, ...keys(x, `${pre}${k}.`)])
	: [];
const fkeys = (fields, pre = '') => fields.flatMap((f) => [pre + f.name, ...(f.fields ? fkeys(f.fields, `${pre}${f.name}.`) : [])]);

let ok = true;
const covered = new Set();
for (const c of cfg.collections) for (const f of c.files) {
	covered.add(f.file);
	const data = new Set(keys(JSON.parse(readFileSync(f.file, 'utf8'))));
	const cms = new Set(fkeys(f.fields));
	const missing = [...data].filter((k) => !cms.has(k));
	const extra = [...cms].filter((k) => !data.has(k));
	console.log(f.file, missing.length || extra.length ? { missing, extra } : 'OK');
	if (missing.length) ok = false;
}
for (const f of readdirSync('src/content', { recursive: true })) {
	const p = `src/content/${f.replaceAll('\\', '/')}`;
	if (p.endsWith('.json') && !covered.has(p)) { console.log('NOT IN CMS:', p); ok = false; }
}
if (!ok) process.exit(1);
