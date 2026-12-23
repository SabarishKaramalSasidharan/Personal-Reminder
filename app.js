'use strict';

/* ============================================================
   Ellie — a personal date tracker (PWA, no backend)
   Data lives in localStorage on the device.
============================================================ */

const STORE_KEY = 'milestones.v1';

/* SF-Symbol-style glyphs (use currentColor; badge sets color to white) */
const ICONS = {
  baby: '<g fill="currentColor"><ellipse cx="12" cy="7" rx="4.3" ry="3.3" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="7.3" y="10.3" width="9.4" height="4.2" rx="2.1"/><ellipse cx="12" cy="17.3" rx="2.3" ry="2.9"/></g>',
  anniversary: '<path fill="currentColor" d="M12 21s-7.4-4.6-9.7-9C.6 8.3 2.6 4.5 6.4 4.5c2 0 3.3 1.1 4.6 2.8 1.3-1.7 2.6-2.8 4.6-2.8 3.8 0 5.8 3.8 4.1 7.5C17.4 16.4 12 21 12 21z"/>',
  cat: '<g fill="currentColor"><ellipse cx="7" cy="10" rx="1.7" ry="2.2"/><ellipse cx="12" cy="8" rx="1.8" ry="2.4"/><ellipse cx="17" cy="10" rx="1.7" ry="2.2"/><path d="M12 12c-2.6 0-4.7 2-4.7 4.3 0 1.7 1.4 2.6 2.8 2.6.9 0 1.3-.4 1.9-.4s1 .4 1.9.4c1.4 0 2.8-.9 2.8-2.6C16.7 14 14.6 12 12 12z"/></g>',
  family: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.6 19c0-3 2.4-5 5.4-5s5.4 2 5.4 5"/><circle cx="16.6" cy="8.6" r="2.3"/><path d="M15.2 14.1c2.6-.4 5.2 1.5 5.2 4.9"/></g>',
  other: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5.5" width="16" height="15" rx="3.2"/><path d="M4 9.6h16M8 3.6v3.8M16 3.6v3.8"/></g><g fill="currentColor"><circle cx="8.5" cy="13.5" r="1"/><circle cx="12" cy="13.5" r="1"/><circle cx="15.5" cy="13.5" r="1"/></g>',
};

/* Ellie — the app mascot (shares the app name) (an elephant: "never forgets"). Flat SVG, theme-adaptive via CSS vars. */
const MASCOT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true">
  <ellipse cx="60" cy="114" rx="32" ry="4" fill="#000" opacity="0.08"/>
  <path d="M87 98c7 1 10-4 9-9" fill="none" stroke="var(--mascot-dark)" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="60" cy="92" rx="29" ry="21" fill="var(--mascot)"/>
  <ellipse cx="60" cy="98" rx="17" ry="12" fill="var(--mascot-light)"/>
  <ellipse cx="45" cy="109" rx="10" ry="6" fill="var(--mascot)"/>
  <ellipse cx="75" cy="109" rx="10" ry="6" fill="var(--mascot)"/>
  <g fill="var(--mascot-light)">
    <circle cx="41" cy="111" r="1.7"/><circle cx="45" cy="112" r="1.7"/><circle cx="49" cy="111" r="1.7"/>
    <circle cx="71" cy="111" r="1.7"/><circle cx="75" cy="112" r="1.7"/><circle cx="79" cy="111" r="1.7"/>
  </g>
  <ellipse cx="25" cy="50" rx="19" ry="21" fill="var(--mascot-dark)" transform="rotate(-12 25 50)"/>
  <ellipse cx="95" cy="50" rx="19" ry="21" fill="var(--mascot-dark)" transform="rotate(12 95 50)"/>
  <ellipse cx="26" cy="51" rx="12" ry="14" fill="#ffb3c4" transform="rotate(-12 26 51)"/>
  <ellipse cx="94" cy="51" rx="12" ry="14" fill="#ffb3c4" transform="rotate(12 94 51)"/>
  <circle cx="60" cy="48" r="27" fill="var(--mascot)"/>
  <ellipse cx="49" cy="33" rx="10" ry="5.5" fill="var(--mascot-light)" transform="rotate(-20 49 33)"/>
  <path d="M57 22c-1-5 2-8 5-7-2 2-1 4 0 6 1-4 5-5 7-3-3 1-4 3-4 5" fill="var(--mascot-dark)"/>
  <path d="M60 60c0 9 1 16 7 20s13 1 14-5" fill="none" stroke="var(--mascot-dark)" stroke-width="13.5" stroke-linecap="round"/>
  <path d="M60 60c0 9 1 16 7 20s13 1 14-5" fill="none" stroke="var(--mascot)" stroke-width="10" stroke-linecap="round"/>
  <g stroke="var(--mascot-dark)" stroke-width="1.6" stroke-linecap="round" fill="none">
    <path d="M56.5 67h7"/><path d="M58 73.5l6-1.5"/>
  </g>
  <ellipse cx="48" cy="46" rx="7" ry="8.5" fill="#fff"/>
  <ellipse cx="72" cy="46" rx="7" ry="8.5" fill="#fff"/>
  <ellipse cx="49" cy="48" rx="4" ry="5" fill="#17323c"/>
  <ellipse cx="71" cy="48" rx="4" ry="5" fill="#17323c"/>
  <circle cx="50.6" cy="45.6" r="1.7" fill="#fff"/>
  <circle cx="72.6" cy="45.6" r="1.7" fill="#fff"/>
  <path d="M42 35q6-4 11-1M67 34q5-3 11 1" fill="none" stroke="var(--mascot-dark)" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="38" cy="58" rx="5" ry="3.2" fill="#ff9bb0"/>
  <ellipse cx="82" cy="58" rx="5" ry="3.2" fill="#ff9bb0"/>
  <path d="M45 64q4 4 8 1" fill="none" stroke="#17323c" stroke-width="2" stroke-linecap="round"/>
</svg>`;

/* App logo mark — elephant formed by cuts in a rounded square. Uses currentColor. */
const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">
  <mask id="logoCut">
    <rect width="100" height="100" fill="#fff"/>
    <path d="M51 0V47H17V79H31V100M68 100V63" fill="none" stroke="#000" stroke-width="2.6"/>
    <circle cx="19" cy="31" r="1.9" fill="#000"/>
  </mask>
  <rect x="6" y="6" width="88" height="88" rx="10" fill="currentColor" mask="url(#logoCut)"/>
</svg>`;

const CATEGORIES = [
  { id: 'baby',        label: 'Baby',        accent: 'var(--baby)',        defaultMode: 'age' },
  { id: 'anniversary', label: 'Anniversary', accent: 'var(--anniversary)', defaultMode: 'anniversary' },
  { id: 'cat',         label: 'Pets',        accent: 'var(--cat)',         defaultMode: 'recurring' },
  { id: 'family',      label: 'Family',      accent: 'var(--family)',      defaultMode: 'age' },
  { id: 'other',       label: 'Other',       accent: 'var(--other)',       defaultMode: 'countdown' },
];

const MODES = [
  { id: 'age',         label: 'Exact age',     hint: 'Years, months and days since a birth date — plus a countdown to the next birthday.' },
  { id: 'anniversary', label: 'Anniversary',   hint: 'How many years since the date, and how long until the next anniversary.' },
  { id: 'recurring',   label: 'Recurring due', hint: 'Track when it was last done and how often it repeats. Shows when the next one is due.' },
  { id: 'countdown',   label: 'Countdown',     hint: 'A one-off date in the future — counts down the days.' },
  { id: 'elapsed',     label: 'Time since',    hint: 'A one-off date in the past — counts how long ago it was.' },
];

const catById = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[4];
const iconFor = id => ICONS[id] || ICONS.other;

/* ---------------- Date helpers (local, calendar-aware) ---------------- */

const DAY = 86400000;

function today() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

function parseDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [year, month, day] = str.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return year > 0 && date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function diffYMD(from, to) {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let anchor = addInterval(from, years * 12 + months, 'months');
  if (anchor > to) {
    months -= 1;
    anchor = addInterval(from, years * 12 + months, 'months');
  }
  if (months < 0) { years -= 1; months += 12; }
  return { years, months, days: daysBetween(anchor, to) };
}

function daysBetween(a, b) { return Math.round((b - a) / DAY); }

function addInterval(date, num, unit) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (unit === 'days')  { d.setDate(d.getDate() + num); return d; }
  if (unit === 'weeks') { d.setDate(d.getDate() + num * 7); return d; }
  const monthsToAdd = unit === 'years' ? num * 12 : num;
  const targetMonth = d.getMonth() + monthsToAdd;
  const targetYear = d.getFullYear() + Math.floor(targetMonth / 12);
  const normMonth = ((targetMonth % 12) + 12) % 12;
  const clampedDay = Math.min(d.getDate(), daysInMonth(targetYear, normMonth));
  return new Date(targetYear, normMonth, clampedDay);
}

function nextAnnual(anchor) {
  const t = today();
  const make = y => new Date(y, anchor.getMonth(), Math.min(anchor.getDate(), daysInMonth(y, anchor.getMonth())));
  let occ = make(t.getFullYear());
  if (occ < t) occ = make(t.getFullYear() + 1);
  return occ;
}

/* ---------------- Formatting ---------------- */

const fmtDate = d => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

function fmtYMD({ years, months, days }, max = 3) {
  const parts = [];
  if (years) parts.push(years + 'y');
  if (months) parts.push(months + 'mo');
  if (days) parts.push(days + 'd');
  if (!parts.length) return 'today';
  return parts.slice(0, max).join(' ');
}

function fmtSpan(from, to) {
  const d = daysBetween(from, to);
  if (d === 0) return 'today';
  if (Math.abs(d) < 31) return Math.abs(d) + (Math.abs(d) === 1 ? ' day' : ' days');
  const ymd = to >= from ? diffYMD(from, to) : diffYMD(to, from);
  return fmtYMD(ymd, 2);
}

/* ---------------- Compute display model ---------------- */

function computeView(entry) {
  const cat = catById(entry.category);
  const anchor = parseDate(entry.date);
  const t = today();
  const view = {
    accent: cat.accent, icon: iconFor(entry.category), title: entry.title,
    sub: '', nextDate: null, valueMain: '', valueLabel: '', state: 'normal', sortKey: Infinity,
  };
  if (!anchor) { view.valueMain = '—'; return view; }

  switch (entry.mode) {
    case 'age': {
      const next = nextAnnual(anchor);
      const untilBday = daysBetween(t, next);
      view.valueMain = fmtYMD(diffYMD(anchor, t), 3);
      view.valueLabel = 'old';
      view.sub = `Birthday · ${fmtDate(next)}`;
      view.nextDate = next;
      view.sortKey = untilBday;
      if (untilBday <= 14) view.state = 'soon';
      break;
    }
    case 'anniversary': {
      const next = nextAnnual(anchor);
      const until = daysBetween(t, next);
      const yrs = diffYMD(anchor, t).years;
      view.valueMain = yrs + (yrs === 1 ? ' yr' : ' yrs');
      view.valueLabel = 'so far';
      view.sub = `Anniversary · ${fmtDate(next)}`;
      view.nextDate = next;
      view.sortKey = until;
      if (until <= 14) view.state = 'soon';
      break;
    }
    case 'recurring': {
      const num = Math.max(1, Number(entry.intervalNum) || 1);
      const unit = entry.intervalUnit || 'months';
      const due = addInterval(anchor, num, unit);
      const untilDue = daysBetween(t, due);
      view.sortKey = untilDue;
      view.sub = `Due ${fmtDate(due)}`;
      view.nextDate = due;
      if (untilDue < 0) { view.state = 'due'; view.valueMain = fmtSpan(due, t) + ' late'; view.valueLabel = 'overdue'; }
      else if (untilDue === 0) { view.state = 'due'; view.valueMain = 'today'; view.valueLabel = 'due now'; }
      else { if (untilDue <= 14) view.state = 'soon'; view.valueMain = 'in ' + fmtSpan(t, due); view.valueLabel = 'next due'; }
      break;
    }
    case 'countdown': {
      const until = daysBetween(t, anchor);
      view.sortKey = until;
      view.sub = fmtDate(anchor);
      view.nextDate = anchor;
      if (until < 0) { view.valueMain = fmtSpan(anchor, t) + ' ago'; view.valueLabel = 'passed'; }
      else if (until === 0) { view.state = 'due'; view.valueMain = 'today'; view.valueLabel = "it's here"; }
      else { if (until <= 14) view.state = 'soon'; view.valueMain = 'in ' + fmtSpan(t, anchor); view.valueLabel = 'to go'; }
      break;
    }
    case 'elapsed':
    default: {
      const since = daysBetween(anchor, t);
      view.sortKey = -since;
      view.sub = fmtDate(anchor);
      view.valueMain = since <= 0 ? 'today' : fmtSpan(anchor, t);
      view.valueLabel = 'ago';
      break;
    }
  }
  return view;
}

/* ---------------- Storage and state ---------------- */

const SETTINGS_KEY = 'milestones.settings';
const THEMES = ['auto', 'light', 'dark'];
const UNITS = ['days', 'weeks', 'months', 'years'];
const $ = selector => document.querySelector(selector);
const { isRecord: isVaccination, normalizeRecord: normalizeVaccination } = window.EllieVaccinations;

function readStorage(key, fallback) {
  try {
    const result = localStorage.getItem(key);
    return result === null ? fallback : JSON.parse(result);
  } catch {
    showStorageWarning('Ellie couldn’t read saved data on this device. A backup can help you recover your milestones.');
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showStorageWarning('Ellie couldn’t save to this device. Check your browser storage and try again.');
    return false;
  }
}

function showStorageWarning(message) {
  $('#storageWarning').textContent = message;
  $('#storageWarning').hidden = false;
}

function deviceItems() {
  const items = readStorage(STORE_KEY, []);
  return Array.isArray(items) ? items : [];
}

function describeRecords(milestoneCount, vaccinationCount) {
  const milestones = `${milestoneCount} milestone${milestoneCount === 1 ? '' : 's'}`;
  if (!vaccinationCount) return milestones;
  const vaccinations = `${vaccinationCount} vaccination record${vaccinationCount === 1 ? '' : 's'}`;
  return milestoneCount ? `${milestones} and ${vaccinations}` : vaccinations;
}

function describeItems(items) {
  const vaccinations = items.filter(isVaccination).length;
  return describeRecords(items.length - vaccinations, vaccinations);
}

const state = {
  items: deviceItems(), settings: readStorage(SETTINGS_KEY, {}) || {},
  filter: 'all', search: '', view: 'home', editingId: null, category: 'baby',
  featuredId: null,
};
let sync = null;

function updateItems(transform) {
  if (sync?.signedIn) return sync.updateItems(transform);
  const items = transform(deviceItems());
  if (!writeStorage(STORE_KEY, items)) return false;
  state.items = items;
  return true;
}

function updateSettings(changes) {
  const next = { ...state.settings, ...changes };
  if (!writeStorage(SETTINGS_KEY, next)) return false;
  state.settings = next;
  return true;
}

const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const theme = state.settings.theme;
  const root = document.documentElement;
  if (theme === 'dark' || theme === 'light') root.dataset.theme = theme;
  else delete root.dataset.theme;
  const dark = theme === 'dark' || (theme !== 'light' && prefersDark.matches);
  $('#themeColorMeta').content = dark ? '#181e19' : '#f7f6f0';
}
prefersDark.addEventListener('change', applyTheme);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

let toastTimer;
function announce(message) {
  $('#toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 4200);
}

/* ---------------- Dashboard and milestone list ---------------- */

function renderHero() {
  $('#heroSub').hidden = state.view === 'vaccinations';
  $('#importVaccinationsBtn').hidden = state.view !== 'vaccinations';
  if (state.view === 'home') {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const name = typeof state.settings.name === 'string' ? state.settings.name.trim() : '';
    $('#heroTitle').textContent = name ? `${greeting}, ${name}` : greeting;
    $('#heroSub').textContent = today().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  } else if (state.view === 'vaccinations') {
    $('#heroTitle').textContent = 'Vaccinations';
    $('#heroSub').textContent = '';
  } else {
    $('#heroTitle').textContent = 'Milestones';
    $('#heroSub').textContent = `${state.items.filter(item => !isVaccination(item)).length} saved`;
  }
}

function categoryColors(element, category) {
  element.style.setProperty('--category-ink', category.accent);
  element.style.setProperty('--category-bg', category.accent.replace(')', '-bg)'));
}

function makeCard(it, view) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.entry = it.id;
  categoryColors(card, catById(it.category));

  const status = view.state !== 'normal'
    ? `<span class="badge badge--${view.state}">${view.state === 'due' ? 'Due' : 'Soon'}</span>`
    : '';
  card.innerHTML = `
    <span class="icon-badge" aria-hidden="true"><svg viewBox="0 0 24 24">${view.icon}</svg></span>
    <span class="card__body">
      <span class="card__title">${escapeHtml(it.title)}</span>
      <span class="card__sub">${escapeHtml(view.sub)}</span>
    </span>
    <span class="card__trail">
      ${status}
      <span class="card__value card__value--${view.state}">
        <span class="card__value-main">${escapeHtml(view.valueMain)}</span>
        <span class="card__value-label">${escapeHtml(view.valueLabel)}</span>
      </span>
    </span>
    <span class="chevron" aria-hidden="true"><svg viewBox="0 0 9 14"><path d="m2 2 5 5-5 5"/></svg></span>`;
  card.addEventListener('click', () => openSheet(it.id));
  return card;
}

function renderFeature(feature) {
  const button = $('#featuredMilestone');
  button.hidden = !feature;
  state.featuredId = feature?.it.id ?? null;
  if (!feature) return;
  const { it, view } = feature;
  const date = view.nextDate;
  const timing = view.sortKey === 0 ? 'Today'
    : view.sortKey < 0 ? `${fmtSpan(date, today())} overdue`
    : `In ${view.sortKey} ${view.sortKey === 1 ? 'day' : 'days'}`;
  const label = view.sortKey < 0 ? 'Overdue' : view.sortKey === 0 ? 'Happening today' : 'Next milestone';
  const detail = {
    age: `Birthday · ${view.valueMain} old now`,
    anniversary: `Anniversary · ${view.valueMain} so far`,
    recurring: `${catById(it.category).label} · Repeating reminder`,
    countdown: catById(it.category).label,
  }[it.mode] || '';
  button.innerHTML = `
    <span class="feature__copy">
      <span class="feature__label">${label}</span>
      <span class="feature__title">${escapeHtml(it.title)}</span>
      <span class="feature__detail">${escapeHtml(detail)}</span>
      <span class="feature__timing">${escapeHtml(timing)}
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4"/></svg>
      </span>
    </span>
    <span class="ticket" aria-label="${escapeHtml(fmtDate(date))}">
      <span class="ticket__month">${escapeHtml(date.toLocaleDateString(undefined, { month: 'short' }))}</span>
      <span class="ticket__day">${date.getDate()}</span>
      <span class="ticket__weekday">${escapeHtml(date.toLocaleDateString(undefined, { weekday: 'short' }))}</span>
    </span>`;
}

function renderHome() {
  const entries = state.items.filter(it => !isVaccination(it)).map(it => ({ it, view: computeView(it) }))
    .sort((a, b) => a.view.sortKey - b.view.sortKey);
  const attention = entries.filter(({ view }) => view.state === 'due' || view.state === 'soon');
  const upcoming = entries.filter(({ view }) => view.nextDate && view.sortKey >= 0);
  const feature = attention.find(({ view }) => view.state === 'due') || upcoming[0];
  const additional = upcoming.filter(entry => entry !== feature && entry.view.state === 'normal').slice(0, 2);
  const urgent = attention.filter(entry => entry !== feature);
  $('#homeEmpty').hidden = entries.length > 0;
  $('#overviewSection').hidden = entries.length === 0;
  renderFeature(feature);

  $('#attentionSection').hidden = urgent.length === 0;
  $('#attentionCount').textContent = urgent.length;
  $('#attentionList').replaceChildren(...urgent.map(({ it, view }) => makeCard(it, view)));
  $('#upnextSection').hidden = additional.length === 0;
  $('#upnextTitle').textContent = feature && feature.view.sortKey < 0 ? 'Coming up' : 'Also coming up';
  $('#upnextList').replaceChildren(...additional.map(({ it, view }) => makeCard(it, view)));

  const stats = [
    [entries.length, 'Milestones saved'],
    [upcoming.filter(({ view }) => view.sortKey <= 31).length, 'Next 31 days'],
  ];
  // Keep the children’s ages and anniversaries visible alongside the upcoming schedule.
  entries.filter(({ it }) => it.mode === 'anniversary' || (it.mode === 'age' && it.category === 'baby'))
    .slice(0, 4)
    .forEach(({ it, view }) => stats.push([view.valueMain, it.title, view.accent]));
  const row = $('#statsRow');
  row.replaceChildren(...stats.map(([value, label, accent]) => {
    const tile = document.createElement('div');
    tile.className = 'stat';
    if (accent) tile.style.setProperty('--stat-accent', accent);
    tile.innerHTML = `<p class="stat__num">${escapeHtml(value)}</p><p class="stat__label">${escapeHtml(label)}</p>`;
    return tile;
  }));
  updateBadge(attention.length);
  maybeNudge(attention);
}

function renderList() {
  const search = state.search.trim().toLocaleLowerCase();
  const items = state.items
    .filter(it => !isVaccination(it))
    .filter(it => state.filter === 'all' || it.category === state.filter)
    .filter(it => !search || [it.title, it.notes].some(text => typeof text === 'string' && text.toLocaleLowerCase().includes(search)))
    .map(it => ({ it, view: computeView(it) }))
    .sort((a, b) => a.view.sortKey - b.view.sortKey);
  $('#list').replaceChildren(...items.map(({ it, view }) => makeCard(it, view)));
  $('#empty').hidden = items.length > 0;
  const hasFilter = Boolean(search || state.filter !== 'all');
  $('#emptyTitle').textContent = hasFilter ? 'No matches' : 'No milestones yet';
  $('#emptyDescription').textContent = hasFilter ? 'Try a different name or category.' : 'Tap Add to save a date.';
  $('#resetFiltersBtn').hidden = !hasFilter;
  $('#filters').querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.category === state.filter)));
}

let lastRenderedDay = '';

function render() {
  lastRenderedDay = isoDate(today());
  renderHero();
  renderHome();
  renderList();
  void maybeVaccineNudge(vaccinations.render());
  refreshNotifications();
}

function setTab(view) {
  state.view = view;
  $('#view-home').hidden = view !== 'home';
  $('#view-list').hidden = view !== 'list';
  $('#view-vaccinations').hidden = view !== 'vaccinations';
  $('#tabHome').setAttribute('aria-current', view === 'home' ? 'page' : 'false');
  $('#tabList').setAttribute('aria-current', view === 'list' ? 'page' : 'false');
  $('#tabVaccinations').setAttribute('aria-current', view === 'vaccinations' ? 'page' : 'false');
  $('#addBtn').setAttribute('aria-label', view === 'vaccinations' ? 'Add vaccination' : 'Add milestone');
  renderHero();
  window.scrollTo(0, 0);
}

/* ---------------- Add, edit and repeat ---------------- */

const sheet = $('#sheet');
const form = $('#form');
const modeField = $('#fMode');
modeField.replaceChildren(...MODES.map(mode => new Option(mode.label, mode.id)));

function buttonChoices(container, options, onPick, showIcons = false) {
  container.replaceChildren(...options.map(option => {
    const button = document.createElement('button');
    button.className = 'chip';
    button.type = 'button';
    button.dataset.choice = option.id;
    button.textContent = option.label;
    if (showIcons) {
      categoryColors(button, option);
      button.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true">${iconFor(option.id)}</svg>`);
    }
    button.addEventListener('click', () => onPick(option.id));
    return button;
  }));
}

function showChoice(container, selected) {
  container.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === selected)));
}

function syncModeUI() {
  const mode = modeField.value;
  const labels = { age: 'Birth date', recurring: 'Last done on' };
  $('#dateLabel').textContent = labels[mode] || 'Milestone date';
  $('#modeHint').textContent = MODES.find(m => m.id === mode)?.hint || '';
  $('#intervalRow').hidden = mode !== 'recurring';
  $('#markDoneBtn').hidden = !(state.editingId && mode === 'recurring');
}

function clearFormError() {
  $('#formError').hidden = true;
  form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
}

function formError(message, field) {
  const feedback = $('#formError');
  feedback.textContent = message;
  feedback.hidden = false;
  if (field) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  } else {
    form.scrollTop = 0;
  }
}

function openSheet(id) {
  const editing = id ? state.items.find(item => item.id === id) : null;
  if (id && !editing) return;
  state.editingId = editing?.id ?? null;
  state.category = catById(editing?.category || (state.view === 'list' && state.filter !== 'all' ? state.filter : 'baby')).id;
  form.reset();
  clearFormError();
  $('#sheetTitle').textContent = editing ? 'Edit milestone' : 'New milestone';
  $('#fTitle').value = editing?.title || '';
  $('#fDate').value = editing?.date || '';
  $('#fNotes').value = editing?.notes || '';
  $('#fIntervalNum').value = editing?.intervalNum || 6;
  $('#fIntervalUnit').value = UNITS.includes(editing?.intervalUnit) ? editing.intervalUnit : 'months';
  modeField.value = MODES.some(mode => mode.id === editing?.mode) ? editing.mode : catById(state.category).defaultMode;
  $('#deleteBtn').hidden = !editing;
  showChoice($('#categoryChips'), state.category);
  syncModeUI();
  sheet.showModal();
  form.scrollTop = 0;
  $('#sheetTitle').focus();
}

function pickCategory(category) {
  if (modeField.value === catById(state.category).defaultMode) modeField.value = catById(category).defaultMode;
  state.category = category;
  showChoice($('#categoryChips'), category);
  syncModeUI();
}

function saveDraft(message) {
  clearFormError();
  const titleField = $('#fTitle');
  const dateField = $('#fDate');
  const intervalField = $('#fIntervalNum');
  const title = titleField.value.trim();
  const date = dateField.value;
  const intervalNum = intervalField.valueAsNumber;
  if (!title) return formError('Enter a milestone name.', titleField);
  const parsed = parseDate(date);
  if (!parsed) return formError('Choose a valid date.', dateField);
  if (modeField.value === 'recurring' && (!Number.isInteger(intervalNum) || intervalNum < 1 || intervalNum > 999)) {
    return formError('Enter a repeat interval from 1 to 999.', intervalField);
  }

  const base = {
    title, date, category: state.category, mode: modeField.value, notes: $('#fNotes').value.trim(),
    intervalNum: Number.isInteger(intervalNum) ? intervalNum : 1, intervalUnit: $('#fIntervalUnit').value,
  };
  const editing = state.editingId;
  const saved = updateItems(items => editing
    ? items.map(item => item.id === editing ? { ...item, ...base } : item)
    : [...items, { id: newId(), createdAt: Date.now(), ...base }]);
  if (!saved) return formError('Your changes couldn’t be saved. Please try again.');
  sheet.close();
  render();
  restoreEditorFocus(editing);
  announce(message || (editing ? 'Milestone updated' : 'Milestone added'));
}

function newId() {
  return globalThis.crypto?.randomUUID?.() || `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
}

function restoreEditorFocus(id) {
  const candidates = state.view === 'home' ? $('#view-home') : $('#view-list');
  const card = id && [...candidates.querySelectorAll('.card')].find(button => button.dataset.entry === id);
  (card || (id && state.featuredId === id ? $('#featuredMilestone') : $('#addBtn'))).focus({ preventScroll: true });
}

function deleteDraft() {
  const id = state.editingId;
  if (!id || !confirm('Delete this milestone?')) return;
  if (!updateItems(items => items.filter(item => item.id !== id))) {
    return formError('The milestone couldn’t be deleted. Please try again.');
  }
  sheet.close();
  render();
  restoreEditorFocus();
  announce('Milestone deleted');
}

/* ---------------- Settings, home-screen install and backup ---------------- */

const settings = $('#settingsSheet');
const storage = navigator.storage;
let backupMessage = '';
let backupError = false;
let installPrompt = null;
let accountBusy = false;

function refreshSettings() {
  showChoice($('#themeChips'), THEMES.includes(state.settings.theme) ? state.settings.theme : 'auto');
  refreshInstall();
  refreshNotifications();
  refreshAccount();
  refreshBackup();
  $('#clearBtn').disabled = state.items.length === 0;
}

function refreshInstall() {
  const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  $('#installBtn').hidden = installed || !installPrompt;
  $('#installHint').textContent = installed ? 'Ellie is running from your home screen.'
    : installPrompt ? 'Open Ellie from your home screen and use it offline.'
    : appleMobile ? 'In Safari, open Share, choose Add to Home Screen, then turn on Open as Web App if that option appears.'
    : 'On your phone, open Ellie in Chrome and choose Install or Add to Home screen from the browser menu.';
}

function setBackupStatus(message, isError = false) {
  backupMessage = message;
  backupError = isError;
  refreshBackup();
}

function refreshBackup() {
  $('#backupHint').textContent = sync?.signedIn
    ? 'Your account syncs your records across phones. Save a separate backup in Files or Drive for safekeeping.'
    : 'Your records are saved on this device. Save a backup in Files or Drive to recover them if browser data is cleared.';
  const status = $('#backupStatus');
  const last = state.settings.lastBackup;
  status.textContent = backupMessage || (typeof last === 'string' && parseDate(last) ? `Last backup prepared ${fmtDate(parseDate(last))}` : '');
  status.hidden = !status.textContent;
  status.toggleAttribute('data-error', backupError);
}

async function exportData() {
  const payload = JSON.stringify({
    app: 'milestones', version: 2, exportedAt: new Date().toISOString(), items: state.items,
    settings: { name: state.settings.name, theme: state.settings.theme },
  }, null, 2);
  const name = `ellie-backup-${isoDate(today())}.json`;
  const file = new File([payload], name, { type: 'application/json' });
  try {
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Ellie backup' });
      setBackupStatus('Backup shared.');
    } else {
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      settings.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setBackupStatus('Backup download requested.');
    }
    updateSettings({ lastBackup: isoDate(today()) });
  } catch (error) {
    if (error.name !== 'AbortError') setBackupStatus('Couldn’t save the backup. Try again.', true);
  }
}

function normalizeBackup(items) {
  if (!Array.isArray(items)) throw new Error('Invalid backup');
  const seen = new Set();
  return items.map(item => {
    if (!item || typeof item.title !== 'string' || !item.title.trim()) throw new Error('Invalid record');
    const id = typeof item.id === 'string' && item.id.length > 0 && item.id.length <= 120 && !seen.has(item.id) ? item.id : newId();
    seen.add(id);
    if (isVaccination(item)) return normalizeVaccination({ ...item, id }, parseDate);
    if (!parseDate(item.date)) throw new Error('Invalid milestone');
    const category = catById(item.category).id;
    const interval = Number(item.intervalNum);
    return {
      ...item, id, category,
      createdAt: Number.isFinite(item.createdAt) ? item.createdAt : Date.now(),
      mode: MODES.some(mode => mode.id === item.mode) ? item.mode : catById(category).defaultMode,
      notes: typeof item.notes === 'string' ? item.notes : '',
      intervalNum: Number.isInteger(interval) && interval >= 1 && interval <= 999 ? interval : 1,
      intervalUnit: UNITS.includes(item.intervalUnit) ? item.intervalUnit : 'months',
    };
  });
}

async function importData(file) {
  let data;
  let items;
  try {
    data = JSON.parse(await file.text());
    items = normalizeBackup(Array.isArray(data) ? data : data?.items);
  } catch {
    setBackupStatus('This file couldn’t be read as an Ellie backup.', true);
    return;
  }
  const merge = Boolean(sync?.signedIn);
  const fullBackup = data?.version === 2 || items.some(isVaccination);
  const scope = merge ? 'This adds records to your account and updates matching entries.'
    : fullBackup ? 'This replaces the records saved on this device.' : 'This replaces the milestones saved on this device.';
  const count = describeItems(items);
  if (!confirm(`Restore ${count}? ${scope}`)) return;
  const updated = updateItems(current => {
    if (merge) return [...new Map([...current, ...items].map(item => [item.id, item])).values()];
    return fullBackup ? items : [...current.filter(isVaccination), ...items];
  });
  if (!updated) {
    setBackupStatus('Couldn’t save the restored records. Try again.', true);
    return;
  }
  const preferences = data?.settings;
  const restored = {};
  if (typeof preferences?.name === 'string') restored.name = preferences.name.slice(0, 40);
  if (THEMES.includes(preferences?.theme)) restored.theme = preferences.theme;
  const savedPreferences = updateSettings(restored);
  $('#sName').value = state.settings.name || '';
  applyTheme();
  render();
  refreshSettings();
  setBackupStatus(savedPreferences ? `Restored ${count}.` : `Restored ${count}. Appearance and name couldn’t be saved.`, !savedPreferences);
}

function refreshAccount() {
  const signedIn = Boolean(sync?.signedIn);
  const needsVerification = Boolean(sync?.needsVerification);
  const appleHomeScreen = navigator.standalone === true;
  $('#accountForm').hidden = !sync || signedIn || needsVerification;
  $('#verificationActions').hidden = !needsVerification;
  $('#accountActions').hidden = !signedIn && !needsVerification;
  $('#googleSignInBtn').hidden = !sync || signedIn || appleHomeScreen;
  $('#appleSignInHint').hidden = !sync || signedIn || !appleHomeScreen;
  $('#appleSignOutHint').hidden = !needsVerification;
  const passwordSettings = $('#passwordSettings');
  passwordSettings.hidden = !sync?.canSetPassword;
  if (passwordSettings.hidden && passwordSettings.open) {
    passwordSettings.open = false;
    $('#setPasswordForm').reset();
  }
  const localItems = signedIn ? deviceItems() : [];
  $('#moveLocalBtn').hidden = !localItems.length;
  $('#moveLocalBtn').textContent = `Move ${describeItems(localItems)} from this device`;
  const status = sync?.status || 'Cloud sync is awaiting setup. You can keep using Ellie on this device.';
  $('#syncStatus').textContent = signedIn || needsVerification ? `${sync.email} · ${status}` : status;
  const confirmed = sync?.confirmedCount;
  $('#cloudCount').hidden = !signedIn || confirmed == null;
  if (confirmed != null) {
    const vaccinationCount = sync.confirmedVaccinationCount;
    $('#cloudCount').textContent = `${describeRecords(confirmed - vaccinationCount, vaccinationCount)} in your account at last sync`;
  }
  settings.querySelectorAll('#accountForm button, #verificationActions button, #accountActions button, #googleSignInBtn, #setPasswordForm button')
    .forEach(button => { button.disabled = accountBusy; });
}

function accountFeedback(message, error = false) {
  const feedback = $('#accountFeedback');
  feedback.hidden = !message;
  feedback.textContent = message;
  feedback.toggleAttribute('data-error', error);
}

function accountError(error, fallback) {
  if (!navigator.onLine) return 'Reconnect to the internet and try again.';
  if (error?.code === 'auth/too-many-requests') return 'Too many attempts. Wait a moment before trying again.';
  if (error?.code === 'auth/email-already-in-use') return 'An account already uses that email. Sign in or reset your password.';
  if (error?.code === 'auth/weak-password') return 'Choose a stronger password.';
  if (error?.code === 'auth/requires-recent-login') return 'Sign in with Google again, then set your Ellie password.';
  if (error?.code === 'auth/operation-not-allowed') return 'This sign-in method is awaiting setup in Firebase.';
  if (error?.code === 'auth/unauthorized-domain') return 'Google sign-in is awaiting setup for this Ellie address.';
  if (error?.code === 'auth/popup-blocked') return 'Your browser blocked the Google window. Allow pop-ups and try again.';
  if (error?.code === 'auth/popup-closed-by-user') return 'The Google window closed before sign-in finished. Try again.';
  if (error?.code === 'auth/account-exists-with-different-credential') return 'This email uses another sign-in method. Sign in the way you used before.';
  return fallback;
}

async function accountAction(action, failure) {
  if (!sync || accountBusy) return;
  accountBusy = true;
  refreshAccount();
  accountFeedback('');
  try {
    await action();
  } catch (error) {
    accountFeedback(accountError(error, failure), true);
  } finally {
    accountBusy = false;
    refreshSettings();
  }
}

function signIn(event) {
  event.preventDefault();
  return accountAction(async () => {
    await sync.signIn($('#accountEmail').value.trim(), $('#accountPassword').value);
    $('#accountPassword').value = '';
    accountFeedback(sync.needsVerification ? 'Open the verification link in your email.' : 'Signed in.');
    $('#settingsTitle').focus();
  }, 'Couldn’t sign in. Check your email and password.');
}

function createAccount() {
  if (!$('#accountForm').reportValidity()) return;
  const passwordField = $('#accountPassword');
  if (passwordField.value.length < 8) {
    accountFeedback('Choose a password with at least 8 characters.', true);
    passwordField.focus();
    return;
  }
  return accountAction(async () => {
    try {
      await sync.createAccount($('#accountEmail').value.trim(), passwordField.value);
    } finally {
      if (sync.needsVerification) passwordField.value = '';
    }
    accountFeedback('Open the verification link in your email, then return to Ellie.');
    $('#settingsTitle').focus();
  }, 'Couldn’t complete setup. If your account was created, use Resend email to try again.');
}

function signOut() {
  return accountAction(async () => {
    await sync.signOut();
    accountFeedback('Signed out.');
    $('#settingsTitle').focus();
  }, 'Couldn’t sign out yet. Reconnect so Ellie can finish syncing any changes, then try again.');
}

async function moveLocalData() {
  const items = deviceItems();
  if (!sync?.signedIn || accountBusy || !items.length) return;
  const label = describeItems(items);
  if (!confirm(`Move ${label} to ${sync.email}?`)) return;
  let validItems;
  try {
    validItems = normalizeBackup(items);
  } catch {
    accountFeedback('Ellie couldn’t read some records. Save a backup before moving them.', true);
    return;
  }
  accountBusy = true;
  refreshAccount();
  accountFeedback('Checking each record against your account…');
  try {
    const confirmed = await sync.adopt(validItems);
    if (confirmed === null) {
      accountFeedback('Ellie couldn’t confirm the transfer. Your originals are on this device. Try again when online.', true);
    } else if (confirmed !== items.length) {
      accountFeedback(`Confirmed ${confirmed} of ${items.length} records in your account. Your originals are on this device.`, true);
    } else if (JSON.stringify(deviceItems()) !== JSON.stringify(items)) {
      accountFeedback(`Confirmed all ${label}. Ellie kept the local copy because it changed during the transfer.`, true);
    } else if (writeStorage(STORE_KEY, [])) {
      accountFeedback(`Synced all ${label} to your account.`);
    } else {
      accountFeedback(`Synced all ${label}. Ellie couldn’t remove the original local copy.`, true);
    }
  } catch {
    accountFeedback('Ellie couldn’t complete the transfer. Your originals are on this device.', true);
  } finally {
    accountBusy = false;
    refreshSettings();
  }
}

/* ---------------- Notifications ---------------- */

function updateBadge(count) {
  if (count > 0) navigator.setAppBadge?.(count).catch(() => {});
  else navigator.clearAppBadge?.().catch(() => {});
}

function maybeNudge(attention) {
  if (!attention.length || !state.settings.notifications || window.Notification?.permission !== 'granted') return;
  const date = isoDate(today());
  if (state.settings.lastNudgeDate === date || !updateSettings({ lastNudgeDate: date })) return;
  const title = attention.length === 1 ? attention[0].it.title : `${attention.length} milestones need attention`;
  const body = attention.length === 1 ? attention[0].view.sub : attention.slice(0, 3).map(({ it }) => it.title).join(', ');
  const options = { body, icon: 'icons/icon-192.png', tag: 'ellie-nudge' };
  const show = () => { try { new Notification(title, options); } catch {} };
  if (navigator.serviceWorker) navigator.serviceWorker.ready.then(registration => registration.showNotification(title, options)).catch(show);
  else show();
}

let vaccineAlertInFlight = false;

async function maybeVaccineNudge(upcoming) {
  if (vaccineAlertInFlight || document.hidden || !state.settings.notifications || window.Notification?.permission !== 'granted') return;
  const allKeys = upcoming.map(({ item }) => JSON.stringify([item.id, item.dueDate]));
  const previous = state.settings.vaccineBookingAlerts;
  const alreadyShown = new Set(Array.isArray(previous) ? previous : []);
  const pending = allKeys.filter((key, index) => !upcoming[index].appointment
    && upcoming[index].days <= window.EllieVaccinations.reminderLead && !alreadyShown.has(key));
  if (!pending.length) return;
  const options = {
    body: pending.length === 1 ? 'A vaccine is ready to book. Open Ellie to check the due date.'
      : 'Vaccines are ready to book. Open Ellie to check the due dates.',
    icon: 'icons/icon-192.png', tag: 'ellie-vaccine-booking', data: { view: 'vaccines' },
  };
  vaccineAlertInFlight = true;
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration?.active) await registration.showNotification('Book a vaccine appointment', options);
    else {
      const notice = new Notification('Book a vaccine appointment', options);
      notice.onclick = () => { window.focus(); setTab('vaccinations'); };
    }
    pending.forEach(key => alreadyShown.add(key));
    updateSettings({ vaccineBookingAlerts: allKeys.filter(key => alreadyShown.has(key)) });
  } catch {
    // A failed alert can be retried when the app is opened again.
  } finally {
    vaccineAlertInFlight = false;
  }
}

function refreshNotifications() {
  const button = $('#notifBtn');
  const permission = window.Notification?.permission;
  $('#enableVaccinationAlerts').hidden = !permission || permission === 'denied' || (permission === 'granted' && Boolean(state.settings.notifications));
  button.disabled = !permission || permission === 'denied';
  button.textContent = !permission ? 'Unavailable in this browser' : permission === 'denied' ? 'Blocked in device settings'
    : state.settings.notifications && permission === 'granted' ? 'Pause notifications' : 'Enable notifications';
  $('#notifHint').textContent = 'Ellie checks milestones and 10-day vaccine booking reminders when you open the app. Save a Calendar alert for reminders while Ellie is closed.';
}

async function toggleNotifications() {
  try {
    const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (permission === 'granted' && updateSettings({ notifications: !state.settings.notifications })) render();
  } catch {
    // Some browsers only allow notifications from the installed app.
  }
  refreshNotifications();
}

/* ---------------- App wiring ---------------- */

const parseSVG = value => new DOMParser().parseFromString(value, 'image/svg+xml').documentElement;
document.querySelectorAll('[data-mascot]').forEach(element => element.replaceChildren(parseSVG(MASCOT)));
document.querySelectorAll('[data-logo]').forEach(element => element.replaceChildren(parseSVG(LOGO)));

buttonChoices($('#categoryChips'), CATEGORIES, pickCategory, true);
buttonChoices($('#themeChips'), THEMES.map(id => ({ id, label: id[0].toUpperCase() + id.slice(1) })), theme => {
  if (!updateSettings({ theme })) return;
  applyTheme();
  refreshSettings();
});

$('#filters').replaceChildren(...[{ id: 'all', label: 'All' }, ...CATEGORIES].map(category => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'seg';
  button.dataset.category = category.id;
  button.textContent = category.label;
  button.addEventListener('click', () => {
    state.filter = category.id;
    renderList();
  });
  return button;
}));

['#tabHome', '#brandHome'].forEach(selector => $(selector).addEventListener('click', () => setTab('home')));
['#tabList', '#viewAllBtn'].forEach(selector => $(selector).addEventListener('click', () => setTab('list')));
$('#tabVaccinations').addEventListener('click', () => setTab('vaccinations'));
$('#emptyAddBtn').addEventListener('click', () => openSheet());
$('#addBtn').addEventListener('click', () => {
  if (state.view === 'vaccinations') vaccinations.open();
  else openSheet();
});
$('#featuredMilestone').addEventListener('click', () => openSheet(state.featuredId));
$('#milestoneSearch').addEventListener('input', event => {
  state.search = event.target.value;
  renderList();
});
$('#resetFiltersBtn').addEventListener('click', () => {
  state.filter = 'all';
  state.search = '';
  $('#milestoneSearch').value = '';
  renderList();
  $('#milestoneSearch').focus();
});
modeField.addEventListener('change', syncModeUI);
$('#cancelBtn').addEventListener('click', () => sheet.close());
form.addEventListener('input', clearFormError);
form.addEventListener('submit', event => {
  event.preventDefault();
  saveDraft();
});
$('#deleteBtn').addEventListener('click', deleteDraft);
$('#markDoneBtn').addEventListener('click', () => {
  if (!confirm('Mark done today? This will reset the next due date.')) return;
  $('#fDate').value = isoDate(today());
  saveDraft('Marked done today');
});

$('#settingsBtn').addEventListener('click', () => {
  $('#sName').value = state.settings.name || '';
  refreshSettings();
  settings.showModal();
  settings.querySelector('.sheet__content').scrollTop = 0;
  $('#settingsTitle').focus();
});
$('#settingsDone').addEventListener('click', () => settings.close());
$('#sName').addEventListener('change', event => {
  if (updateSettings({ name: event.target.value.trim() })) renderHero();
  else accountFeedback('Couldn’t save your name on this device.', true);
});
$('#exportBtn').addEventListener('click', exportData);
$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', event => {
  const [file] = event.target.files;
  if (file) void importData(file);
  event.target.value = '';
});
$('#clearBtn').addEventListener('click', () => {
  const location = sync?.signedIn ? 'from your account' : 'from this device';
  if (!confirm(`Delete all milestones ${location}?`)) return;
  if (updateItems(current => current.filter(isVaccination))) {
    render();
    refreshSettings();
    setBackupStatus('Milestones deleted.');
  } else {
    setBackupStatus('Couldn’t delete the milestones. Try again.', true);
  }
});
$('#notifBtn').addEventListener('click', toggleNotifications);
$('#enableVaccinationAlerts').addEventListener('click', toggleNotifications);
$('#accountForm').addEventListener('submit', signIn);
$('#createAccountBtn').addEventListener('click', createAccount);
$('#googleSignInBtn').addEventListener('click', () => accountAction(async () => {
  accountFeedback('Opening Google sign-in…');
  await sync.signInWithGoogle();
  $('#accountPassword').value = '';
  accountFeedback(sync.signedIn ? 'Signed in with Google.' : 'Choose a verified Google account to turn on sync.');
  $('#settingsTitle').focus();
}, 'Couldn’t sign in with Google. Try again.'));
$('#setPasswordForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!sync?.canSetPassword) return;
  const password = $('#newAccountPassword');
  if (password.value.length < 8) {
    accountFeedback('Choose a password with at least 8 characters.', true);
    password.focus();
    return;
  }
  return accountAction(async () => {
    await sync.setPassword(password.value);
    event.target.reset();
    $('#passwordSettings').open = false;
    $('#passwordSettings summary').focus();
    accountFeedback('Password saved. On your iPhone, sign in with your email and this Ellie password.');
  }, 'Couldn’t save your Ellie password. Try again.');
});
$('#checkEmailBtn').addEventListener('click', () => accountAction(async () => {
  const verified = await sync.checkVerification();
  accountFeedback(verified ? 'Email verified.' : 'Open the link in your verification email, then try again.', !verified);
  if (verified) $('#settingsTitle').focus();
}, 'Couldn’t check your email verification. Try again.'));
$('#resendEmailBtn').addEventListener('click', () => accountAction(async () => {
  await sync.resendVerification();
  accountFeedback('Verification email sent.');
}, 'Couldn’t resend the verification email. Try again.'));
$('#resetPasswordBtn').addEventListener('click', () => {
  const email = $('#accountEmail');
  if (!email.reportValidity()) return;
  return accountAction(async () => {
    await sync.resetPassword(email.value.trim());
    accountFeedback('Check your email for a password reset link.');
  }, 'Couldn’t send a password reset email. Try again.');
});
$('#signOutBtn').addEventListener('click', signOut);
$('#moveLocalBtn').addEventListener('click', moveLocalData);

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  refreshInstall();
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  refreshInstall();
});
$('#installBtn').addEventListener('click', async () => {
  const prompt = installPrompt;
  installPrompt = null;
  try { await prompt?.prompt(); } finally { refreshInstall(); }
});

window.addEventListener('storage', event => {
  if (event.key === STORE_KEY && !sync?.signedIn) {
    state.items = deviceItems();
    render();
  }
  if (settings.open) refreshSettings();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
setInterval(() => {
  if (!document.hidden && isoDate(today()) !== lastRenderedDay) render();
}, 60000);
if (storage?.persist) void storage.persist().catch(() => {});
if (navigator.serviceWorker) {
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.view === 'vaccines') setTab('vaccinations');
  });
}

const vaccinations = window.EllieVaccinations.setup({
  getItems: () => state.items,
  accountEmail: () => sync?.signedIn ? sync.email : null,
  updateItems, redraw: render, today, parseDate, daysBetween, fmtDate, newId, announce,
  showVaccines: () => setTab('vaccinations'),
});
applyTheme();
render();
if (window.location.hash === '#vaccines') setTab('vaccinations');
try {
  sync = window.createEllieSync({
    read: readStorage,
    write: writeStorage,
    onItems(items) {
      state.items = items ?? deviceItems();
      render();
    },
    onStatus() {
      if (settings.open) refreshSettings();
    },
  });
} catch {
  showStorageWarning('Ellie couldn’t connect to account sync. You can keep using milestones saved on this device.');
}
