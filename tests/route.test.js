import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../js/data.js';
import {
  daysBetween, formatDate, deadlineStatus, buildRoute, encodePlan, decodePlan,
  alternativeBallotFit, chooseMethod, buildDoorReport, isComplete, countyOffice,
} from '../js/route.js';

const TODAY = '2026-12-08';
const base = { county: 'Allegheny', registered: 'yes', party: 'major', method: 'mail', needs: [], polling: 'no', age65: false };
const allText = (route) => route.stops.flatMap((s) => s.items.map((i) => i.text)).join(' ');
const allSources = (route) => route.stops.flatMap((s) => s.items.map((i) => i.source)).filter(Boolean);

test('data: all 67 Pennsylvania counties, no duplicates', () => {
  assert.equal(data.COUNTIES.length, 67);
  assert.equal(new Set(data.COUNTIES).size, 67);
});

test('data: every source is an https link', () => {
  for (const [k, s] of Object.entries(data.SOURCES)) {
    assert.match(s.url, /^https:\/\//, k);
    assert.ok(s.title.length > 5, k);
  }
});

test('data: every deadline has a real source and a sane date', () => {
  for (const d of data.ELECTION.deadlines) {
    assert.ok(data.SOURCES[d.source], d.key);
    assert.ok(daysBetween(d.date, data.ELECTION.date) >= 0, `${d.key} after election`);
  }
});

test('data: 2027 deadlines follow state rules (15 days before; Tuesday before)', () => {
  const reg = data.ELECTION.deadlines.find((d) => d.key === 'register');
  const app = data.ELECTION.deadlines.find((d) => d.key === 'applyMail');
  assert.equal(daysBetween(reg.date, data.ELECTION.date), 15);
  assert.equal(daysBetween(app.date, data.ELECTION.date), 7);
  assert.match(formatDate(app.date), /^Tuesday/);
  assert.match(formatDate(data.ELECTION.date), /^Tuesday, May 18, 2027/);
});

test('dates: days and status labels', () => {
  assert.equal(daysBetween('2026-12-08', '2027-05-18'), 161);
  assert.equal(deadlineStatus('2026-12-08', TODAY).label, 'Today');
  assert.equal(deadlineStatus('2026-12-09', TODAY).label, 'Tomorrow');
  assert.equal(deadlineStatus('2026-12-01', TODAY).passed, true);
});

test('route: registered mail voter gets 5 stops ending in a backup plan', () => {
  const r = buildRoute(base, data, TODAY);
  assert.equal(r.method, 'mail');
  assert.deepEqual(r.stops.map((s) => s.id), ['register', 'choose', 'apply', 'vote', 'backup']);
  assert.match(allText(r), /postmark is not enough/);
});

test('route: unregistered voter sees the registration deadline', () => {
  const r = buildRoute({ ...base, registered: 'no' }, data, TODAY);
  assert.match(r.stops[0].items[0].text, /May 3, 2027/);
  assert.equal(r.stops[0].deadlineKey, 'register');
});

test('route: print disability on mail route gets the accessible remote ballot', () => {
  const r = buildRoute({ ...base, needs: ['print'] }, data, TODAY);
  assert.ok(allSources(r).includes('remoteBallot'));
});

test('route: inaccessible polling place + disability means alternative ballot', () => {
  const a = { ...base, method: 'person', needs: ['entry'], polling: 'yes' };
  assert.equal(alternativeBallotFit(a), 'likely');
  const r = buildRoute(a, data, TODAY);
  assert.ok(allSources(r).includes('alternativeBallot'));
});

test('route: 65+ with no disability still qualifies for alternative ballot when polling place is inaccessible', () => {
  assert.equal(alternativeBallotFit({ ...base, polling: 'yes', age65: true }), 'likely');
  assert.equal(alternativeBallotFit({ ...base, polling: 'yes', age65: false }), 'no');
});

test('route: hospital need puts emergency absentee in the backup plan as a warning', () => {
  const r = buildRoute({ ...base, needs: ['hospital'] }, data, TODAY);
  const backup = r.stops.find((s) => s.id === 'backup');
  assert.equal(backup.items[0].source, 'emergencyAbsentee');
  assert.equal(backup.items[0].tone, 'warn');
});

test('route: independent voter is told about closed primaries, neutrally', () => {
  const r = buildRoute({ ...base, party: 'other' }, data, TODAY);
  assert.match(allText(r), /Primaries are closed/);
  assert.doesNotMatch(allText(r), /Democrat|Republican/);
});

test('route: Philadelphia in-person voters get BallotGap PHL', () => {
  const r = buildRoute({ ...base, county: 'Philadelphia', method: 'person' }, data, TODAY);
  assert.ok(allSources(r).includes('ballotGap'));
  const r2 = buildRoute({ ...base, county: 'Erie', method: 'person' }, data, TODAY);
  assert.ok(!allSources(r2).includes('ballotGap'));
});

test('route: unsure voters with access barriers are pointed home, and told why', () => {
  const a = { ...base, method: 'unsure', needs: ['ride'] };
  assert.equal(chooseMethod(a), 'mail');
  assert.equal(chooseMethod({ ...base, method: 'unsure' }), 'person');
  assert.equal(buildRoute(a, data, TODAY).stops[1].items[0].tone, 'tip');
});

test('route: helper rules name all three people who cannot help', () => {
  const r = buildRoute({ ...base, method: 'person', needs: ['helper'] }, data, TODAY);
  const t = allText(r);
  for (const who of ['employer', 'union representative', 'Judge of Elections']) assert.match(t, new RegExp(who));
});

test('share links round-trip and drop junk', () => {
  const a = { ...base, needs: ['print', 'ride'], age65: true };
  const q = encodePlan(a);
  assert.deepEqual(decodePlan(q, data), a);
  const junk = decodePlan('county=Narnia&method=teleport&needs=print.fly', data);
  assert.equal(junk.county, undefined);
  assert.equal(junk.method, undefined);
  assert.deepEqual(junk.needs, ['print']);
  assert.equal(isComplete(junk), false);
  assert.equal(isComplete(a), true);
});

test('door report: counts barriers and keeps notes', () => {
  const results = { parking: 'yes', path: 'no', noStep: 'no', machineOn: 'yes' };
  const notes = { noStep: 'Ramp chained shut at 7:15 a.m.' };
  const rep = buildDoorReport({ place: 'Library', county: 'Erie', when: 'May 18, 2027, 7:20 a.m.' }, results, notes, data.DOOR_CHECK);
  assert.equal(rep.barriers, 2);
  assert.equal(rep.passed, 2);
  assert.equal(rep.total, 16);
  assert.match(rep.text, /Ramp chained shut/);
  assert.match(rep.text, /2 barriers found/);
  assert.match(rep.text, /not an official inspection/);
});

import { routeDeadlines, buildICS } from '../js/route.js';

test('calendar: mail route gets register, apply, emergency and return dates in order', () => {
  const a = { ...base, registered: 'no' };
  const r = buildRoute(a, data, TODAY);
  const keys = routeDeadlines(r, a, data.ELECTION).map((d) => d.key);
  assert.deepEqual(keys, ['register', 'applyMail', 'emergency', 'returnMail']);
});

test('calendar: registered in-person voter gets emergency + Election Day only', () => {
  const a = { ...base, method: 'person' };
  const r = buildRoute(a, data, TODAY);
  assert.deepEqual(routeDeadlines(r, a, data.ELECTION).map((d) => d.key), ['emergency', 'electionDay']);
});

test('calendar: .ics is valid-looking, folded, escaped and flags projected dates', () => {
  const a = { ...base, registered: 'no' };
  const ds = routeDeadlines(buildRoute(a, data, TODAY), a, data.ELECTION).map((d, i) => (i === 0 ? { ...d, projected: true } : d));
  const ics = buildICS(ds, data.ELECTION, data, { county: 'Allegheny', stampISO: '20261208T120000Z' });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 4);
  assert.match(ics, /DTSTART;VALUE=DATE:20270503\r\nDTEND;VALUE=DATE:20270504/);
  assert.match(ics, /TRIGGER:-P3D/);
  assert.match(ics.replace(/\r\n /g, ''), /Projected from state rules/);
  assert.match(ics.replace(/\r\n /g, ''), /Allegheny County election office/);
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, `too long: ${line}`);
  assert.match(ics.replace(/\r\n /g, ''), /SUMMARY:Last day to apply for a mail\\, absentee or alternative ballot/);
});

test('data: 2027 primary dates match the state calendar', () => {
  const dates = Object.fromEntries(data.ELECTION.deadlines.map((d) => [d.key, d.date]));
  assert.deepEqual(dates, { register: '2027-05-03', applyMail: '2027-05-11', emergency: '2027-05-18', returnMail: '2027-05-18', electionDay: '2027-05-18' });
  assert.ok(data.ELECTION.deadlines.every((d) => !d.projected));
});

test('calendar: semicolons, commas and backslashes are escaped in text', () => {
  const d = { ...data.ELECTION.deadlines[0], label: 'a;b,c\\d' };
  const ics = buildICS([d], data.ELECTION, data, { county: 'Erie', stampISO: '20261208T120000Z' });
  assert.match(ics, /SUMMARY:a\\;b\\,c\\\\d/);
});

test('data: an election office for every county, with a phone and a link', () => {
  assert.deepEqual(Object.keys(data.COUNTY_OFFICES).sort(), [...data.COUNTIES].sort());
  for (const [c, o] of Object.entries(data.COUNTY_OFFICES)) {
    assert.match(o.phone, /^\(\d{3}\) \d{3}-\d{4}( ext\. \d+)?$/, c);
    assert.match(o.tel, /^\+1\d{10}$/, c);
    assert.equal(o.tel.slice(2), o.phone.replace(/ ext\..*$/, '').replace(/\D/g, ''), `${c} tel matches phone`);
    assert.match(o.url, /^https?:\/\//, c);
    assert.ok(o.address.length > 10, c);
    if (o.email) assert.match(o.email, /^[^@\s]+@[^@\s]+\.[a-z]+$/i, c);
  }
  assert.match(data.COUNTY_VERIFIED, /^\d{4}-\d{2}-\d{2}$/);
});

test('route: names the county office phone number in the backup plan', () => {
  const r = buildRoute({ ...base, county: 'Erie' }, data, TODAY);
  assert.equal(r.office, data.COUNTY_OFFICES.Erie);
  assert.match(allText(r), /Erie County's election office at \(814\) 451-6275/);
});

test('route: polling place unknown, so the plan says to call the county by number', () => {
  const r = buildRoute({ ...base, county: 'Philadelphia', method: 'person', polling: 'unsure', needs: ['entry'] }, data, TODAY);
  assert.match(allText(r), /Ask Philadelphia County whether your polling place is accessible \(call \(215\) 686-3469\)/);
});

test('countyOffice: unknown or empty county gives null', () => {
  assert.equal(countyOffice('Atlantis', data), null);
  assert.equal(countyOffice('', data), null);
});
