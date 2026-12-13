// Ballot Route PA: pure logic. No DOM access, so every function here is unit-tested.

const MS_PER_DAY = 24 * 60 * 60 * 1000;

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

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];

/** "Tuesday, May 11, 2027" */
export function formatDate(iso, { weekday = true } = {}) {
  const [y, m, d] = ymd(iso);
  const day = new Date(Date.UTC(y, m, d)).getUTCDay();
  const core = `${MONTHS[m]} ${d}, ${y}`;
  return weekday ? `${DAYS[day]}, ${core}` : core;
}

/** "May 11" */
export function shortDate(iso) {
  const [, m, d] = ymd(iso);
  return `${MONTHS[m].slice(0, 3)} ${d}`;
}

/** Status of a deadline relative to today, for countdown chips. */
export function deadlineStatus(deadlineISO, todayISO) {
  const days = daysBetween(todayISO, deadlineISO);
  if (days < 0) return { days, passed: true, label: 'Passed' };
  if (days === 0) return { days, passed: false, label: 'Today' };
  if (days === 1) return { days, passed: false, label: 'Tomorrow' };
  return { days, passed: false, label: `${days} days` };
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
 */
/**
 * The county election office for a county name, or null.
 * Facts come from data.COUNTY_OFFICES (PA Department of State county contacts page).
 */
export function countyOffice(county, data) {
  return (county && data.COUNTY_OFFICES && data.COUNTY_OFFICES[county]) || null;
}

export function buildRoute(answers, data, todayISO) {
  const { ELECTION, SOURCES } = data;
  const reg = getDeadline(ELECTION, 'register');
  const apply = getDeadline(ELECTION, 'applyMail');
  const method = chooseMethod(answers);
  const alt = alternativeBallotFit(answers);
  const isPhilly = answers.county === 'Philadelphia';
  const county = answers.county ? `${answers.county} County` : 'your county';
  const office = countyOffice(answers.county, data);
  const callCounty = office ? `${county}'s election office at ${office.phone}` : `${county}'s election office`;
  const stops = [];

  // Stop 1: Registration
  const regItems = [];
  if (answers.registered === 'yes') {
    regItems.push({ text: 'Double-check that your registration is active and your address is current.', source: 'status' });
  } else {
    regItems.push({
      text: `Register online, by mail or in person by ${formatDate(reg.date)}.`,
      source: 'register',
      tone: deadlineStatus(reg.date, todayISO).days <= 30 ? 'warn' : undefined,
    });
    if (answers.registered === 'unsure') {
      regItems.push({ text: 'Not sure? Look yourself up first. It takes about a minute.', source: 'status' });
    }
  }
  if (answers.party === 'other') {
    regItems.push({
      text: 'Primaries are closed. Independent and third-party voters can vote on any ballot questions or special elections, but not in party races. Changing your party follows the same registration deadline.',
      source: 'upcoming',
    });
  } else if (answers.party === 'unsure') {
    regItems.push({ text: 'Your party is listed on your registration record.', source: 'status' });
  }
  stops.push({ id: 'register', title: 'Check your registration', line: 'Board here', deadlineKey: answers.registered === 'yes' ? undefined : 'register', items: regItems });

  // Stop 2: Choose how to vote
  const howItems = [];
  if (method === 'mail') {
    if (alt === 'likely') {
      howItems.push({
        text: 'You likely qualify for an alternative ballot. It is a paper ballot mailed to you because your polling place is not accessible. You have a right to it even if you could get inside.',
        source: 'alternativeBallot',
      });
      howItems.push({ text: 'Or use a regular mail-in ballot. Any voter can, with no reason needed.', source: 'mailBallot' });
    } else {
      howItems.push({ text: 'Vote by mail-in ballot. Any registered voter can, with no reason needed.', source: 'mailBallot' });
      if (alt === 'check') {
        howItems.push({ text: `If ${county} says your polling place is not accessible, you can use an alternative ballot instead.`, source: 'alternativeBallot', tone: 'tip' });
      }
    }
    if (answers.method === 'unsure') {
      howItems.unshift({ text: 'Based on your answers, voting from home may be the smoothest route. You can still choose to vote in person.', tone: 'tip' });
    }
  } else {
    howItems.push({ text: 'Find your polling place and check the route to the door before Election Day.', source: 'pollingPlace' });
    if (isPhilly) {
      howItems.push({ text: "In Philadelphia, check your polling place's accessibility codes.", source: 'ballotGap' });
    }
    if (alt === 'likely') {
      howItems.push({ text: 'Your county says your polling place is not accessible, so you can ask for an alternative ballot instead, or ask the county about an accessible location.', source: 'alternativeBallot', tone: 'warn' });
    } else if (alt === 'check') {
      howItems.push({ text: `Ask ${county} whether your polling place is accessible${office ? ` (call ${office.phone})` : ''}. If it isn't, you can get an alternative ballot.`, source: 'countyContacts' });
    }
    howItems.push({ text: "Watch a demo of your county's accessible voting machine so nothing surprises you.", source: 'votingDemos' });
  }
  stops.push({ id: 'choose', title: method === 'mail' ? 'Choose: vote from home' : 'Choose: vote in person', line: 'Transfer point', items: howItems });

  // Stop 3: Apply (mail routes) or Prepare (in-person routes)
  if (method === 'mail') {
    const applyItems = [
      {
        text: alt === 'likely'
          ? `Send the alternative ballot application to ${county} by ${apply.time} on ${formatDate(apply.date)}.`
          : `Apply online or on paper by ${apply.time} on ${formatDate(apply.date)}. Earlier is better.`,
        source: alt === 'likely' ? 'alternativeBallot' : 'applyMail',
        tone: deadlineStatus(apply.date, todayISO).days <= 21 ? 'warn' : undefined,
      },
    ];
    if (has(answers, 'print')) {
      applyItems.push({ text: 'After you apply, request an accessible remote ballot. You can mark it on screen with your own screen reader or assistive tech, then print it and return it.', source: 'remoteBallot' });
    }
    if (has(answers, 'facility')) {
      applyItems.push({ text: 'Care facility residents keep all the same voting rights. Staff have state guidance on helping residents vote.', source: 'careFacility' });
    }
    applyItems.push({ text: 'If you have a permanent disability, you can ask to join the permanent absentee list, so a ballot comes to you for every election that year.', source: 'accessibleVoting', tone: 'tip' });
    stops.push({ id: 'apply', title: 'Apply for your ballot', line: 'Express stop', deadlineKey: 'applyMail', items: applyItems });
  } else {
    const prepItems = [];
    if (has(answers, 'helper') || has(answers, 'print')) {
      prepItems.push({ text: "Bring a helper you choose, but not your employer, your union representative or the Judge of Elections. The first time, you'll sign a Declaration of Need of Assistance at the polls.", source: 'assistanceForm' });
    }
    if (has(answers, 'ride')) {
      prepItems.push({ text: 'Book your ride early. If you use paratransit, schedule it as soon as booking opens. Ask friends, neighbors or local groups about rides to the polls.', tone: 'tip' });
    }
    if (has(answers, 'entry')) {
      prepItems.push({ text: 'If the entrance gives you trouble on the day, ask poll workers for help and report it to the county. A Door Check report helps.', tone: 'tip' });
    }
    prepItems.push({ text: 'Every polling place must have at least one accessible voting system. Ask for it by name.', source: 'accessibleVoting' });
    stops.push({ id: 'prepare', title: 'Prepare for the polls', line: 'Local stop', items: prepItems });
  }

  // Stop 4: Vote / return
  const voteItems = [];
  if (method === 'mail') {
    voteItems.push({ text: `Return your ballot so the county receives it by 8 p.m. on ${formatDate(ELECTION.date)}. A postmark is not enough, so mail it early or drop it off in person.`, source: 'mailBallot', tone: 'warn' });
    if (has(answers, 'delivery')) {
      voteItems.push({ text: 'If your disability keeps you from delivering it, name someone in writing as your designated agent to drop it off.', source: 'designatedAgent' });
    }
  } else {
    voteItems.push({ text: `Vote on ${formatDate(ELECTION.date)}, between ${ELECTION.pollsOpen} and ${ELECTION.pollsClose}.`, source: 'pollingPlace' });
  }
  stops.push({ id: 'vote', title: method === 'mail' ? 'Return your ballot' : 'Vote on Election Day', line: 'Destination', deadlineKey: method === 'mail' ? 'returnMail' : 'electionDay', items: voteItems });

  // Stop 5: Backup plan
  const backupItems = [];
  if (has(answers, 'hospital')) {
    backupItems.push({ text: 'If you land in the hospital, you can still apply for an emergency absentee ballot until 8 p.m. on Election Day. Someone you authorize can pick it up and return it.', source: 'emergencyAbsentee', tone: 'warn' });
  } else {
    backupItems.push({ text: 'If a sudden illness, disability or hospital stay hits after the deadline, ask for an emergency absentee ballot. Applications are open until 8 p.m. on Election Day.', source: 'emergencyAbsentee' });
  }
  if (method === 'mail') {
    backupItems.push({ text: "Changed your mind? Bring your unvoted mail ballot and its envelope to your polling place to swap it for a regular ballot. If you don't have them, you can vote a provisional ballot.", source: 'applyMail' });
  } else if (alt !== 'no') {
    backupItems.push({ text: 'If an emergency comes up in the last week, you can apply for an emergency alternative ballot until 8 p.m. on Election Day.', source: 'alternativeBallot' });
  }
  backupItems.push({ text: `Something wrong? Call ${callCounty} or the state hotline, 1-877-VOTESPA.`, source: 'countyContacts' });
  stops.push({ id: 'backup', title: 'Your backup plan', line: 'Detour', items: backupItems });

  // Make sure every source key is real
  for (const s of stops) for (const it of s.items) {
    if (it.source && !SOURCES[it.source]) throw new Error(`Missing source: ${it.source}`);
  }

  return { method, alternative: alt, stops, office };
}

// ---- Share links (answers only, nothing personal) ----

const KEYS = ['county', 'registered', 'party', 'method', 'needs', 'polling', 'age65'];

export function encodePlan(answers) {
  const params = new URLSearchParams();
  for (const k of KEYS) {
    const v = answers[k];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) continue;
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
  const needs = (p.get('needs') || '').split('.').filter((n) => validNeeds.includes(n));
  out.needs = needs;
  out.age65 = p.get('age65') === 'true';
  return out;
}

export function isComplete(answers) {
  return Boolean(answers.county && answers.registered && answers.party && answers.method && answers.polling);
}

// ---- Door Check report ----

/**
 * results: { [itemId]: 'yes' | 'no' | 'na' }, notes: { [itemId]: string }
 * meta: { place, county, ward, observer, when }  (`when` is a display string)
 */
export function buildDoorReport(meta, results, notes, checklist) {
  const lines = [];
  const barriers = [];
  const unchecked = [];
  for (const group of checklist) {
    for (const item of group.items) {
      const r = results[item.id];
      const note = (notes[item.id] || '').trim();
      if (r === 'no') barriers.push(`- [${group.title}] ${item.text}: NO${note ? `. Note: ${note}` : ''}`);
      else if (!r || r === 'na') unchecked.push(`- [${group.title}] ${item.text}`);
    }
  }
  const total = checklist.reduce((n, g) => n + g.items.length, 0);
  const passed = checklist.reduce((n, g) => n + g.items.filter((i) => results[i.id] === 'yes').length, 0);

  lines.push('POLLING PLACE ACCESS REPORT');
  lines.push(`Polling place: ${meta.place || '(not given)'}`);
  if (meta.ward) lines.push(`Ward / division / precinct: ${meta.ward}`);
  lines.push(`County: ${meta.county || '(not given)'}`);
  lines.push(`Observed: ${meta.when}`);
  if (meta.observer) lines.push(`Reported by: ${meta.observer}`);
  lines.push('');
  lines.push(`Summary: ${passed} of ${total} checks passed, ${barriers.length} barrier${barriers.length === 1 ? '' : 's'} found, ${unchecked.length} not checked.`);
  lines.push('');
  lines.push('BARRIERS FOUND');
  lines.push(barriers.length ? barriers.join('\n') : '- None found.');
  if (unchecked.length) {
    lines.push('');
    lines.push('NOT CHECKED');
    lines.push(unchecked.join('\n'));
  }
  lines.push('');
  lines.push('Request: Please fix these barriers before the next election and let me know what will change. Under the Voting Accessibility for the Elderly and Handicapped Act, voters at polling places the county finds inaccessible may use an alternative ballot.');
  lines.push('');
  lines.push('Made with Ballot Route PA, a free community tool. This is an observation, not an official inspection.');
  return { text: lines.join('\n'), barriers: barriers.length, passed, total, unchecked: unchecked.length };
}

export function doorSubject(meta) {
  return `Polling place access report${meta.place ? `: ${meta.place}` : ''}${meta.county ? ` (${meta.county} County)` : ''}`;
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
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out = []; let cur = ''; let curLen = 0; let limit = 75;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (curLen + n > limit) { out.push(cur); cur = ''; curLen = 0; limit = 74; }
    cur += ch; curLen += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const nextDay = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + 1));
  return t.toISOString().slice(0, 10);
};

/**
 * Build an iCalendar file of all-day reminders, each with an alert 3 days before.
 * stampISO: a UTC timestamp like 20261208T120000Z (passed in so tests are stable).
 */
export function buildICS(deadlines, election, data, { county, stampISO }) {
  const where = county ? `${county} County` : 'Pennsylvania';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ballot Route PA//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsEscape(`Ballot route: ${election.name}`)}`];
  for (const d of deadlines) {
    const date = d.date.replace(/-/g, '');
    const src = data.SOURCES[d.source];
    const summary = `${d.label}${d.time ? ` (by ${d.time})` : ''}`;
    const desc = [
      d.rule,
      d.projected ? 'Projected from state rules. Confirm at vote.pa.gov when the official calendar is posted.' : '',
      `Official source: ${src.url}`,
      `Questions? Call your ${where} election office or 1-877-VOTESPA.`,
      'Made with Ballot Route PA.',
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
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P3D', `DESCRIPTION:${icsEscape(`In 3 days: ${summary}`)}`, 'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
