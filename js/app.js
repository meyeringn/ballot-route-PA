// Ballot Route PA: DOM wiring. Logic lives in route.js, facts in data.js, words in i18n.js.
import * as baseData from './data.js';
import { localize } from './data-es.js';
import { UI, pickLang } from './i18n.js';
import {
  buildRoute, deadlineStatus, countdownText, formatDate, shortDate, encodePlan, decodePlan, langFromQuery, isComplete,
  buildDoorReport, doorSubject, routeDeadlines, buildICS, countyOffice,
} from './route.js';

const { COUNTIES, VERIFIED, DATES_VERIFIED, COUNTY_VERIFIED } = baseData;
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

// History can be blocked in sandboxed previews, so it fails quietly.
const nav = (url) => { try { history.pushState(null, '', url); } catch { /* sandboxed preview */ } };

// ---------- Language ----------
function startLang() {
  const fromLink = langFromQuery(location.search.slice(1));
  if (fromLink) return fromLink;
  const saved = store.get('brpa.lang', null);
  if (saved) return pickLang(saved);
  return (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
}
let lang = startLang();
let data = localize(baseData, lang);
const u = (k, ...args) => { const v = UI[lang][k]; return typeof v === 'function' ? v(...args) : v; };
const fd = (iso, opts = {}) => formatDate(iso, { ...opts, lang });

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
  $('#size-state').textContent = u('sizeState', UI[lang].sizeNames[size]);
  $('#btn-contrast').setAttribute('aria-pressed', String(contrast));
}
$('#btn-size').addEventListener('click', () => {
  const next = SIZES[(SIZES.indexOf(store.get('brpa.size', 'standard')) + 1) % SIZES.length];
  store.set('brpa.size', next);
  applyDisplay();
  announce(u('sizeAnnounce', UI[lang].sizeNames[next]));
});
$('#btn-contrast').addEventListener('click', () => {
  const next = !store.get('brpa.contrast', false);
  store.set('brpa.contrast', next);
  applyDisplay();
  announce(u('contrastAnnounce', next));
});

// ---------- Static text ----------
function applyLang() {
  document.documentElement.lang = lang;
  document.title = u('pageTitle');
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = u(n.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((n) => { n.setAttribute('aria-label', u(n.dataset.i18nAria)); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((n) => { n.setAttribute('placeholder', u(n.dataset.i18nPlaceholder)); });
  document.querySelectorAll('[data-i18n-date]').forEach((n) => { n.textContent = u(n.dataset.i18nDate, fd(n.dataset.i18nDate === 'routeFine' ? DATES_VERIFIED : VERIFIED, { weekday: false })); });
  document.querySelectorAll('[data-election-name]').forEach((n) => { n.textContent = data.ELECTION.name; });
  const b = $('#btn-lang');
  $('#lang-label').textContent = u('langButton');
  // The accessible name is the visible word ("Español" / "English"), so voice-control users can say it (WCAG 2.5.3).
  b.setAttribute('title', u('langButtonLabel'));
  b.setAttribute('lang', lang === 'en' ? 'es' : 'en');
  b.querySelector('.tool__globe').textContent = lang === 'en' ? 'ES' : 'EN';
  applyDisplay();
  renderBoard();
  renderOptions();
  renderDoor();
}

$('#btn-lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'es' : 'en';
  data = localize(baseData, lang);
  store.set('brpa.lang', lang);
  applyLang();
  // Re-render whatever is on screen in the new language.
  if (!$('#view-plan').hidden) renderStep();
  if (!$('#view-route').hidden) showRoute(false, { keepFocus: true });
  if (!$('#view-route').hidden && location.search) nav(`?${encodePlan(answers, lang)}#route`);
  announce(u('langAnnounce'));
});

// ---------- Views ----------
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
  if (view === 'plan') { nav('#plan'); startWizard(); }
  else if (view === 'door') { nav('#door'); show('door'); announce(u('doorTitle')); }
  else { nav(location.pathname); show('home'); announce(u('home')); }
}

// ---------- Home: departures board + options ----------
function chip(st) {
  return el('span', { class: `chip${st.passed ? ' chip--passed' : st.days <= 14 ? ' chip--soon' : ''}`, text: countdownText(st, lang) });
}

function renderBoard() {
  const E = data.ELECTION;
  $('#board-election').textContent = `${E.name}, ${fd(E.date, { weekday: false })}`;
  $('#board-note').textContent = E.deadlines.some((d) => d.projected) ? u('boardNote') : '';
  const rows = $('#board-rows');
  rows.replaceChildren();
  const today = todayISO();
  for (const d of E.deadlines) {
    const st = deadlineStatus(d.date, today, lang);
    rows.append(el('li', { class: `board__row${st.passed ? ' is-passed' : ''}` },
      el('span', { class: 'board__date' }, el('span', { class: 'board__day', text: shortDate(d.date, lang) }), d.time ? el('span', { class: 'board__time', text: d.time }) : null),
      el('span', { class: 'board__what' },
        el('span', { text: d.label }),
        el('a', { class: 'board__src', href: data.SOURCES[d.source].url, text: u('source'), 'aria-label': u('sourceFor', d.label) })),
      el('span', { class: 'board__status' },
        chip(st),
        d.projected ? el('span', { class: 'chip chip--projected', text: u('projected') }) : null),
    ));
  }
}

function renderOptions() {
  $('#option-grid').replaceChildren(...data.OPTIONS.map((o) => el('li', { class: 'option' },
    el('h3', { text: o.name }),
    el('p', { text: o.plain }),
    el('a', { href: data.SOURCES[o.source].url, text: u('officialDetails'), 'aria-label': u('officialDetailsFor', o.name) }),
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
  const Q = data.QUESTIONS;
  $('#progress').replaceChildren(...Q.map((q, i) => el('li', {
    class: `progress__stop${i < step ? ' is-done' : ''}${i === step ? ' is-current' : ''}`,
    'aria-current': i === step ? 'step' : undefined,
  }, el('span', { class: 'visually-hidden', text: u('questionN', i + 1, i < step ? 'done' : i === step ? 'current' : '') }))));
}

function renderStep() {
  const Q = data.QUESTIONS;
  const q = Q[step];
  renderProgress();
  $('#wizard-error').hidden = true;
  $('#btn-back').hidden = false;
  $('#btn-next').textContent = step === Q.length - 1 ? u('seeRoute') : u('next');

  const fs = el('fieldset', { class: 'question' },
    el('legend', {}, el('span', { class: 'question__count', text: u('stopOf', step + 1, Q.length) }), el('span', { class: 'question__text', text: q.legend })));
  if (q.hint) fs.append(el('p', { class: 'hint', id: `hint-${q.id}`, text: q.hint }));

  if (q.type === 'select') {
    const sel = el('select', { id: `q-${q.id}`, name: q.id, 'aria-describedby': q.hint ? `hint-${q.id}` : undefined },
      el('option', { value: '', text: u('chooseCounty') }),
      COUNTIES.map((c) => el('option', { value: c, text: lang === 'es' ? `Condado de ${c}` : `${c} County`, selected: answers[q.id] === c })));
    fs.append(el('label', { for: `q-${q.id}`, class: 'visually-hidden', text: u('countyLabel') }), sel);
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
  announce(`${u('stopOf', step + 1, Q.length)}. ${q.legend}`);
}

function readStep() {
  const q = data.QUESTIONS[step];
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
    err.textContent = data.QUESTIONS[step].type === 'select' ? u('errCounty') : u('errChoice');
    err.hidden = false;
    $('#question-slot input, #question-slot select')?.focus();
    return;
  }
  if (step < data.QUESTIONS.length - 1) { step += 1; renderStep(); focusLegend(); }
  else showRoute(true);
});
$('#btn-back').addEventListener('click', () => {
  readStep();
  if (step === 0) { go('home'); return; }
  step -= 1; renderStep(); focusLegend();
});

// ---------- Route ----------
function countyText(c) { return lang === 'es' ? `Condado de ${c}` : `${c} County`; }

function showRoute(push, { keepFocus = false } = {}) {
  const today = todayISO();
  const route = buildRoute(answers, data, today, lang);
  if (push) nav(`?${encodePlan(answers, lang)}#route`);
  $('#route-meta').replaceChildren(
    el('span', { class: 'pill pill--gold', text: u('goldLine') }),
    el('span', { class: 'pill', text: countyText(answers.county) }),
    el('span', { class: 'pill', text: route.method === 'mail' ? u('voteHome') : u('votePerson') }),
    el('span', { class: 'pill', text: u('stopsN', route.stops.length) }),
  );

  const line = $('#route-line');
  line.replaceChildren();
  route.stops.forEach((s, i) => {
    const dl = s.deadlineKey ? data.ELECTION.deadlines.find((d) => d.key === s.deadlineKey) : null;
    const st = dl ? deadlineStatus(dl.date, today, lang) : null;
    const head = el('div', { class: 'stop__head' },
      el('span', { class: 'stop__kind', text: s.line }),
      el('h2', { class: 'stop__title' }, el('span', { class: 'visually-hidden', text: u('stopN', i + 1) }), s.title));
    if (dl) {
      head.append(el('p', { class: 'stop__deadline' },
        el('span', { class: 'stop__by', text: u('by') }),
        el('strong', { text: `${fd(dl.date)}${dl.time ? `, ${dl.time}` : ''}` }),
        chip(st),
        dl.projected ? el('span', { class: 'chip chip--projected', text: u('projected') }) : null));
    }
    const items = el('ul', { class: 'stop__items' }, s.items.map((it) => el('li', { class: `item${it.tone ? ` item--${it.tone}` : ''}` },
      it.tone === 'warn' ? el('span', { class: 'item__flag', text: u('headsUp') }) : it.tone === 'tip' ? el('span', { class: 'item__flag', text: u('tip') }) : null,
      el('span', { text: it.text }),
      it.source ? el('span', { class: 'item__src' }, ' ', el('a', { href: data.SOURCES[it.source].url, text: UI[lang].links[it.source] || data.SOURCES[it.source].title })) : null)));
    line.append(el('li', { class: `stop${i === route.stops.length - 1 ? ' stop--last' : ''}` },
      el('span', { class: 'stop__dot', 'aria-hidden': 'true', text: String(i + 1) }),
      el('div', { class: 'stop__body' }, head, items)));
  });

  renderOffice(route.office, answers.county);

  show('route', { focus: false });
  if (!keepFocus) $('#route-title').focus({ preventScroll: true });
  announce(u('routeReady', route.stops.length));
}

// ---------- County election office ----------
function renderOffice(office, county) {
  const box = $('#route-office');
  if (!office) { box.hidden = true; box.replaceChildren(); return; }
  box.replaceChildren(
    el('h2', { id: 'office-title', class: 'office__title', text: u('officeTitle', county) }),
    el('p', { class: 'office__lede', text: u('officeLede') }),
    el('ul', { class: 'office__list' },
      el('li', {}, el('strong', { text: u('officePhone') }), el('a', { href: `tel:${office.tel}`, text: office.phone })),
      office.email ? el('li', {}, el('strong', { text: u('officeEmail') }), el('a', { href: `mailto:${office.email}`, text: office.email })) : null,
      el('li', {}, el('strong', { text: u('officeAddress') }), office.address),
      el('li', {}, el('a', { href: office.url, text: u('officeSite', county) }))),
    el('p', { class: 'fine', text: u('officeSource', fd(COUNTY_VERIFIED, { weekday: false })) }));
  box.hidden = false;
}

function doorOfficeLine(county) {
  const line = $('#door-office');
  const office = countyOffice(county, data);
  line.replaceChildren();
  if (!office) return;
  line.append(u('doorOffice'), el('a', { href: `tel:${office.tel}`, text: office.phone }),
    office.email ? ' · ' : '', office.email ? el('a', { href: `mailto:${office.email}`, text: office.email }) : '');
}

$('#btn-print').addEventListener('click', () => { try { window.print(); } catch { announce(u('printBlocked')); } });
$('#btn-edit').addEventListener('click', () => { nav('#plan'); startWizard(0); });
$('#btn-calendar').addEventListener('click', () => {
  const route = buildRoute(answers, data, todayISO(), lang);
  const ds = routeDeadlines(route, answers, data.ELECTION);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = buildICS(ds, data.ELECTION, data, { county: answers.county, stampISO: stamp, lang });
  try {
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `ballot-route-${data.ELECTION.id}.ics` });
    document.body.append(a); a.click(); a.remove();
    const t = $('#share-toast');
    t.textContent = u('calendarReady', ds.length);
    t.hidden = false;
    announce(t.textContent);
  } catch { announce(u('downloadsBlocked')); }
});
$('#btn-share').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}?${encodePlan(answers, lang)}#route`;
  const t = $('#share-toast');
  try {
    await navigator.clipboard.writeText(url);
    t.textContent = u('linkCopied');
  } catch {
    t.textContent = u('copyThis', url);
  }
  t.hidden = false;
});

// ---------- Door Check ----------
function renderDoor() {
  const sel = $('#d-county');
  const keep = sel.value || answers.county || '';
  sel.replaceChildren(el('option', { value: '', text: u('chooseACounty') }), ...COUNTIES.map((c) => el('option', { value: c, text: countyText(c) })));
  sel.value = keep;
  doorOfficeLine(sel.value);
  sel.onchange = () => doorOfficeLine(sel.value);

  // Keep what the volunteer already checked when the language changes.
  const prev = {};
  document.querySelectorAll('#door-groups input[type=radio]:checked').forEach((i) => { prev[i.name] = i.value; });
  const prevNotes = {};
  document.querySelectorAll('#door-groups textarea').forEach((t) => { prevNotes[t.id] = t.value; });

  $('#door-groups').replaceChildren(...data.DOOR_CHECK.map((g, gi) => el('fieldset', { class: 'card checkgroup' },
    el('legend', {}, el('span', { class: 'checkgroup__num', 'aria-hidden': 'true', text: String(gi + 1) }), g.title),
    g.items.map((it) => el('div', { class: 'check', role: 'group', 'aria-labelledby': `t-${it.id}` },
      el('p', { class: 'check__text', id: `t-${it.id}`, text: it.text }),
      el('div', { class: 'seg' }, [['yes', u('yes')], ['no', u('no')], ['na', u('na')]].map(([v, l]) => el('label', { class: `seg__opt seg__opt--${v}` },
        el('input', { type: 'radio', name: `c-${it.id}`, value: v, checked: prev[`c-${it.id}`] === v }), el('span', { text: l })))),
      el('details', { class: 'check__note', open: prevNotes[`n-${it.id}`] ? true : undefined },
        el('summary', { text: u('addNote') }),
        el('label', { for: `n-${it.id}`, class: 'visually-hidden', text: u('noteAbout', it.text) }),
        el('textarea', { id: `n-${it.id}`, rows: '2', placeholder: u('notePlaceholder') }, prevNotes[`n-${it.id}`] || '')),
    )),
  )));
}

$('#door-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const results = {}; const notes = {};
  for (const g of data.DOOR_CHECK) for (const it of g.items) {
    results[it.id] = f.querySelector(`input[name="c-${it.id}"]:checked`)?.value;
    notes[it.id] = $(`#n-${it.id}`).value;
  }
  const now = new Date();
  const meta = {
    place: f.place.value.trim(), county: f.county.value, ward: f.ward.value.trim(), observer: f.observer.value.trim(),
    when: now.toLocaleString(lang === 'es' ? 'es-US' : 'en-US', { dateStyle: 'long', timeStyle: 'short' }),
  };
  const rep = buildDoorReport(meta, results, notes, data.DOOR_CHECK, lang);
  $('#report-text').value = rep.text;
  $('#report-summary').textContent = u('reportSummary', rep.passed, rep.total, rep.barriers, rep.unchecked);
  const office = countyOffice(meta.county, data);
  $('#btn-email-report').href = `mailto:${office?.email || ''}?subject=${encodeURIComponent(doorSubject(meta, lang))}&body=${encodeURIComponent(rep.text)}`;
  const to = $('#report-to');
  to.replaceChildren(...(!office ? []
    : office.email ? [u('reportToEmail', meta.county, office.email)]
    : [u('reportToCall', meta.county, office.phone), ' ', el('a', { href: office.url, text: u('officeSiteInline', meta.county) }), '.']));
  to.hidden = !office;
  $('#btn-download-report').onclick = () => {
    const blob = new Blob([$('#report-text').value], { type: 'text/plain' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `door-check-${(meta.county || 'pa').toLowerCase()}-${todayISO()}.txt` });
    document.body.append(a); a.click(); a.remove();
  };
  $('#door-output').hidden = false;
  $('#report-title').focus();
  announce(u('reportReady', rep.barriers));
});
$('#btn-copy-report').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#report-text').value); announce(u('reportCopied')); $('#btn-copy-report').textContent = u('copied'); }
  catch { $('#report-text').select(); announce(u('selectAll')); }
});

// ---------- Boot ----------
function route() {
  const params = location.search.slice(1);
  const q = new URLSearchParams(params);
  if (location.hash === '#route' && params) {
    const decoded = decodePlan(params, data);
    if (isComplete(decoded)) { answers = decoded; store.set('brpa.answers', answers); showRoute(false); return; }
  }
  if (location.hash === '#plan') {
    // Another tool can open the planner with the county filled in: ?county=Philadelphia#plan
    const c = q.get('county');
    if (c && COUNTIES.includes(c)) { answers = { ...answers, county: c }; store.set('brpa.answers', answers); startWizard(1); return; }
    startWizard(); return;
  }
  if (location.hash === '#door') { show('door', { focus: false }); return; }
  show('home', { focus: false });
}

applyLang();
window.addEventListener('popstate', route);
route();
