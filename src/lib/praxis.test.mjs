// Self-check: node src/lib/praxis.test.mjs
import assert from 'node:assert/strict';
import { status } from './praxis.js';
const t = (s) => status(new Date(s)).text;
assert.equal(t('2026-12-14T09:00'), 'Jetzt geöffnet bis 12:00 Uhr'); // Mon morning
assert.equal(t('2026-12-14T13:00'), 'Geschlossen, heute wieder ab 15:30 Uhr');
assert.equal(t('2026-12-16T14:00'), 'Geschlossen, wieder morgen ab 08:00 Uhr'); // Wed afternoon
assert.equal(t('2026-12-19T10:00'), 'Geschlossen, wieder am Montag ab 08:00 Uhr'); // Sat
assert.equal(t('2026-12-24T10:00'), 'Praxis geschlossen bis 08.01.2027');
assert.equal(t('2026-12-22T18:00'), 'Geschlossen, wieder am 11.01. ab 08:00 Uhr'); // reopens Mon 11.01.
console.log('ok');

import { linkify } from './praxis.js';
assert.deepEqual(linkify('Telefon 0941 / 565216. Bitte melden.'), [
	{ text: 'Telefon ' }, { text: '0941 / 565216', href: 'tel:+49941565216' }, { text: '. Bitte melden.' },
]);
assert.deepEqual(linkify('Rufen Sie 116 117 an'), [{ text: 'Rufen Sie ' }, { text: '116 117', href: 'tel:116117' }, { text: ' an' }]);
assert.deepEqual(linkify('vom 23.12.2026 – 08.01.2027'), [{ text: 'vom 23.12.2026 – 08.01.2027' }]); // dates stay text
console.log('linkify ok');
