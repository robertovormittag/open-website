(function () {
  'use strict';

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const t = (x) => pad(Math.floor(x / 60)) + ':' + pad(x % 60);
  const toMin = (s) => { const p = String(s).split(':'); return Number(p[0]) * 60 + Number(p[1]); };
  const overlaps = (a, b) => toMin(a.start) < toMin(b.end) && toMin(b.start) < toMin(a.end);
  const byStart = (a, b) => toMin(a.start) - toMin(b.start);
  const pct = (min) => Math.max(0, Math.min(100, (min - 420) / 780 * 100));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dayLabel = (iso) => {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const STRIPES = 'repeating-linear-gradient(135deg, rgba(0,0,0,0.13) 0px, rgba(0,0,0,0.13) 2px, transparent 2px, transparent 6px)';
  const STORE_KEY = 'raumbuchung.v1';

  // ---------- Stammdaten ----------
  const now = new Date();
  const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  let m = now.getHours() * 60 + (now.getMinutes() >= 30 ? 30 : 0);
  m = Math.min(1140, Math.max(420, m));
  const times = [];
  for (let x = 420; x <= 1200; x += 30) times.push(t(x));

  const cats = {
    meet: { label: 'Besprechungsraum', fill: '#ffffff', group: 'meet' },
    lounge: { label: 'Lounge', fill: '#eef3ff', group: 'meet' },
    cafe: { label: 'Workcafé / Game Room', fill: '#c4b5d9', group: 'meet' },
    pool: { label: 'Pool', fill: '#dcdce1', group: 'pool' },
    fk: { label: 'FK-Büro', fill: '#f4dfdd', group: 'office' },
    '1110': { label: '1110', fill: '#a9c873', group: 'office' },
    '1130': { label: '1130', fill: '#a8eebb', group: 'office' },
    '1140': { label: '1140', fill: '#e4edd3', group: 'office' },
    '1150': { label: '1150', fill: '#d7f7df', group: 'office' },
    '1210': { label: '1210', fill: '#fff2cc', group: 'office' },
    '1220': { label: '1220', fill: '#e8cf7c', group: 'office' },
    '1280': { label: '1280/1290', fill: '#ffe391', group: 'office' },
    '1913': { label: '1913', fill: '#bfe1eb', group: 'office' },
    weitere: { label: 'Weitere Büros', fill: '#f9cba5', group: 'office' },
    frei: { label: 'Büro ohne Zuordnung', fill: '#f7f7f9', group: 'office' }
  };
  const wingNames = { K: 'Kopfbau', N: 'Nordflügel', W: 'Westflügel', M: 'Mittelflügel', S: 'Südflügel', U: 'Südbau' };

  const X0 = 85, SW = 705, SH = 680;
  const geo = (x, y, w, h) => ({ l: (x - X0) / SW * 100, t: y / SH * 100, w: w / SW * 100, h: h / SH * 100 });
  const posStyle = (g) => 'left:' + g.l.toFixed(3) + '%;top:' + g.t.toFixed(3) + '%;width:' + g.w.toFixed(3) + '%;height:' + g.h.toFixed(3) + '%;';

  const wings = [
    [geo(90, 92, 688, 107), '14px'],
    [geo(285, 30, 280, 64), '14px 14px 0 0'],
    [geo(333, 2, 147, 92), '50% 50% 0 0 / 70% 70% 0 0'],
    [geo(103, 197, 117, 315), '0'],
    [geo(343, 197, 115, 315), '0'],
    [geo(90, 508, 688, 108), '14px'],
    [geo(286, 614, 268, 60), '0 0 14px 14px']
  ];

  const D = [
    ['K','frei',288,37,44,43],['K','util',333,37,18,43,'Notruf'],['K','frei',352,22,38,24],['K','frei',392,10,38,24],['K','1280',432,18,44,61],['K','util',362,50,66,28,'Rotunde'],['K','meet',477,37,43,43],['K','1280',521,37,42,43],
    ['N','1210',94,96,64,41],['N','1210',160,96,33,41],['N','1210',195,96,48,41],['N','1210',245,96,41,41],['N','meet',290,96,64,41],['N','util',356,96,58,41,'Treppe'],['N','util',416,96,45,41,'Aufzüge'],['N','util',462,96,50,41,'WC'],['N','util',513,96,28,41,'Technik'],['N','1280',544,96,35,41],['N','1280',581,96,35,41],['N','fk',618,96,29,41],['N','1110',649,96,31,41],['N','1110',682,96,29,41],['N','1110',713,96,42,41],
    ['N','frei',92,152,38,43],['N','util',131,152,29,43,'Treppe'],['N','util',175,152,50,43,'WC'],['N','util',226,152,17,43,''],['N','1210',245,152,41,43],['N','1913',291,152,41,43],['N','meet',333,152,42,43],['N','util',376,152,21,43,''],['N','util',399,152,34,43,'Treppe'],['N','meet',435,152,107,43],['N','lounge',543,152,31,43],['N','pool',575,152,30,43],['N','1110',607,152,30,43],['N','1110',639,152,29,43],['N','util',670,152,20,43,''],['N','util',691,152,20,43,''],['N','util',713,152,30,43,'WC'],['N','util',745,152,30,43,'Treppe'],
    ['W','1210',117,218,41,31],['W','1220',117,251,41,31],['W','1220',107,283,51,31],['W','meet',107,316,51,31],['W','pool',106,348,52,35],['W','weitere',107,385,51,29],['W','fk',116,416,42,31],['W','weitere',116,449,42,41],
    ['W','fk',176,218,40,31],['W','1220',176,251,40,31],['W','1220',176,284,40,62],['W','1220',176,348,40,66],['W','lounge',176,416,40,30],['W','weitere',176,448,40,42],
    ['M','fk',358,218,38,31],['M','1140',358,251,37,51],['M','1140',346,304,49,41],['M','util',357,347,39,14,''],['M','1130',346,363,50,62],['M','meet',357,427,39,30],['M','fk',357,459,39,30],
    ['M','pool',415,218,39,63],['M','1140',414,283,40,62],['M','1130',414,347,40,78],['M','pool',414,427,40,62],
    ['S','weitere',93,512,40,43],['S','util',134,512,26,43,'Treppe'],['S','util',175,512,55,43,'WC'],['S','util',231,512,13,43,''],['S','util',245,512,43,43,'Erste Hilfe'],['S','weitere',290,512,43,43],['S','pool',334,512,39,43],['S','util',375,512,22,43,''],['S','util',412,512,22,40,''],['S','1130',436,512,37,40],['S','1130',475,512,33,40],['S','lounge',510,512,32,40],['S','pool',543,512,30,40],['S','1150',575,512,30,40],['S','1150',607,512,31,40],['S','1150',640,512,29,40],['S','meet',671,512,22,40],['S','util',694,512,20,40,'WC'],['S','util',715,512,28,40,'Technik'],['S','util',745,512,28,40,'Treppe'],
    ['S','weitere',93,570,54,42],['S','fk',149,570,30,42],['S','weitere',181,570,63,42],['S','weitere',246,570,40,42],['S','meet',290,570,65,42],['S','util',357,570,60,42,'Treppe'],['S','util',420,570,50,42,'Aufzüge'],['S','util',472,570,52,42,'WC'],['S','1150',530,570,32,42],['S','fk',564,570,30,42],['S','1150',595,570,30,42],['S','1150',626,570,34,42],['S','1150',661,570,31,42],['S','1150',694,570,28,42],['S','fk',724,570,31,42],['S','util',757,570,18,42,''],
    ['U','meet',290,628,75,42],['U','cafe',366,628,30,42],['U','util',397,628,15,42,''],['U','pool',414,628,30,42],['U','pool',446,628,30,42],['U','cafe',478,628,41,42],['U','util',520,628,32,42,'Treppe']
  ];

  const counters = {};
  const rooms = [];
  const utils = [];
  D.forEach((e) => {
    const g = geo(e[2], e[3], e[4], e[5]);
    if (e[1] === 'util') { utils.push({ g: g, label: e[6] || '' }); return; }
    counters[e[0]] = (counters[e[0]] || 0) + 1;
    const no = e[0] + '.' + pad(counters[e[0]]);
    const cat = e[1];
    let name;
    if (cat === 'meet') name = 'Besprechung ' + no;
    else if (cat === 'lounge') name = 'Lounge ' + no;
    else if (cat === 'cafe') name = (e[2] < 400 ? 'Game Room ' : 'Workcafé ') + no;
    else if (cat === 'pool') name = 'Pool ' + no;
    else name = 'Büro ' + no;
    const area = e[4] * e[5];
    const seatMode = cats[cat].group !== 'meet';
    const n = seatMode ? Math.max(1, Math.min(8, Math.round(area / (cat === 'pool' ? 260 : 340)))) : 0;
    const cap = seatMode ? n : Math.max(2, Math.round(area / 110));
    rooms.push({ g: g, id: no, no: no, cat: cat, name: name, wing: wingNames[e[0]], seatMode: seatMode, seats: n, cap: cap });
  });
  const roomById = (id) => rooms.find((r) => r.id === id);

  const people = [
    ['p1', 'Anna Becker', '1110', '#5856d6'],
    ['p2', 'Jonas Weber', '1130', '#0071e3'],
    ['p3', 'Lea Hoffmann', '1140', '#0e7c86'],
    ['p4', 'Max Schneider', '1150', '#248a3d'],
    ['p5', 'Sophie Wagner', '1210', '#b25000'],
    ['p6', 'Paul Fischer', '1220', '#d70015'],
    ['p7', 'Mia Schulz', '1280/1290', '#8944ab'],
    ['p8', 'Leon Koch', '1913', '#7d6a4f']
  ].map((p) => ({ id: p[0], name: p[1], dept: p[2], color: p[3], initials: p[1].split(' ').map((w) => w[0]).join(''), label: p[1] + ' · ' + p[2] }));
  const person = (id) => people.find((p) => p.id === id);

  // ---------- Beispielbuchungen ----------
  function sampleBookings() {
    const meets = rooms.filter((r) => r.cat === 'meet');
    const offices = rooms.filter((r) => r.seatMode && r.seats >= 3);
    const mk = (i, room, start, end, title, pid, seat) => ({ id: 'b' + i, roomId: room.id, seat: seat == null ? null : seat, date: today, start: start, end: end, title: title, personId: pid, people: '', note: '' });
    const list = [
      mk(1, meets[1], '09:00', '10:30', 'Jour fixe', 'p2'),
      mk(2, meets[3], t(m), t(m + 90), 'Abstimmung', 'p3'),
      mk(3, meets[0], t(m), t(m + 60), 'Kundentermin', 'p5'),
      mk(4, meets[5], '13:00', '15:00', 'Workshop', 'p6'),
      mk(5, meets[meets.length - 1], '10:00', '16:00', 'Schulung', 'p7'),
      mk(6, offices[0], '08:00', '17:00', 'Arbeitsplatz', 'p1', 0),
      mk(7, offices[0], '08:00', '12:00', 'Arbeitsplatz', 'p5', 1),
      mk(8, offices[2], t(m), '18:00', 'Arbeitsplatz', 'p4', 0),
      mk(9, offices[4], '07:30', '16:00', 'Arbeitsplatz', 'p8', 0),
      mk(10, offices[4], t(m), t(m + 120), 'Arbeitsplatz', 'p2', 2),
      mk(11, offices[6], '08:00', '18:00', 'Arbeitsplatz', 'p3', 1)
    ];
    const p0 = offices[1];
    for (let i = 0; i < p0.seats; i++) list.push(mk(20 + i, p0, '08:00', '18:00', 'Arbeitsplatz', 'p' + (i % 8 + 1), i));
    return list;
  }

  // ---------- Zustand ----------
  const state = {
    me: 'p1', date: today, start: t(m), end: t(m + 60), filter: 'all', search: '',
    openRoom: null, form: null, error: '', bookings: null, nextId: 40
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved && Array.isArray(saved.bookings)) {
      state.bookings = saved.bookings;
      state.nextId = saved.nextId || 1000;
      if (saved.me && person(saved.me)) state.me = saved.me;
    }
  } catch (e) { /* Speicher nicht verfügbar */ }
  if (!state.bookings) state.bookings = sampleBookings();

  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ bookings: state.bookings, nextId: state.nextId, me: state.me })); } catch (e) { /* ignorieren */ }
  }

  const seatBusy = (room, seat, f) => state.bookings.find((b) => b.roomId === room.id && b.date === f.date && (b.seat === seat || b.seat == null) && overlaps(b, f));
  const firstFree = (room, f) => { for (let i = 0; i < room.seats; i++) if (!seatBusy(room, i, f)) return i; return null; };

  // ---------- Statische Teile befüllen ----------
  const timeOptions = times.map((x) => '<option value="' + x + '">' + x + '</option>').join('');
  const personOptions = people.map((p) => '<option value="' + p.id + '">' + esc(p.label) + '</option>').join('');
  ['rb-start', 'rb-end', 'rb-f-start', 'rb-f-end'].forEach((id) => { $(id).innerHTML = timeOptions; });
  ['rb-me', 'rb-f-person'].forEach((id) => { $(id).innerHTML = personOptions; });

  const used = {};
  rooms.forEach((r) => { used[r.cat] = true; });
  $('rb-legend').innerHTML = Object.keys(cats).filter((k) => used[k])
    .map((k) => '<li><i style="background:' + cats[k].fill + '"></i><span>' + esc(cats[k].label) + '</span></li>').join('');

  const segDefs = [['all', 'Alle'], ['meet', 'Besprechung'], ['office', 'Büros'], ['pool', 'Pool']];
  $('rb-segments').innerHTML = segDefs.map((d) => '<button type="button" data-filter="' + d[0] + '">' + d[1] + '</button>').join('');

  $('rb-ticks').innerHTML = [7, 10, 13, 16, 19].map((h) => '<span style="left:' + pct(h * 60).toFixed(2) + '%">' + pad(h) + ':00</span>').join('');

  // Grundriss: Flügel, Innenhof, Nebenräume, Raumkacheln (einmalig anlegen)
  const plan = $('rb-plan');
  let html = wings.map((w) => '<div class="wing" aria-hidden="true" style="' + posStyle(w[0]) + 'border-radius:' + w[1] + '"></div>').join('');
  html += '<div class="court" style="left:56%;top:33.5%;width:42.5%;height:40%">Innenhof</div>';
  html += utils.map((u) => '<div class="util" style="' + posStyle(u.g) + '">' + esc(u.label) + '</div>').join('');
  html += rooms.map((r) => '<button type="button" class="tile" data-room="' + r.id + '" style="' + posStyle(r.g) + '"></button>').join('');
  plan.innerHTML = html;

  // ---------- Rendern der Hauptansicht ----------
  function render() {
    const s = state;
    const me = person(s.me) || people[0];
    $('rb-me').value = s.me;
    $('rb-me-avatar').style.background = me.color;
    $('rb-me-avatar').textContent = me.initials;
    $('rb-date').value = s.date;
    $('rb-start').value = s.start;
    $('rb-end').value = s.end;
    if ($('rb-search').value !== s.search) $('rb-search').value = s.search;
    document.querySelectorAll('#rb-segments button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === s.filter ? 'true' : 'false'));

    const validWin = toMin(s.start) < toMin(s.end);
    $('rb-window-error').hidden = validWin;
    const win = { start: s.start, end: s.end };
    const dayB = s.bookings.filter((b) => b.date === s.date);
    const q = s.search.trim().toLowerCase();

    let freeCount = 0, totalCount = 0, freeSeats = 0, totalSeats = 0;
    rooms.forEach((r) => {
      const c = cats[r.cat];
      const rb = dayB.filter((b) => b.roomId === r.id).sort(byStart);
      let hit = null, busyN = 0;
      const dots = [];
      if (r.seatMode) {
        for (let i = 0; i < r.seats; i++) {
          const sb = validWin ? rb.find((b) => (b.seat === i || b.seat == null) && overlaps(b, win)) : null;
          if (sb) busyN++;
          dots.push(sb ? 'seat-busy' : 'seat-free');
        }
        if (busyN === r.seats) hit = rb.filter((b) => overlaps(b, win)).sort((a, b) => toMin(a.end) - toMin(b.end))[0] || { end: '' };
      } else {
        hit = validWin ? rb.find((b) => overlaps(b, win)) : null;
      }
      const partial = r.seatMode && busyN > 0 && !hit;
      const freeN = r.seats - busyN;
      const inFilter = s.filter === 'all' || c.group === s.filter;
      const inSearch = !q || r.no.toLowerCase().indexOf(q) >= 0 || r.name.toLowerCase().indexOf(q) >= 0 || c.label.toLowerCase().indexOf(q) >= 0;
      const match = inFilter && inSearch;
      if (match) { totalCount++; if (!hit) freeCount++; if (r.seatMode) { totalSeats += r.seats; freeSeats += freeN; } }
      const statusTxt = r.seatMode ? (hit ? 'alle Plätze belegt' : freeN + ' von ' + r.seats + ' Plätzen frei') : (hit ? 'belegt bis ' + hit.end : 'frei');
      const outline = (r.cat === 'meet' || r.cat === 'frei') ? 'inset 0 0 0 1px rgba(0,0,0,0.14)' : 'inset 0 0 0 1px rgba(0,0,0,0.05)';
      const el = plan.querySelector('[data-room="' + r.id + '"]');
      el.style.backgroundColor = c.fill;
      el.style.backgroundImage = hit ? STRIPES : 'none';
      el.style.boxShadow = s.openRoom === r.id ? '0 0 0 2px #ffffff, 0 0 0 4px var(--accent)' : outline;
      el.style.opacity = match ? 1 : 0.2;
      el.title = r.name + ' · ' + c.label + ' · ' + statusTxt;
      el.setAttribute('aria-label', r.name + ', ' + c.label + ', ' + r.wing + ', ' + statusTxt + '. Buchung öffnen');
      el.innerHTML = '<span class="top"><span class="no">' + r.no + '</span><span class="status" style="background:' + (hit ? '#ff3b30' : (partial ? '#ff9f0a' : '#34c759')) + '"></span></span>' +
        '<span class="seatdots" aria-hidden="true">' + dots.map((d) => '<i class="' + d + '"></i>').join('') + '</span>';
    });

    $('rb-date-label').textContent = dayLabel(s.date);
    $('rb-window-label').textContent = dayLabel(s.date) + ', ' + s.start + '–' + s.end;
    $('rb-free-seats').textContent = freeSeats;
    $('rb-total-seats').textContent = 'von ' + totalSeats + ' Arbeitsplätzen frei';
    $('rb-free-rooms').textContent = freeCount + ' von ' + totalCount + ' Räumen mit freiem Platz';

    const list = dayB.slice().sort(byStart);
    $('rb-day-empty').hidden = list.length > 0;
    $('rb-day-list').innerHTML = list.map((b) => {
      const r = roomById(b.roomId);
      const p = person(b.personId) || { name: '', initials: '?', color: '#86868b' };
      const roomLabel = r ? r.name + (b.seat != null ? ', Platz ' + (b.seat + 1) : '') : '';
      return '<li><span class="avatar" title="' + esc(p.name) + '" style="background:' + p.color + '">' + esc(p.initials) + '</span>' +
        '<span class="info"><span class="t">' + esc(b.title) + '</span><span class="s">' + b.start + '–' + b.end + ' · ' + esc(roomLabel) + '</span><span class="s">' + esc(p.name) + '</span></span>' +
        '<button type="button" class="cancel-btn" data-cancel="' + esc(b.id) + '" aria-label="' + esc('Buchung ' + b.title + ' um ' + b.start + ' stornieren') + '">Stornieren</button></li>';
    }).join('');
  }

  // ---------- Dialog ----------
  let lastFocus = null;

  function openRoom(room) {
    const f = { title: room.seatMode ? 'Arbeitsplatz' : '', personId: state.me, date: state.date, start: state.start, end: state.end, people: '', note: '', seat: null };
    if (room.seatMode && toMin(f.start) < toMin(f.end)) f.seat = firstFree(room, f);
    state.openRoom = room.id;
    state.form = f;
    state.error = '';
    lastFocus = document.activeElement;

    const c = cats[room.cat];
    $('rb-dlg-swatch').style.background = c.fill;
    $('rb-seats').style.background = c.fill;
    $('rb-dlg-title').textContent = room.name;
    const n = room.seats;
    $('rb-dlg-meta').textContent = c.label + ' · ' + room.wing + (room.seatMode ? ' · ' + n + (n === 1 ? ' Arbeitsplatz' : ' Arbeitsplätze') : ' · bis ' + room.cap + ' Personen');
    $('rb-seat-group').hidden = !room.seatMode;
    $('rb-seats').style.gridTemplateColumns = 'repeat(' + (n <= 3 ? Math.max(1, n) : (n === 4 ? 2 : (n <= 6 ? 3 : 4))) + ', minmax(0, 1fr))';

    $('rb-f-title').value = f.title;
    $('rb-f-person').value = f.personId;
    $('rb-f-date').value = f.date;
    $('rb-f-start').value = f.start;
    $('rb-f-end').value = f.end;
    $('rb-f-people').value = '';
    $('rb-f-note').value = '';

    $('rb-overlay').hidden = false;
    document.body.style.overflow = 'hidden';
    renderDialog();
    render();
    $('rb-f-title').focus();
  }

  function closeDialog() {
    if (!state.openRoom) return;
    state.openRoom = null;
    state.form = null;
    state.error = '';
    $('rb-overlay').hidden = true;
    document.body.style.overflow = '';
    render();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function renderDialog() {
    const room = roomById(state.openRoom);
    if (!room) return;
    const form = state.form;
    const roomDay = state.bookings.filter((b) => b.roomId === room.id && b.date === form.date).sort(byStart);
    const slotOk = toMin(form.start) < toMin(form.end);
    const seatSel = room.seatMode ? form.seat : null;
    const relevant = (room.seatMode && seatSel != null) ? roomDay.filter((b) => b.seat === seatSel || b.seat == null) : roomDay;
    const slotClash = slotOk && relevant.some((b) => overlaps(b, form));

    if (room.seatMode) {
      let free = 0;
      $('rb-seats').innerHTML = Array.from({ length: room.seats }, (_, i) => {
        const b = slotOk ? roomDay.find((x) => (x.seat === i || x.seat == null) && overlaps(x, form)) : null;
        const p = b ? person(b.personId) : null;
        const sel = seatSel === i && !b;
        if (!b) free++;
        const sub = b ? (p ? p.name : 'belegt') : (sel ? 'Ausgewählt' : 'Frei');
        const tip = 'Platz ' + (i + 1) + (b ? ': belegt ' + b.start + '–' + b.end + (p ? ' von ' + p.name : '') : ': frei');
        const aria = 'Platz ' + (i + 1) + ', ' + (b ? 'belegt von ' + (p ? p.name : '') + ' ' + b.start + ' bis ' + b.end : 'frei');
        return '<button type="button" class="seat" data-seat="' + i + '"' + (b ? ' disabled' : '') + ' aria-pressed="' + (sel ? 'true' : 'false') + '" aria-label="' + esc(aria) + '" title="' + esc(tip) + '">' +
          '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"></rect><path d="M8 20h8"></path><path d="M12 16v4"></path></svg>' +
          '<span class="sl">Platz ' + (i + 1) + '</span><span class="ss">' + esc(sub) + '</span></button>';
      }).join('');
      $('rb-seat-summary').textContent = free + ' von ' + room.seats + ' frei im Zeitraum';
    }

    $('rb-day-label').textContent = 'Belegung am ' + dayLabel(form.date);
    const slotText = $('rb-slot-text');
    slotText.textContent = !slotOk ? 'Zeit prüfen' : (slotClash ? 'Überschneidung' : 'Zeitraum frei');
    slotText.style.color = (!slotOk || slotClash) ? '#d70015' : '#248a3d';

    let tl = relevant.map((b) => {
      const a = pct(toMin(b.start)), z = pct(toMin(b.end));
      return '<div class="seg" title="' + esc(b.start + '–' + b.end + ' ' + b.title) + '" style="left:' + a.toFixed(2) + '%;width:' + (z - a).toFixed(2) + '%"></div>';
    }).join('');
    if (slotOk) {
      const a = pct(toMin(form.start)), z = pct(toMin(form.end));
      tl += '<div class="slot" style="left:' + a.toFixed(2) + '%;width:' + (z - a).toFixed(2) + '%"></div>';
    }
    $('rb-timeline').innerHTML = tl;
    $('rb-dlg-day').innerHTML = relevant.map((b) => '<span>' + b.start + '–' + b.end + ' · ' + esc(b.title + (b.seat != null ? ', Platz ' + (b.seat + 1) : '')) + ' (' + esc((person(b.personId) || { name: '' }).name) + ')</span>').join('');

    const p = person(form.personId) || people[0];
    $('rb-f-avatar').style.background = p.color;
    $('rb-f-avatar').textContent = p.initials;

    $('rb-dlg-error').hidden = !state.error;
    $('rb-dlg-error').textContent = state.error;
  }

  function setField(k, v) {
    state.form[k] = v;
    state.error = '';
    renderDialog();
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    clearTimeout(toastTimer);
    $('rb-toast-text').textContent = msg;
    $('rb-toast').hidden = false;
    toastTimer = setTimeout(() => { $('rb-toast').hidden = true; }, 3500);
  }

  // ---------- Aktionen ----------
  function submit(e) {
    e.preventDefault();
    const f = state.form;
    const room = roomById(state.openRoom);
    if (!f || !room) return;
    const fail = (msg) => { state.error = msg; renderDialog(); };
    if (!f.title.trim()) return fail('Bitte einen Titel angeben.');
    if (!person(f.personId)) return fail('Bitte eine Person auswählen.');
    if (!f.date) return fail('Bitte ein Datum wählen.');
    if (toMin(f.start) >= toMin(f.end)) return fail('Die Endzeit muss nach der Startzeit liegen.');
    if (room.seatMode && f.seat == null) return fail('Bitte einen freien Platz auswählen.');
    const clash = room.seatMode ? seatBusy(room, f.seat, f) : state.bookings.find((b) => b.roomId === room.id && b.date === f.date && overlaps(b, f));
    if (clash) return fail('Belegt von ' + clash.start + ' bis ' + clash.end + ' („' + clash.title + '“). Bitte eine andere Zeit wählen.');
    state.bookings.push({ id: 'b' + (state.nextId++), roomId: room.id, seat: room.seatMode ? f.seat : null, date: f.date, start: f.start, end: f.end, title: f.title.trim(), personId: f.personId, people: f.people, note: f.note });
    persist();
    const msg = room.name + (room.seatMode ? ', Platz ' + (f.seat + 1) : '') + ' gebucht · ' + f.start + '–' + f.end + ' Uhr';
    closeDialog();
    showToast(msg);
  }

  function cancelBooking(id) {
    const b = state.bookings.find((x) => x.id === id);
    if (!b) return;
    state.bookings = state.bookings.filter((x) => x.id !== id);
    persist();
    render();
    showToast('„' + b.title + '“ storniert');
  }

  // ---------- Events ----------
  $('rb-today').addEventListener('click', () => { state.date = today; render(); });
  $('rb-me').addEventListener('change', (e) => { state.me = e.target.value; persist(); render(); });
  $('rb-segments').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-filter]');
    if (b) { state.filter = b.dataset.filter; render(); }
  });
  $('rb-search').addEventListener('input', (e) => { state.search = e.target.value; render(); });
  $('rb-date').addEventListener('change', (e) => { state.date = e.target.value; render(); });
  $('rb-start').addEventListener('change', (e) => { state.start = e.target.value; render(); });
  $('rb-end').addEventListener('change', (e) => { state.end = e.target.value; render(); });
  plan.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-room]');
    if (b) openRoom(roomById(b.dataset.room));
  });
  $('rb-day-list').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-cancel]');
    if (b) cancelBooking(b.dataset.cancel);
  });

  $('rb-overlay').addEventListener('click', (e) => {
    if (e.target === $('rb-overlay') || e.target.closest('[data-close]')) closeDialog();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.openRoom) closeDialog();
  });
  $('rb-seats').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-seat]');
    if (b && !b.disabled) setField('seat', Number(b.dataset.seat));
  });
  [['rb-f-title', 'title', 'input'], ['rb-f-person', 'personId', 'change'], ['rb-f-date', 'date', 'change'],
   ['rb-f-start', 'start', 'change'], ['rb-f-end', 'end', 'change'], ['rb-f-people', 'people', 'input'], ['rb-f-note', 'note', 'input']]
    .forEach((d) => $(d[0]).addEventListener(d[2], (e) => setField(d[1], e.target.value)));
  $('rb-form').addEventListener('submit', submit);

  render();
})();
