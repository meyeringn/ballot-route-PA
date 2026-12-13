// Ballot Route PA: DOM wiring. Logic lives in route.js and facts live in data.js.
import * as data from './data.js';
import {
  buildRoute, deadlineStatus, formatDate, shortDate, encodePlan, decodePlan, isComplete,
  buildDoorReport, doorSubject, routeDeadlines, buildICS, countyOffice,
} from './route.js';

const { ELECTION, SOURCES, QUESTIONS, OPTIONS, COUNTIES, DOOR_CHECK, VERIFIED, COUNTY_VERIFIED } = data;
const $ = (sel, root = document) => root.querySelector(sel);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null) n.append(kid);
  return n;
};
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ---------- Storage (safe: may be unavailable) ----------
const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off: fine */ } },
};

// ---------- Announcer ----------
const announce = (msg) => {
  const a = $('#announcer');
  a.textContent = '';
  setTimeout(() => { a.textContent = msg; }, 60);
};

// ---------- Display settings ----------
const SIZES = ['standard', 'large', 'largest'];
function applyDisplay() {
  const size = store.get('brpa.size', 'standard');
  const contrast = store.get('brpa.contrast', false);
  document.documentElement.dataset.size = size;
  document.documentElement.dataset.contrast = contrast ? 'high' : 'normal';
  $('#size-state').textContent = `Current size: ${size}`;
  $('#btn-contrast').setAttribute('aria-pressed', String(contrast));
}
$('#btn-size').addEventListener('click', () => {
  const next = SIZES[(SIZES.indexOf(store.get('brpa.size', 'standard')) + 1) % SIZES.length];
  store.set('brpa.size', next);
  applyDisplay();
  announce(`Text size: ${next}`);
});
$('#btn-contrast').addEventListener('click', () => {
  const next = !store.get('brpa.contrast', false);
  store.set('brpa.contrast', next);
  applyDisplay();
  announce(`High contrast ${next ? 'on' : 'off'}`);
});

// ---------- Views ----------
// History can be blocked in sandboxed previews, so it fails quietly.
const nav = (st, t, url) => { try { history.pushState(st, t, url); } catch { /* sandboxed preview */ } };
const VIEWS = ['home', 'plan', 'route', 'door'];
function show(view, { focus = true } = {}) {
  for (const v of VIEWS) $(`#view-${v}`).hidden = v !== view;
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  if (focus) {
    const target = $(`#view-${view} h1[tabindex], #view-${view} legend, #view-${view} h1`);
    (target || $('#main')).focus?.({ preventScroll: true });
  }
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-nav]');
  if (!a) return;
  e.preventDefault();
  go(a.dataset.nav);
});

function go(view) {
  if (view === 'plan') { nav(null, '', '#plan'); startWizard(); }
  else if (view === 'door') { nav(null, '', '#door'); show('door'); announce('Door Check'); }
  else { nav(null, '', location.pathname); show('home'); announce('Home'); }
}

// ---------- Home: departures board + options ----------
function renderBoard() {
  $('#board-election').textContent = `${ELECTION.name}, ${formatDate(ELECTION.date, { weekday: false })}`;
  const anyProjected = ELECTION.deadlines.some((d) => d.projected);
  $('#board-note').textContent = anyProjected
    ? 'Rows marked "Projected" follow the state’s standing rules. Pennsylvania hasn’t posted its official 2027 calendar yet.'
    : '';
  const rows = $('#board-rows');
  rows.replaceChildren();
  const today = todayISO();
  for (const d of ELECTION.deadlines) {
    const st = deadlineStatus(d.date, today);
    rows.append(el('li', { class: `board__row${st.passed ? ' is-passed' : ''}` },
      el('span', { class: 'board__date' }, el('span', { class: 'board__day', text: shortDate(d.date) }), d.time ? el('span', { class: 'board__time', text: d.time }) : null),
      el('span', { class: 'board__what' },
        el('span', { text: d.label }),
        el('a', { class: 'board__src', href: SOURCES[d.source].url, text: 'Source' , 'aria-label': `Source for ${d.label}` })),
      el('span', { class: 'board__status' },
        el('span', { class: `chip${st.passed ? ' chip--passed' : st.days <= 14 ? ' chip--soon' : ''}`, text: st.passed ? 'Passed' : `In ${st.label}` }),
        d.projected ? el('span', { class: 'chip chip--projected', text: 'Projected' }) : null),
    ));
  }
}

function renderOptions() {
  const grid = $('#option-grid');
  grid.replaceChildren(...OPTIONS.map((o) => el('li', { class: 'option' },
    el('h3', { text: o.name }),
    el('p', { text: o.plain }),
    el('a', { href: SOURCES[o.source].url, text: 'Official details', 'aria-label': `Official details: ${o.name}` }),
  )));
}

// ---------- Wizard ----------
let answers = store.get('brpa.answers', { needs: [], age65: false });
let step = 0;

function startWizard(atStep = 0) {
  step = atStep;
  renderStep();
  show('plan', { focus: false });
  focusLegend();
}

function focusLegend() {
  const lg = $('#question-slot legend');
  if (lg) { lg.setAttribute('tabindex', '-1'); lg.focus({ preventScroll: true }); }
}

function renderProgress() {
  const p = $('#progress');
  p.replaceChildren(...QUESTIONS.map((q, i) => el('li', {
    class: `progress__stop${i < step ? ' is-done' : ''}${i === step ? ' is-current' : ''}`,
    'aria-current': i === step ? 'step' : undefined,
  }, el('span', { class: 'visually-hidden', text: `Question ${i + 1}${i < step ? ', done' : i === step ? ', current' : ''}` }))));
}

function renderStep() {
  const q = QUESTIONS[step];
  renderProgress();
  $('#wizard-error').hidden = true;
  $('#btn-back').hidden = false;
  $('#btn-next').textContent = step === QUESTIONS.length - 1 ? 'See my route →' : 'Next stop →';

  const fs = el('fieldset', { class: 'question' },
    el('legend', {}, el('span', { class: 'question__count', text: `Stop ${step + 1} of ${QUESTIONS.length}` }), el('span', { class: 'question__text', text: q.legend })));
  if (q.hint) fs.append(el('p', { class: 'hint', id: `hint-${q.id}`, text: q.hint }));

  if (q.type === 'select') {
    const sel = el('select', { id: `q-${q.id}`, name: q.id, 'aria-describedby': q.hint ? `hint-${q.id}` : undefined },
      el('option', { value: '', text: 'Choose your county' }),
      COUNTIES.map((c) => el('option', { value: c, text: `${c} County`, selected: answers[q.id] === c })));
    fs.append(el('label', { for: `q-${q.id}`, class: 'visually-hidden', text: 'County' }), sel);
  } else {
    const list = el('div', { class: `choices${q.type === 'checkbox' ? ' choices--multi' : ''}` });
    for (const o of q.options) {
      const id = `q-${q.id}-${o.value}`;
      const checked = q.type === 'checkbox' ? (answers.needs || []).includes(o.value) : answers[q.id] === o.value;
      list.append(el('label', { class: 'choice', for: id },
        el('input', { type: q.type, id, name: q.id, value: o.value, checked }),
        el('span', { class: 'choice__mark', 'aria-hidden': 'true' }),
        el('span', { class: 'choice__label', text: o.label })));
    }
    fs.append(list);
    if (q.extra) {
      fs.append(el('label', { class: 'choice choice--extra', for: `q-${q.extra.id}` },
        el('input', { type: 'checkbox', id: `q-${q.extra.id}`, name: q.extra.id, checked: answers[q.extra.id] === true }),
        el('span', { class: 'choice__mark', 'aria-hidden': 'true' }),
        el('span', { class: 'choice__label', text: q.extra.label })));
    }
  }
  $('#question-slot').replaceChildren(fs);
  announce(`Stop ${step + 1} of ${QUESTIONS.length}. ${q.legend}`);
}

function readStep() {
  const q = QUESTIONS[step];
  const form = $('#wizard-form');
  if (q.type === 'select') answers[q.id] = form.elements[q.id].value || undefined;
  else if (q.type === 'checkbox') answers.needs = [...form.querySelectorAll(`input[name="${q.id}"]:checked`)].map((i) => i.value);
  else answers[q.id] = form.querySelector(`input[name="${q.id}"]:checked`)?.value;
  if (q.extra) answers[q.extra.id] = form.elements[q.extra.id].checked;
  store.set('brpa.answers', answers);
  if (q.type === 'checkbox') return true; // "none" is a valid answer
  return Boolean(answers[q.id]);
}

$('#wizard-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!readStep()) {
    const err = $('#wizard-error');
    err.textContent = QUESTIONS[step].type === 'select' ? 'Please choose your county to continue.' : 'Please choose one answer to continue.';
    err.hidden = false;
    $('#question-slot input, #question-slot select')?.focus();
    return;
  }
  if (step < QUESTIONS.length - 1) { step += 1; renderStep(); focusLegend(); }
  else showRoute(true);
});
$('#btn-back').addEventListener('click', () => {
  readStep();
  if (step === 0) { go('home'); return; }
  step -= 1; renderStep(); focusLegend();
});

// ---------- Route ----------
const METHOD_LABEL = { mail: 'Vote from home', person: 'Vote in person' };

function showRoute(push) {
  const today = todayISO();
  const route = buildRoute(answers, data, today);
  const q = encodePlan(answers);
  if (push) nav(null, '', `?${q}#route`);
  $('#route-meta').replaceChildren(
    el('span', { class: 'pill pill--gold', text: 'Gold Line' }),
    el('span', { class: 'pill', text: `${answers.county} County` }),
    el('span', { class: 'pill', text: METHOD_LABEL[route.method] }),
    el('span', { class: 'pill', text: `${route.stops.length} stops` }),
  );

  const line = $('#route-line');
  line.replaceChildren();
  route.stops.forEach((s, i) => {
    const dl = s.deadlineKey ? ELECTION.deadlines.find((d) => d.key === s.deadlineKey) : null;
    const st = dl ? deadlineStatus(dl.date, today) : null;
    const head = el('div', { class: 'stop__head' },
      el('span', { class: 'stop__kind', text: s.line }),
      el('h2', { class: 'stop__title' }, el('span', { class: 'visually-hidden', text: `Stop ${i + 1}: ` }), s.title));
    if (dl) {
      head.append(el('p', { class: 'stop__deadline' },
        el('span', { class: 'stop__by', text: 'By ' }),
        el('strong', { text: `${formatDate(dl.date)}${dl.time ? `, ${dl.time}` : ''}` }),
        el('span', { class: `chip${st.passed ? ' chip--passed' : st.days <= 14 ? ' chip--soon' : ''}`, text: st.passed ? 'Passed' : `In ${st.label}` }),
        dl.projected ? el('span', { class: 'chip chip--projected', text: 'Projected' }) : null));
    }
    const items = el('ul', { class: 'stop__items' }, s.items.map((it) => el('li', { class: `item${it.tone ? ` item--${it.tone}` : ''}` },
      it.tone === 'warn' ? el('span', { class: 'item__flag', text: 'Heads up: ' }) : it.tone === 'tip' ? el('span', { class: 'item__flag', text: 'Tip: ' }) : null,
      el('span', { text: it.text }),
      it.source ? el('span', { class: 'item__src' }, ' ', el('a', { href: SOURCES[it.source].url, text: linkText(it.source) })) : null)));
    line.append(el('li', { class: `stop${i === route.stops.length - 1 ? ' stop--last' : ''}`, style: `--i:${i}` },
      el('span', { class: 'stop__dot', 'aria-hidden': 'true', text: String(i + 1) }),
      el('div', { class: 'stop__body' }, head, items)));
  });

  renderOffice(route.office, answers.county);

  show('route', { focus: false });
  $('#route-title').focus({ preventScroll: true });
  announce(`Your route is ready: ${route.stops.length} stops.`);
}

// ---------- County election office ----------
function renderOffice(office, county) {
  const box = $('#route-office');
  if (!office) { box.hidden = true; box.replaceChildren(); return; }
  box.replaceChildren(
    el('h2', { id: 'office-title', class: 'office__title', text: `${county} County election office` }),
    el('p', { class: 'office__lede', text: 'They run your election. Call them with questions about your polling place, your ballot or an accommodation.' }),
    el('ul', { class: 'office__list' },
      el('li', {}, el('strong', { text: 'Phone: ' }), el('a', { href: `tel:${office.tel}`, text: office.phone })),
      office.email ? el('li', {}, el('strong', { text: 'Email: ' }), el('a', { href: `mailto:${office.email}`, text: office.email })) : null,
      el('li', {}, el('strong', { text: 'Address: ' }), office.address),
      el('li', {}, el('a', { href: office.url, text: `${county} County election website` }))),
    el('p', { class: 'fine', text: `From the Pennsylvania Department of State's county contacts list, checked ${new Date(`${COUNTY_VERIFIED}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. Offices can change, so confirm on the county website.` }));
  box.hidden = false;
}

function doorOfficeLine(county) {
  const line = $('#door-office');
  const office = countyOffice(county, data);
  line.replaceChildren();
  if (!office) return;
  line.append('Election office: ', el('a', { href: `tel:${office.tel}`, text: office.phone }),
    office.email ? ' · ' : '', office.email ? el('a', { href: `mailto:${office.email}`, text: office.email }) : '');
}

function linkText(key) {
  const map = {
    status: 'Check your status', register: 'Register', mailBallot: 'Mail ballot rules', applyMail: 'Apply for a mail ballot',
    alternativeBallot: 'Alternative ballot', remoteBallot: 'Accessible remote ballot', emergencyAbsentee: 'Emergency absentee ballot',
    designatedAgent: 'Designated agent form (PDF)', assistanceForm: 'Assistance form (PDF)', careFacility: 'Care facility fact sheet (PDF)',
    votingDemos: 'Voting machine demos', pollingPlace: 'Find your polling place', countyContacts: 'County contacts',
    upcoming: 'State election calendar', accessibleVoting: 'Accessible voting', ballotGap: 'BallotGap PHL', futureDates: 'Election dates',
  };
  return map[key] || SOURCES[key].title;
}

$('#btn-print').addEventListener('click', () => { try { window.print(); } catch { announce('Printing is blocked here. Use your browser menu to print.'); } });
$('#btn-edit').addEventListener('click', () => { nav(null, '', '#plan'); startWizard(0); });
$('#btn-calendar').addEventListener('click', () => {
  const route = buildRoute(answers, data, todayISO());
  const ds = routeDeadlines(route, answers, ELECTION);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = buildICS(ds, ELECTION, data, { county: answers.county, stampISO: stamp });
  try {
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `ballot-route-${ELECTION.id}.ics` });
    document.body.append(a); a.click(); a.remove();
    const t = $('#share-toast');
    t.textContent = `Calendar file ready: ${ds.length} reminders, each with an alert 3 days before. Open it to add them to your phone or email calendar.`;
    t.hidden = false;
    announce(t.textContent);
  } catch { announce('Downloads are blocked here. Try again on the live site.'); }
});
$('#btn-share').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}?${encodePlan(answers)}#route`;
  const t = $('#share-toast');
  try {
    await navigator.clipboard.writeText(url);
    t.textContent = 'Link copied. It holds only your answers, never your name or address.';
  } catch {
    t.textContent = `Copy this link: ${url}`;
  }
  t.hidden = false;
});

// ---------- Door Check ----------
function renderDoor() {
  const sel = $('#d-county');
  sel.replaceChildren(el('option', { value: '', text: 'Choose a county' }), ...COUNTIES.map((c) => el('option', { value: c, text: `${c} County` })));
  if (answers.county) sel.value = answers.county;
  doorOfficeLine(sel.value);
  sel.onchange = () => doorOfficeLine(sel.value);

  const wrap = $('#door-groups');
  wrap.replaceChildren(...DOOR_CHECK.map((g, gi) => el('fieldset', { class: 'card checkgroup' },
    el('legend', {}, el('span', { class: 'checkgroup__num', 'aria-hidden': 'true', text: String(gi + 1) }), g.title),
    g.items.map((it) => el('div', { class: 'check', role: 'group', 'aria-labelledby': `t-${it.id}` },
      el('p', { class: 'check__text', id: `t-${it.id}`, text: it.text }),
      el('div', { class: 'seg' }, [['yes', 'Yes'], ['no', 'No'], ['na', "Couldn't check"]].map(([v, l]) => el('label', { class: `seg__opt seg__opt--${v}` },
        el('input', { type: 'radio', name: `c-${it.id}`, value: v }), el('span', { text: l })))),
      el('details', { class: 'check__note' },
        el('summary', { text: 'Add a note' }),
        el('label', { for: `n-${it.id}`, class: 'visually-hidden', text: `Note about: ${it.text}` }),
        el('textarea', { id: `n-${it.id}`, rows: '2', placeholder: 'What did you see? Include the time.' })),
    )),
  )));
}

$('#door-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const results = {}; const notes = {};
  for (const g of DOOR_CHECK) for (const it of g.items) {
    results[it.id] = f.querySelector(`input[name="c-${it.id}"]:checked`)?.value;
    notes[it.id] = $(`#n-${it.id}`).value;
  }
  const now = new Date();
  const meta = {
    place: f.place.value.trim(), county: f.county.value, ward: f.ward.value.trim(), observer: f.observer.value.trim(),
    when: now.toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' }),
  };
  const rep = buildDoorReport(meta, results, notes, DOOR_CHECK);
  $('#report-text').value = rep.text;
  $('#report-summary').textContent = `${rep.passed} of ${rep.total} checks passed · ${rep.barriers} barrier${rep.barriers === 1 ? '' : 's'} found · ${rep.unchecked} not checked`;
  const subject = doorSubject(meta);
  const office = countyOffice(meta.county, data);
  $('#btn-email-report').href = `mailto:${office?.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(rep.text)}`;
  $('#report-to').replaceChildren(...(office
    ? (office.email
      ? [`"Open in email" addresses it to the ${meta.county} County election office, ${office.email}.`]
      : [`${meta.county} County doesn't list an office email. Call ${office.phone} or use the contact options on the `, el('a', { href: office.url, text: `${meta.county} County election website` }), '.'])
    : ['Find your county board\'s contact details on the ', el('a', { href: SOURCES.countyContacts.url, text: "state's county contacts page" }), '.']));
  if (meta.county === 'Philadelphia') {
    $('#report-to').append(' You can also compare against the city\'s published codes in ', el('a', { href: SOURCES.ballotGap.url, text: 'BallotGap PHL' }), '.');
  }
  $('#btn-download-report').onclick = () => {
    const blob = new Blob([$('#report-text').value], { type: 'text/plain' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `door-check-${(meta.county || 'pa').toLowerCase()}-${todayISO()}.txt` });
    document.body.append(a); a.click(); a.remove();
  };
  const out = $('#door-output');
  out.hidden = false;
  $('#report-title').focus();
  announce(`Report ready. ${rep.barriers} barriers found.`);
});
$('#btn-copy-report').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#report-text').value); announce('Report copied'); $('#btn-copy-report').textContent = 'Copied ✓'; }
  catch { $('#report-text').select(); announce('Select all and copy the report text'); }
});

// ---------- Boot ----------
function route() {
  const params = location.search.slice(1);
  if (location.hash === '#route' && params) {
    const decoded = decodePlan(params, data);
    if (isComplete(decoded)) { answers = decoded; store.set('brpa.answers', answers); showRoute(false); return; }
  }
  if (location.hash === '#plan') { startWizard(); return; }
  if (location.hash === '#door') { show('door', { focus: false }); return; }
  show('home', { focus: false });
}

document.querySelectorAll('[data-verified]').forEach((n) => { n.textContent = formatDate(VERIFIED, { weekday: false }); });
document.querySelectorAll('[data-election-name]').forEach((n) => { n.textContent = ELECTION.name; });
applyDisplay();
renderBoard();
renderOptions();
renderDoor();
window.addEventListener('popstate', route);
route();
