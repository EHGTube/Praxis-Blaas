// Practice facts live in src/content/praxis.json (edited via Sveltia CMS at /admin/index.html).
// This file only reshapes them for the templates.
import data from '../content/praxis.json' with { type: 'json' };
import texte from '../content/allgemein.json' with { type: 'json' };
import aktuelles from '../content/seiten/aktuelles.json' with { type: 'json' };
import startseite from '../content/seiten/startseite.json' with { type: 'json' };

export { texte };

// Time/date range separator, e.g. "08:00 – 12:00"
export const range = (a, b) => `${a} ${texte.format?.trenner ?? '–'} ${b}`;

// Internal links like "/impressum" get the deploy base path (GitHub project pages live under /<repo>/)
const base = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '');
export const url = (p) => (typeof p === 'string' && p.startsWith('/') ? base + p : p);

// "0941 / 561672" -> "tel:+49941561672", "116 117" -> "tel:116117"
const tel = (phone) => {
	const d = phone.replace(/\D/g, '');
	return `tel:${d.startsWith('0') ? `+49${d.slice(1)}` : d}`;
};
const deDate = (iso) => iso.split('-').reverse().join('.');

const p = data.praxis;
export const praxis = {
	name: p.name,
	title: p.titel,
	street: p.strasse,
	city: p.ort,
	phone: p.telefon,
	phoneHref: tel(p.telefon),
	logo: url(p.logo),
	map: `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${p.strasse}, ${p.ort}`)}`,
};

// Mon–Sun order for display; slots as [from, to] in "HH:MM"
export const week = data.sprechzeiten.map(({ tag, zeiten = [] }, i) => ({
	day: tag,
	dayIndex: (i + 1) % 7,
	slots: zeiten.map(({ von, bis }) => [von, bis]),
}));
// Index = JS getDay(): 0 Sunday … 6 Saturday
export const hours = [week[6], ...week.slice(0, 6)];

const s = data.schliesszeit;
// Closure dates only drive the header status line; the visible notice is a Meldung. null = none
export const closure = s?.aktiv && s.von && s.bis
	? {
		from: s.von,
		to: s.bis,
		label: range(deDate(s.von), deDate(s.bis)),
		until: deDate(s.bis),
	}
	: null;

export const emergency = data.notfall.map(({ bezeichnung, telefon }) => ({ label: bezeichnung, phone: telefon, href: tel(telefon) }));

// Sections that actually render, in CMS order; empty ones are skipped (and dropped from the menu)
const hasContent = {
	aktuelles: () => (aktuelles.meldungen ?? []).length > 0,
	behandlungen: () => (startseite.behandlungen?.liste ?? []).length > 0,
};
export const sections = texte.abschnitte.filter((id) => hasContent[id]?.() ?? true);

/** Split text so German phone numbers become tel: links: [{ text }, { text, href }] */
const PHONE = /(\b0\d{2,5}\s?\/\s?\d[\d ]{2,}\d|\b116 ?117\b|\b112\b)/g;
export const linkify = (text = '') =>
	text
		.split(PHONE) // capture group: odd indexes are the matched numbers
		.map((part, i) => (i % 2 ? { text: part, href: tel(part) } : { text: part }))
		.filter((p) => p.text);

export const nav = texte.menue
	// hide menu links to sections that are switched off or empty
	.filter(({ ziel }) => !ziel.startsWith('/#') || sections.includes(ziel.slice(2)))
	.map(({ ziel, text }) => [url(ziel), text]);

const pad = (n) => String(n).padStart(2, '0');
// "bis {zeit} Uhr" + { zeit: '12:00' } -> "bis 12:00 Uhr"
export const fill = (tpl = '', vars = {}) => tpl.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
const closed = (iso) => !!closure && iso >= closure.from && iso <= closure.to;

/** Status line for a given local Date: { open, text } */
export function status(now) {
	const iso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
	if (closed(iso)) {
		return { open: false, text: fill(texte.status.urlaubBis, { datum: closure.until }) };
	}
	const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
	const today = hours[now.getDay()].slots;
	const current = today.find(([a, b]) => hm >= a && hm < b);
	if (current) return { open: true, text: fill(texte.status.geoeffnetBis, { zeit: current[1] }) };
	const later = today.find(([a]) => hm < a);
	if (later) return { open: false, text: fill(texte.status.heuteAb, { zeit: later[0] }) };
	for (let i = 1; i <= 30; i++) {
		const d = new Date(now);
		d.setDate(now.getDate() + i);
		const dIso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
		const { day, slots } = hours[d.getDay()];
		if (slots.length && !closed(dIso)) {
			const zeit = slots[0][0];
			if (i === 1) return { open: false, text: fill(texte.status.morgenAb, { zeit }) };
			const tag = i > 6 ? `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.` : day;
			return { open: false, text: fill(texte.status.spaeterAb, { tag, zeit }) };
		}
	}
	return { open: false, text: texte.status.geschlossen };
}

/** CMS text fields -> paragraphs (blank line = new paragraph) */
export const paras = (text = '') => text.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);

