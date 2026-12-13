// Ballot Route PA: pure logic. No DOM access, so every function here is unit-tested.
// Every sentence comes from PHRASES in i18n.js, so English and Spanish stay in step.
import { PHRASES, pickLang } from './i18n.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const P = (lang) => PHRASES[pickLang(lang)];

/** Whole days from `fromISO` to `toISO` (YYYY-MM-DD), counted in calendar days. */
export function daysBetween(fromISO, toISO) {
  const a = Date.UTC(...ymd(fromISO));
  const b = Date.UTC(...ymd(toISO));
  return Math.round((b - a) / MS_PER_DAY);
}

function ymd(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return [y, m - 1, d];
}

/** "Tuesday, May 11, 2027" / "martes, 11 de mayo de 2027" */
export function formatDate(iso, { weekday = true, lang = 'en' } = {}) {
  const [y, m, d] = ymd(iso);
  const wd = new Date(Date.UTC(y, m, d)).getUTCDay();
  return P(lang).date(y, m, d, wd, weekday);
}

/** "May 11" / "11 may" */
export function shortDate(iso, lang = 'en') {
  const [, m, d] = ymd(iso);
  return P(lang).shortDate(m, d);
}

/** Status of a deadline relative to today, for countdown chips. */
export function deadlineStatus(deadlineISO, todayISO, lang = 'en') {
  const t = P(lang);
  const days = daysBetween(todayISO, deadlineISO);
  if (days < 0) return { days, passed: true, label: t.passed };
  if (days === 0) return { days, passed: false, label: t.today };
  if (days === 1) return { days, passed: false, label: t.tomorrow };
  return { days, passed: false, label: t.inDays(days) };
}

/** "In 154 days" / "En 154 días"; "Today" / "Hoy" */
export function countdownText(status, lang = 'en') {
  const t = P(lang);
  return status.passed ? t.passed : t.inLabel(status.label);
}

export function getDeadline(election, key) {
  const d = election.deadlines.find((x) => x.key === key);
  if (!d) throw new Error(`Unknown deadline: ${key}`);
  return d;
}

const has = (answers, need) => Array.isArray(answers.needs) && answers.needs.includes(need);

/** Who qualifies for an alternative ballot, per the state's rule. */
export function alternativeBallotFit(answers) {
  // Needs that point to a disability. "Ride" and "hospital" alone don't.
  const disabilityNeeds = ['entry', 'print', 'helper', 'delivery', 'facility'];
  const disabledOr65 = disabilityNeeds.some((n) => has(answers, n)) || answers.age65 === true;
  if (answers.polling === 'yes' && disabledOr65) return 'likely';
  if (answers.polling === 'unsure' && disabledOr65) return 'check';
  return 'no';
}

/** Decide the recommended way to vote. Respect the voter's choice, and suggest options when they're unsure. */
export function chooseMethod(answers) {
  if (answers.method === 'mail' || answers.method === 'person') return answers.method;
  // Unsure: suggest mail when access, transportation or facility barriers come up.
  if (['entry', 'ride', 'facility', 'print', 'delivery'].some((n) => has(answers, n))) return 'mail';
  if (alternativeBallotFit(answers) === 'likely') return 'mail';
  return 'person';
}

/**
 * Build the personal route: an ordered list of stops.
 * Each stop: { id, title, line, deadlineKey?, items: [{ text, source?, tone? }] }
 * `tone` is 'warn' for items that need action soon, or 'tip' for a helpful extra.
 * Pass Spanish data (see localize() in data-es.js) with lang 'es' for a Spanish route.
 */
/**
 * The county election office for a county name, or null.
 * Facts come from data.COUNTY_OFFICES (PA Department of State county contacts page).
 */
export function countyOffice(county, data) {
  return (county && data.COUNTY_OFFICES && data.COUNTY_OFFICES[county]) || null;
}

export function buildRoute(answers, data, todayISO, lang = 'en') {
  const t = P(lang);
  const { ELECTION, SOURCES } = data;
  const reg = getDeadline(ELECTION, 'register');
  const apply = getDeadline(ELECTION, 'applyMail');
  const fd = (iso) => formatDate(iso, { lang });
  const method = chooseMethod(answers);
  const alt = alternativeBallotFit(answers);
  const isPhilly = answers.county === 'Philadelphia';
  const county = answers.county ? t.county(answers.county) : t.yourCounty;
  const contact = countyOffice(answers.county, data);
  const stops = [];

  // Stop 1: Registration
  const regItems = [];
  if (answers.registered === 'yes') {
    regItems.push({ text: t.regCheck, source: 'status' });
  } else {
    regItems.push({
      text: t.regBy(fd(reg.date)),
      source: 'register',
      tone: deadlineStatus(reg.date, todayISO).days <= 30 ? 'warn' : undefined,
    });
    if (answers.registered === 'unsure') regItems.push({ text: t.regUnsure, source: 'status' });
  }
  if (answers.party === 'other') {
    regItems.push({ text: t.closedPrimary, source: 'upcoming' });
  } else if (answers.party === 'unsure') {
    regItems.push({ text: t.partyOnRecord, source: 'status' });
  }
  stops.push({ id: 'register', title: t.stopRegister, line: t.lineBoard, deadlineKey: answers.registered === 'yes' ? undefined : 'register', items: regItems });

  // Stop 2: Choose how to vote
  const howItems = [];
  if (method === 'mail') {
    if (alt === 'likely') {
      howItems.push({ text: t.altLikely, source: 'alternativeBallot' });
      howItems.push({ text: t.orMail, source: 'mailBallot' });
    } else {
      howItems.push({ text: t.mailAny, source: 'mailBallot' });
      if (alt === 'check') howItems.push({ text: t.altCheckMail(county), source: 'alternativeBallot', tone: 'tip' });
    }
    if (answers.method === 'unsure') howItems.unshift({ text: t.unsureTip, tone: 'tip' });
  } else {
    howItems.push({ text: t.findPolling, source: 'pollingPlace' });
    if (isPhilly) howItems.push({ text: t.phillyCodes, source: 'ballotGap' });
    if (alt === 'likely') {
      howItems.push({ text: t.altLikelyPerson, source: 'alternativeBallot', tone: 'warn' });
    } else if (alt === 'check') {
      howItems.push({ text: contact ? t.altCheckPersonCall(county, contact.phone) : t.altCheckPerson(county), source: 'countyContacts' });
    }
    howItems.push({ text: t.demo, source: 'votingDemos' });
  }
  stops.push({ id: 'choose', title: method === 'mail' ? t.stopChooseMail : t.stopChoosePerson, line: t.lineTransfer, items: howItems });

  // Stop 3: Apply (mail routes) or Prepare (in-person routes)
  if (method === 'mail') {
    const applyItems = [{
      text: alt === 'likely' ? t.applyAlt(county, apply.time, fd(apply.date)) : t.applyMail(apply.time, fd(apply.date)),
      source: alt === 'likely' ? 'alternativeBallot' : 'applyMail',
      tone: deadlineStatus(apply.date, todayISO).days <= 21 ? 'warn' : undefined,
    }];
    if (has(answers, 'print')) applyItems.push({ text: t.remote, source: 'remoteBallot' });
    if (has(answers, 'facility')) applyItems.push({ text: t.facility, source: 'careFacility' });
    applyItems.push({ text: t.permanent, source: 'accessibleVoting', tone: 'tip' });
    stops.push({ id: 'apply', title: t.stopApply, line: t.lineExpress, deadlineKey: 'applyMail', items: applyItems });
  } else {
    const prepItems = [];
    if (has(answers, 'helper') || has(answers, 'print')) prepItems.push({ text: t.helper, source: 'assistanceForm' });
    if (has(answers, 'ride')) prepItems.push({ text: t.ride, tone: 'tip' });
    if (has(answers, 'entry')) prepItems.push({ text: t.entry, tone: 'tip' });
    prepItems.push({ text: t.machine, source: 'accessibleVoting' });
    stops.push({ id: 'prepare', title: t.stopPrepare, line: t.lineLocal, items: prepItems });
  }

  // Stop 4: Vote / return
  const voteItems = [];
  if (method === 'mail') {
    voteItems.push({ text: t.returnBy(fd(ELECTION.date)), source: 'mailBallot', tone: 'warn' });
    if (has(answers, 'delivery')) voteItems.push({ text: t.agent, source: 'designatedAgent' });
  } else {
    voteItems.push({ text: t.voteOn(fd(ELECTION.date), ELECTION.pollsOpen, ELECTION.pollsClose), source: 'pollingPlace' });
  }
  stops.push({ id: 'vote', title: method === 'mail' ? t.stopReturn : t.stopVote, line: t.lineDest, deadlineKey: method === 'mail' ? 'returnMail' : 'electionDay', items: voteItems });

  // Stop 5: Backup plan
  const backupItems = [];
  if (has(answers, 'hospital')) backupItems.push({ text: t.hospitalWarn, source: 'emergencyAbsentee', tone: 'warn' });
  else backupItems.push({ text: t.emergencyAny, source: 'emergencyAbsentee' });
  if (method === 'mail') backupItems.push({ text: t.swap, source: 'applyMail' });
  else if (alt !== 'no') backupItems.push({ text: t.emergencyAlt, source: 'alternativeBallot' });
  const office = contact ? t.countyOfficeAt(county, contact.phone) : t.countyOffice(county);
  backupItems.push({ text: t.somethingWrong(office), source: 'countyContacts' });
  stops.push({ id: 'backup', title: t.stopBackup, line: t.lineDetour, items: backupItems });

  // Make sure every source key is real
  for (const s of stops) for (const it of s.items) {
    if (it.source && !SOURCES[it.source]) throw new Error(`Missing source: ${it.source}`);
  }

  return { method, alternative: alt, stops, office: contact };
}

// ---- Share links (answers only, nothing personal) ----

const KEYS = ['county', 'registered', 'party', 'method', 'needs', 'polling', 'age65', 'lang'];

export function encodePlan(answers, lang) {
  const params = new URLSearchParams();
  const all = lang && lang !== 'en' ? { ...answers, lang } : answers;
  for (const k of KEYS) {
    const v = all[k];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) continue;
    if (k === 'lang' && v === 'en') continue;
    params.set(k, Array.isArray(v) ? v.join('.') : String(v));
  }
  return params.toString();
}

export function decodePlan(query, data) {
  const p = new URLSearchParams(query);
  const out = {};
  const county = p.get('county');
  if (county && data.COUNTIES.includes(county)) out.county = county;
  const pick = (k, allowed) => { const v = p.get(k); if (v && allowed.includes(v)) out[k] = v; };
  pick('registered', ['yes', 'no', 'unsure']);
  pick('party', ['major', 'other', 'unsure']);
  pick('method', ['mail', 'person', 'unsure']);
  pick('polling', ['yes', 'no', 'unsure']);
  const needsQ = data.QUESTIONS.find((q) => q.id === 'needs');
  const validNeeds = needsQ.options.map((o) => o.value);
  out.needs = (p.get('needs') || '').split('.').filter((n) => validNeeds.includes(n));
  out.age65 = p.get('age65') === 'true';
  return out;
}

/** The language a share link asks for, or null. */
export function langFromQuery(query) {
  const v = new URLSearchParams(query).get('lang');
  return v === 'es' || v === 'en' ? v : null;
}

export function isComplete(answers) {
  return Boolean(answers.county && answers.registered && answers.party && answers.method && answers.polling);
}

// ---- Door Check report ----

/**
 * results: { [itemId]: 'yes' | 'no' | 'na' }, notes: { [itemId]: string }
 * meta: { place, county, ward, observer, when }  (`when` is a display string)
 */
export function buildDoorReport(meta, results, notes, checklist, lang = 'en') {
  const t = P(lang);
  const lines = [];
  const barriers = [];
  const unchecked = [];
  for (const group of checklist) {
    for (const item of group.items) {
      const r = results[item.id];
      const note = (notes[item.id] || '').trim();
      if (r === 'no') barriers.push(`- [${group.title}] ${item.text}: ${t.rNo}${note ? `. ${t.rNote}: ${note}` : ''}`);
      else if (!r || r === 'na') unchecked.push(`- [${group.title}] ${item.text}`);
    }
  }
  const total = checklist.reduce((n, g) => n + g.items.length, 0);
  const passed = checklist.reduce((n, g) => n + g.items.filter((i) => results[i.id] === 'yes').length, 0);

  lines.push(t.rTitle);
  lines.push(`${t.rPlace}: ${meta.place || t.rNotGiven}`);
  if (meta.ward) lines.push(`${t.rWard}: ${meta.ward}`);
  lines.push(`${t.rCounty}: ${meta.county || t.rNotGiven}`);
  lines.push(`${t.rObserved}: ${meta.when}`);
  if (meta.observer) lines.push(`${t.rBy}: ${meta.observer}`);
  lines.push('');
  lines.push(t.rSummary(passed, total, barriers.length, unchecked.length));
  lines.push('');
  lines.push(t.rBarriers);
  lines.push(barriers.length ? barriers.join('\n') : t.rNone);
  if (unchecked.length) {
    lines.push('');
    lines.push(t.rUnchecked);
    lines.push(unchecked.join('\n'));
  }
  lines.push('');
  lines.push(t.rRequest);
  lines.push('');
  lines.push(t.rFooter);
  return { text: lines.join('\n'), barriers: barriers.length, passed, total, unchecked: unchecked.length };
}

export function doorSubject(meta, lang = 'en') {
  return P(lang).rSubject(meta.place, meta.county);
}

// ---- Calendar (.ics) ----

/** Which deadlines matter for this route, in date order. */
export function routeDeadlines(route, answers, election) {
  const keys = new Set(route.stops.map((s) => s.deadlineKey).filter(Boolean));
  keys.add('emergency'); // everyone gets the emergency backup date
  if (route.method === 'mail') keys.add('returnMail'); else keys.add('electionDay');
  return election.deadlines.filter((d) => keys.has(d.key)).sort((a, b) => a.date.localeCompare(b.date));
}

const icsEscape = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Fold lines to 75 octets as RFC 5545 requires. */
function fold(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = []; let cur = ''; let curLen = 0; let limit = 75;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (curLen + n > limit) { out.push(cur); cur = ''; curLen = 0; limit = 74; }
    cur += ch; curLen += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const nextDay = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
};

/**
 * Build an iCalendar file of all-day reminders, each with an alert 3 days before.
 * stampISO: a UTC timestamp like 20261208T120000Z (passed in so tests are stable).
 */
export function buildICS(deadlines, election, data, { county, stampISO, lang = 'en' }) {
  const t = P(lang);
  const where = t.icsWhere(county);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ballot Route PA//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsEscape(t.icsCal(election.name))}`];
  for (const d of deadlines) {
    const date = d.date.replace(/-/g, '');
    const src = data.SOURCES[d.source];
    const summary = `${d.label}${d.time ? t.icsBy(d.time) : ''}`;
    const desc = [
      d.rule,
      d.projected ? t.icsProjected : '',
      t.icsSource(src.url),
      t.icsQuestions(where),
      t.icsMade,
    ].filter(Boolean).join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${election.id}-${d.key}@ballot-route-pa`,
      `DTSTAMP:${stampISO}`,
      `DTSTART;VALUE=DATE:${date}`,
      `DTEND;VALUE=DATE:${nextDay(d.date).replace(/-/g, '')}`,
      `SUMMARY:${icsEscape(summary)}`,
      `DESCRIPTION:${icsEscape(desc)}`,
      `URL:${src.url}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P3D', `DESCRIPTION:${icsEscape(t.icsAlarm(summary))}`, 'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
