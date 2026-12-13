import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../js/data.js';
import { PHRASES, UI } from '../js/i18n.js';
import { ES, localize } from '../js/data-es.js';
import {
  formatDate, shortDate, deadlineStatus, countdownText, buildRoute, encodePlan, decodePlan, langFromQuery,
  buildDoorReport, doorSubject, routeDeadlines, buildICS,
} from '../js/route.js';

const TODAY = '2026-12-08';
const ESD = localize(data, 'es');
const base = { county: 'Allegheny', registered: 'yes', party: 'major', method: 'mail', needs: [], polling: 'no', age65: false };

function sameShape(a, b, path = '') {
  for (const k of Object.keys(a)) {
    assert.ok(k in b, `missing Spanish for ${path}${k}`);
    assert.equal(typeof b[k], typeof a[k], `${path}${k}: type differs`);
    if (a[k] && typeof a[k] === 'object') sameShape(a[k], b[k], `${path}${k}.`);
  }
  for (const k of Object.keys(b)) assert.ok(k in a, `Spanish has extra key ${path}${k}`);
}

test('i18n: route phrases and interface text exist in both languages', () => {
  sameShape(PHRASES.en, PHRASES.es);
  sameShape(UI.en, UI.es);
});

test('i18n: localize translates every question, option, checklist item and deadline', () => {
  const walk = (x, path) => {
    if (x === undefined) assert.fail(`untranslated: ${path}`);
    if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, `${path}.${k}`);
  };
  for (const q of ESD.QUESTIONS) {
    assert.ok(q.legend && q.legend !== data.QUESTIONS.find((e) => e.id === q.id).legend, `${q.id} legend`);
    (q.options || []).forEach((o) => assert.ok(o.label, `${q.id}.${o.value}`));
    if (q.extra) assert.ok(q.extra.label);
  }
  ESD.OPTIONS.forEach((o) => assert.ok(o.name && o.plain, o.id));
  ESD.DOOR_CHECK.forEach((g) => { assert.ok(g.title); g.items.forEach((i) => assert.ok(i.text, i.id)); });
  ESD.ELECTION.deadlines.forEach((d) => assert.ok(d.label && d.rule, d.key));
  walk(ESD.QUESTIONS, 'QUESTIONS');
});

test('i18n: translation never changes a fact (dates, keys, projected flags, sources)', () => {
  assert.equal(ESD.ELECTION.date, data.ELECTION.date);
  ESD.ELECTION.deadlines.forEach((d, i) => {
    const en = data.ELECTION.deadlines[i];
    assert.deepEqual([d.key, d.date, d.projected, d.source], [en.key, en.date, en.projected, en.source]);
  });
  assert.deepEqual(Object.keys(ESD.SOURCES), Object.keys(data.SOURCES));
  for (const url of Object.values(ES.sourceUrls)) assert.match(url, /^https:\/\/www\.pa\.gov\/agencies\/vote\/recursos-en-espanol\//);
  assert.equal(localize(data, 'en'), data, 'English is returned untouched');
});

test('i18n: Spanish dates and countdowns', () => {
  assert.equal(formatDate('2027-05-18', { lang: 'es' }), 'martes, 18 de mayo de 2027');
  assert.equal(formatDate('2027-05-11', { weekday: false, lang: 'es' }), '11 de mayo de 2027');
  assert.equal(shortDate('2027-05-03', 'es'), '3 may');
  assert.equal(countdownText(deadlineStatus('2027-05-18', TODAY, 'es'), 'es'), 'En 161 días');
  assert.equal(countdownText(deadlineStatus(TODAY, TODAY, 'es'), 'es'), 'Hoy');
  assert.equal(countdownText(deadlineStatus('2026-12-01', TODAY, 'es'), 'es'), 'Ya pasó');
  assert.equal(countdownText(deadlineStatus('2027-05-18', TODAY)), 'In 161 days');
});

test('i18n: Spanish routes are complete and use the state terms', () => {
  const cases = [
    base,
    { ...base, registered: 'no', party: 'other', needs: ['print', 'delivery', 'hospital'] },
    { ...base, method: 'person', needs: ['entry', 'helper', 'ride'], polling: 'yes' },
    { ...base, county: 'Philadelphia', method: 'unsure', needs: ['facility'], polling: 'unsure', age65: true },
  ];
  for (const a of cases) {
    const en = buildRoute(a, data, TODAY);
    const es = buildRoute(a, ESD, TODAY, 'es');
    assert.deepEqual(es.stops.map((s) => s.id), en.stops.map((s) => s.id), 'same stops in both languages');
    assert.deepEqual(es.stops.map((s) => s.items.length), en.stops.map((s) => s.items.length), 'same number of items');
    const text = es.stops.flatMap((s) => [s.title, s.line, ...s.items.map((i) => i.text)]).join(' ');
    assert.doesNotMatch(text, /undefined|\bthe\b|\bballot\b/i, 'no English or missing text in a Spanish route');
    assert.match(text, /papeleta/);
    assert.doesNotMatch(text, / a el | de el /, 'Spanish contractions (al, del)');
  }
  const mail = buildRoute({ ...base, registered: 'no' }, ESD, TODAY, 'es');
  assert.match(mail.stops[0].items[0].text, /3 de mayo de 2027/);
  assert.match(mail.stops[2].items[0].text, /5 p\. m\. del martes, 11 de mayo de 2027/);
});

test('i18n: share links carry the language, and decoding ignores it safely', () => {
  const q = encodePlan(base, 'es');
  assert.match(q, /lang=es/);
  assert.equal(langFromQuery(q), 'es');
  assert.equal(langFromQuery(encodePlan(base, 'en')), null);
  assert.equal(langFromQuery('lang=fr'), null);
  assert.deepEqual(decodePlan(q, data), base);
});

test('i18n: Spanish Door Check report and calendar file', () => {
  const rep = buildDoorReport({ place: 'Biblioteca', county: 'Erie', when: '18 de mayo de 2027' }, { parking: 'no' }, {}, ESD.DOOR_CHECK, 'es');
  assert.match(rep.text, /^INFORME DE ACCESIBILIDAD/);
  assert.match(rep.text, /1 barrera encontrada/);
  assert.match(rep.text, /no una inspección oficial/);
  assert.equal(doorSubject({ place: 'Biblioteca', county: 'Erie' }, 'es'), 'Informe de accesibilidad del lugar de votación: Biblioteca (condado de Erie)');

  const a = { ...base, registered: 'no' };
  const ds = routeDeadlines(buildRoute(a, ESD, TODAY, 'es'), a, ESD.ELECTION);
  const ics = buildICS(ds, ESD.ELECTION, ESD, { county: 'Erie', stampISO: '20261208T120000Z', lang: 'es' });
  const flat = ics.replace(/\r\n /g, '');
  assert.match(flat, /X-WR-CALNAME:Ruta de votación: Elección Primaria Municipal de 2027/);
  assert.match(flat, /Fuente oficial: https:\/\/www\.pa\.gov\/agencies\/vote\/recursos-en-espanol/);
  assert.match(flat, /oficina electoral del condado de Erie/);
  assert.doesNotMatch(flat, / a el | de el /);
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, `too long: ${line}`);
});

test('i18n: identity-first language in Spanish copy', () => {
  const es = JSON.stringify([
    Object.values(PHRASES.es).filter((v) => typeof v === 'string'),
    JSON.stringify(UI.es), JSON.stringify(ES),
  ]);
  assert.doesNotMatch(es, /personas con discapacidad|votantes con discapacidad/i);
});

test('es: county office phone appears in the Spanish route', () => {
  const r = buildRoute({ ...base, county: 'Erie' }, ESD, TODAY, 'es');
  const text = r.stops.flatMap((s) => s.items.map((i) => i.text)).join(' ');
  assert.match(text, /a la oficina electoral del condado de Erie al \(814\) 451-6275/);
  assert.equal(r.office, data.COUNTY_OFFICES.Erie);
});
