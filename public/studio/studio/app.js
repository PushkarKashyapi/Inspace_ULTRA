/* InspaceCraft Design Studio · customer edition (no 3D engine)
   Pages: the studio (home, needs, package and look, estimate with PDF), package comparison,
   mood board pages, the same room in every package, a 3D design request from the customer's
   own words, and offers. Leads: PDF form to a Google Sheet (studio/config.js submitUrl);
   3D requests to the existing InspaceCraft backend (requestApi). */
(() => {
  'use strict';
  const CAT = window.IC_CATALOG;
  const CFG = Object.assign({ submitUrl: '', requestApi: '', sendPdf: true, showRates: true, whatsapp: '', showSetup: false, staffCodes: [], office: null }, window.IC_CONFIG || {});
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const IMG = n => 'img/' + n + '.jpg';
  const pad = n => String(n).padStart(2, '0');
  const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');

  const BHK = CAT.bhk, STD_AREA = CAT.stdArea, TK = ['b', 's', 'p'], TIERS = CAT.tiers, MATERIALS = CAT.materials;
  const BOARDS = CAT.boards, ITEMS = CAT.items, ROOMS = CAT.rooms, ALT = CAT.alt;
  const SET = { gst: CAT.gst, fee: CAT.fee };
  const PRICES = Object.assign({ ready: Promise.resolve(), status: { source: 'built-in', offers: 0 } }, window.IC_PRICES || {});
  PRICES.sheet = !!(CFG.priceSheet || CFG.offersSheet);
  const STEPS = [['Client info', 'Info'], ['Package room by room', 'Package'], ['Mood board', 'Look'], ['Your estimate', 'Estimate'], ['Materials and services', 'Materials']];
  const NEXT = { 1: 'Next: choose packages', 2: 'Next: pick a mood board', 3: 'See my estimate', 4: 'Save as PDF', 5: 'Save as PDF' };
  const NEXT_SHORT = { 1: 'Next', 2: 'Next', 3: 'Estimate', 4: 'Save PDF', 5: 'Save PDF' };
  const LAST = 5, EST = 4;
  const CALL_TIMES = ['Any time', 'Morning, 10 am to 1 pm', 'Afternoon, 1 to 5 pm', 'Evening, 5 to 8 pm'];
  const VIEWS = ['studio', 'rooms', 'request', 'offers', 'setup'];

  /* ---------------- colours of each mood board ---------------- */
  const SW = {};
  Object.keys(CAT.swatches).forEach(list => CAT.swatches[list].forEach((s, i) => { SW[list + ':' + s.id] = Object.assign({ list, code: CAT.codes[list] + '-' + pad(i + 1) }, s); }));
  const STONE = { b: 'stone_b', s: 'stone_s', p: 'stone_p' };
  function swatch(ref) {
    if (!ref) return null;
    if (ref.indexOf('stone:') === 0) { const id = ref.slice(6); for (const l of ['stone_b', 'stone_s', 'stone_p']) if (SW[l + ':' + id]) return SW[l + ':' + id]; return null; }
    return SW[ref] || null;
  }
  function finishesFor(slot, tier) { const k = CAT.slots[slot].kind; return (k === 'cabinet' || k === 'feature' || k === 'splash') ? CAT.finishes[k][tier] : []; }
  function colourList(slot, tier, f) {
    const meta = CAT.slots[slot];
    if (meta.list === 'stone') return STONE[tier];
    if (meta.kind === 'cabinet' || meta.kind === 'feature') { const fn = f && CAT.finishNames[f]; return fn && fn.wood ? 'wood' : fn && fn.paint ? 'paint' : 'shutter'; }
    if (meta.kind === 'splash') return f === 'glass' ? 'shutter' : 'tile';
    return meta.list;
  }
  function resolve(board, tier, room, slot) {
    const look = (BOARDS[board] || BOARDS.s1).look;
    let v = (look[room] && look[room][slot]) || look.all[slot] || CAT.defaults[slot];
    v = typeof v === 'string' ? { c: v } : v;
    const fins = finishesFor(slot, tier), f = fins.length ? (fins.indexOf(v.f) >= 0 ? v.f : fins[0]) : null;
    const list = colourList(slot, tier, f);
    let s = swatch(v.c);
    if (s && CAT.slots[slot].list === 'stone' && s.list !== list) s = null;
    if (!s) s = SW[list + ':' + CAT.swatches[list][0].id];
    return { hex: s.hex, name: s.name, code: s.code, list: s.list, tex: s.tex || '', wood: !!(f && CAT.finishNames[f].wood), finishName: f ? CAT.finishNames[f].name : '' };
  }
  const vizRoomsFor = c => Object.keys(CAT.vizRooms).filter(k => !(CAT.vizRooms[k].min && c.bhk < CAT.vizRooms[k].min));

  /* ---------------- package for each room ---------------- */
  const roomsFor = c => ROOMS.filter(R => !(R.min && c.bhk < R.min));
  const tierOf = (c, key) => (c.roomTier && TK.indexOf(c.roomTier[key]) >= 0) ? c.roomTier[key] : c.tier;
  const tiersUsed = c => TK.filter(t => roomsFor(c).some(R => tierOf(c, R.key) === t));
  const uniformTier = c => { const u = tiersUsed(c); return u.length === 1 ? u[0] : null; };
  const maxTier = c => { const u = tiersUsed(c); return u[u.length - 1] || c.tier; };
  const pkgLabel = c => { const u = uniformTier(c); return u ? TIERS[u].name : 'Mixed: ' + tiersUsed(c).map(t => TIERS[t].name).join(' and '); };
  const vizTier = (c, room) => tierOf(c, CAT.vizRooms[room].tierOf || room);
  const slotLabel = (room, slot) => { const R = CAT.vizRooms[room]; return (R && R.labels && R.labels[slot]) || CAT.slots[slot].label; };

  /* ---------------- calculator ---------------- */
  /* calc(c) prices each room in its own package; calc(c, t) prices every room in package t */
  function calc(c, t) {
    const b = c.bhk;
    const area = c.area >= 150 ? c.area : STD_AREA[b];
    const f = Math.min(1.6, Math.max(0.7, area / STD_AREA[b]));
    const rooms = [];
    let subtotal = 0;
    for (const R of roomsFor(c)) {
      const rt = t || tierOf(c, R.key), ti = TK.indexOf(rt);
      const lines = [], hidden = [];
      for (const [id, q, extra, scale] of R.lines) {
        if (extra && !c.extras[extra]) continue;
        let qty = q === 'area' ? Math.round(area * 3) : q[b];
        if (!qty) continue;
        if (scale) qty = Math.round(qty * f);
        const it = ITEMS[id], rate = Number(it.r[ti]) || 0;
        const rk = CAT.roomSkip && CAT.roomSkip[R.key];
        if ((CAT.tierSkip && CAT.tierSkip[id] && CAT.tierSkip[id][ti]) || (rk && rk[id] && rk[id][ti])) { hidden.push([id, qty * rate]); continue; }
        const rs = (CAT.roomSpecs || {})[R.key], nm = (CAT.tierItemNames || {})[id], rn = ((CAT.roomItemNames || {})[R.key] || {})[id];
        lines.push({ id, name: (rn && rn[ti]) || (nm && nm[ti]) || it.name, spec: (rs && rs[id] && rs[id][ti]) || it.spec[ti], unit: it.unit, qty, rate, amt: qty * rate });
      }
      /* a hidden item's price goes to the line that covers it (foldInto), so the package total stays the same */
      hidden.forEach(([id, amt]) => {
        let to = id, line = null;
        for (let n = 0; n < 5 && !line; n++) { to = (CAT.foldInto || {})[to]; if (!to) break; line = lines.find(l => l.id === to); }
        line = line || lines[0];
        if (line) { line.amt += amt; line.rate = Math.round(line.amt / line.qty); }
      });
      if (!lines.length) continue;
      const sub = lines.reduce((s, l) => s + l.amt, 0);
      rooms.push({ key: R.key, name: R.name, tier: rt, lines, sub });
      subtotal += sub;
    }
    const fee = Math.round(subtotal * SET.fee / 100), gst = Math.round((subtotal + fee) * SET.gst / 100);
    return { rooms, subtotal, fee, gst, total: subtotal + fee + gst, area };
  }
  function deltaFor(c, key) {
    const on = Object.assign({}, c, { extras: Object.assign({}, c.extras, { [key]: true }) }), off = Object.assign({}, c, { extras: Object.assign({}, c.extras, { [key]: false }) });
    return calc(on).subtotal - calc(off).subtotal;
  }

  /* ---------------- formatting ---------------- */
  const fmtINR = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const fmtRs = n => 'Rs. ' + Math.round(n).toLocaleString('en-IN');
  const fmtNum = n => Math.round(n).toLocaleString('en-IN');
  const fmtL = n => n >= 1e7 ? '₹' + (n / 1e7).toFixed(2) + ' Cr' : '₹' + (n / 1e5).toFixed(1) + ' L';
  const fmtRange = n => '₹' + (n * 0.95 / 1e5).toFixed(1) + ' – ' + (n * 1.08 / 1e5).toFixed(1) + ' L';
  const fmtDate = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const swatchesHTML = B => '<span class="sws">' + B.pal.map(([n, h]) => '<span class="sw" style="background:' + h + '" title="' + esc(n) + '"></span>').join('') + '</span>';
  const tpill = t => '<span class="tpill t-' + t + '">' + TIERS[t].name + '</span>';
  const validMobile = m => (m || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').length === 10;
  const validEmail = e => !e || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const slug = s => String(s || 'home').trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'home';
  const boardsOf = t => Object.keys(BOARDS).filter(k => BOARDS[k].tier === t);

  /* ---------------- the customer's choices (kept on this device) ---------------- */
  const SAVE_FIELDS = ['name', 'mobile', 'email', 'society', 'callTime', 'message', 'locality', 'bhk', 'area', 'purpose', 'possession', 'family', 'extras', 'roomTier', 'priorities', 'tier', 'board', 'boardPicked', 'firstHome', 'distance', 'distKm', 'floorPlan', 'floorPlanName', 'propType', 'familySize'];
  const DEFAULT_BOARD = BOARDS.n1 ? 'n1' : Object.keys(BOARDS)[0];
  function normalize(d) {
    const c = Object.assign({ name: '', mobile: '', email: '', society: '', callTime: CALL_TIMES[0], message: '', locality: 'Kokar', bhk: 1, area: 900, purpose: 'Move in', possession: 'Within 3 months', family: [], extras: {}, roomTier: {}, priorities: [], tier: 's', board: DEFAULT_BOARD, firstHome: false, distance: '', distKm: null, floorPlan: '', floorPlanName: '', propType: 'Flat', familySize: '' }, d || {});
    c.extras = Object.assign({}, CAT.defaultExtras, c.extras || {});
    c.boardPicked = c.boardPicked === true;
    if (!BOARDS[c.board]) c.board = DEFAULT_BOARD;
    if (TK.indexOf(c.tier) < 0) c.tier = 's';
    const rt = c.roomTier || {}; c.roomTier = {};
    ROOMS.forEach(R => { c.roomTier[R.key] = TK.indexOf(rt[R.key]) >= 0 ? rt[R.key] : c.tier; });
    c.bhk = Math.max(0, Math.min(3, Number(c.bhk) || 0));
    c.area = Number(c.area) || STD_AREA[c.bhk];
    c.family = Array.isArray(c.family) ? c.family.slice() : [];
    c.priorities = Array.isArray(c.priorities) ? c.priorities.slice() : [];
    if (CAT.localities.indexOf(c.locality) < 0) c.locality = 'Other';
    if (CALL_TIMES.indexOf(c.callTime) < 0) c.callTime = CALL_TIMES[0];
    ['name', 'mobile', 'email', 'society', 'message', 'floorPlanName'].forEach(k => { c[k] = String(c[k] || ''); });
    c.firstHome = c.firstHome === true;
    if (CAT.distances.indexOf(c.distance) < 0) c.distance = '';
    if (CAT.propertyTypes.indexOf(c.propType) < 0) c.propType = CAT.propertyTypes[0];
    if (CAT.familySizes.indexOf(c.familySize) < 0) c.familySize = '';
    c.distKm = typeof c.distKm === 'number' && isFinite(c.distKm) ? c.distKm : null;
    c.floorPlan = /^data:image\/(jpeg|png);base64,/.test(c.floorPlan || '') ? c.floorPlan : '';
    return c;
  }
  function newQuoteNo() { const d = new Date(); return 'IC-E-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); }
  const LS_KEY = 'inspacecraft-studio-v5';
  let C = normalize({});
  const cur = () => C;
  const state = { view: 'studio', step: 1, mtier: 's', quoteNo: newQuoteNo(), sending: false, status: '', result: null, lastSentKey: '', confirmReset: false, restored: false, board: null, roomKey: 'living', guideKey: 'kitchen', req: { name: '', mobile: '', city: 'Ranchi', room: CAT.requestRooms[0], tier: 's', board: '', prompt: '' }, reqSending: false, reqResult: null, auth: null, gateTab: 'client', gps: '', fpBusy: false };
  /* who is using the studio: a client (name and mobile, no OTP) or an employee showing it to a client (demo code) */
  const AUTH_KEY = 'inspacecraft-studio-auth';
  /* employee codes: the Staff tab of the price sheet if it was read, otherwise studio/config.js */
  let staffCodes = [];
  const readStaffCodes = () => { staffCodes = ((window.IC_CONFIG || {}).staffCodes || CFG.staffCodes || []).map(x => String(x).trim().toUpperCase()).filter(Boolean); };
  readStaffCodes();
  /* a client stays signed in on this device; an employee code is asked again every time the studio is opened (kept only for this tab) */
  function loadAuth() {
    try {
      const st = JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null');
      if (st && st.mode === 'staff' && staffCodes.indexOf(st.code) >= 0) { state.auth = st; return; }
      localStorage.removeItem(AUTH_KEY); /* old client sign-ins no longer open the studio */
    } catch (e) { /* none */ }
  }
  function saveAuth(a) {
    state.auth = a;
    try {
      sessionStorage.removeItem(AUTH_KEY); localStorage.removeItem(AUTH_KEY);
      if (a) (a.mode === 'staff' ? sessionStorage : localStorage).setItem(AUTH_KEY, JSON.stringify(a));
    } catch (e) { /* ignore */ }
  }
  const isStaff = () => !!(state.auth && state.auth.mode === 'staff');
  const entryLabel = () => isStaff() ? 'Employee demo (' + state.auth.code + ')' : 'Client';
  function loadLocal() {
    try {
      const d = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (!d || d.v !== 5 || !d.c) return;
      C = normalize(d.c);
      state.step = Math.max(1, Math.min(LAST, Number(d.step) || 1));
      if (d.quoteNo) state.quoteNo = String(d.quoteNo);
      state.lastSentKey = String(d.lastSentKey || '');
      state.restored = true;
    } catch (e) { /* storage unavailable: start fresh */ }
  }
  let lsTimer = 0;
  function persist() {
    clearTimeout(lsTimer);
    lsTimer = setTimeout(() => {
      const put = skipPlan => { const c = {}; SAVE_FIELDS.forEach(k => { c[k] = C[k]; }); if (skipPlan) c.floorPlan = ''; localStorage.setItem(LS_KEY, JSON.stringify({ v: 5, c, step: state.step, quoteNo: state.quoteNo, lastSentKey: state.lastSentKey })); };
      try { put(false); } catch (e) { try { put(true); } catch (e2) { /* nothing to keep */ } }
    }, 400);
  }
  function startOver() {
    try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ }
    C = normalize({});
    Object.assign(state, { step: 1, mtier: 's', quoteNo: newQuoteNo(), result: null, lastSentKey: '', confirmReset: false, restored: false });
    goView('studio'); toast('Started a new estimate');
  }

  /* ---------------- studio steps ---------------- */
  function navRow(step) {
    return '<div class="navrow">' + (step > 1 ? '<button type="button" class="btn ghost" data-act="go" data-step="' + (step - 1) + '">Back</button>' : '<span></span>') +
      '<button type="button" class="btn" data-act="next">' + NEXT[step] + '</button></div>';
  }
  function field(id, label, control) { return '<div class="field"><label for="f-' + id + '">' + label + '</label>' + control + '</div>'; }
  function selectHTML(id, opts, v, attr) { return '<select id="' + id + '" ' + attr + '>' + opts.map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>'; }
  function chip(group, x, on) { return '<button type="button" class="opt" data-act="chip" data-g="' + group + '" data-v="' + esc(x) + '" aria-pressed="' + on + '">' + esc(x) + '</button>'; }
  function resetHTML() {
    return state.confirmReset
      ? '<div class="reset-row"><span class="hint">Clear this estimate and start again?</span><button type="button" class="btn sm" data-act="resetyes">Yes, start over</button><button type="button" class="link" data-act="resetno">Keep it</button></div>'
      : '<button type="button" class="link quiet" data-act="reset">Start a new estimate</button>';
  }
  function stepHome(c) {
    const staff = isStaff();
    const kmNote = c.distKm != null ? 'About ' + c.distKm + ' km from our office, measured in a straight line from your location.' : 'Select a range, or use your current location.';
    const opt = (list, v, blank) => (blank ? '<option value=""' + (v ? '' : ' selected') + '>' + esc(blank) + '</option>' : '') + list.map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('');
    return '<div class="panel">' +
      (state.restored ? '<div class="note ok"><div><b>Welcome back.</b> Your details have been restored on this device.</div><div class="reset-slot">' + resetHTML() + '</div></div>' : '') +
      '<div class="p-head"><div><h2>Client details</h2><p class="lead">' + (staff ? 'Enter the details shared by the client. Name and mobile number are optional for a demo.' : 'Share a few details about your home. Your estimate updates as you go, and nothing is sent until you save your PDF.') + '</p></div></div>' +
      '<form class="stack" novalidate>' +
      '<div class="fgrid three">' +
      lf('name', 'Full name' + (staff ? ' (optional)' : ''), 'text', 'name', c.name, 'Enter full name') +
      lf('mobile', 'Mobile number' + (staff ? ' (optional)' : ''), 'tel', 'tel', c.mobile, '10-digit mobile number', 'tel') +
      lf('email', 'Email address (optional)', 'email', 'email', c.email, 'name@example.com', 'email') +
      '</div>' +
      '<div class="fgrid">' +
      lf('society', 'Project or building name (optional)', 'text', 'address-line1', c.society, 'Building name and tower') +
      '<div class="field"><label for="f-familySize">Number of family members</label><select id="f-familySize" data-f="familySize">' + opt(CAT.familySizes, c.familySize, 'Select') + '</select></div>' +
      '</div>' +
      '<div class="field"><span class="lbl">Property type</span><div class="seg">' + CAT.propertyTypes.map(x => '<button type="button" class="opt" data-act="ptype" data-v="' + esc(x) + '" aria-pressed="' + (c.propType === x) + '">' + esc(x) + '</button>').join('') + '</div></div>' +
      '<div class="field"><span class="lbl">Configuration</span><div class="seg">' + BHK.map((x, i) => '<button type="button" class="opt" data-act="bhk" data-v="' + i + '" aria-pressed="' + (c.bhk === i) + '">' + x + '</button>').join('') + '</div></div>' +
      '<div class="fgrid three">' +
      field('area', 'Carpet area (sq ft)', '<input id="f-area" data-f="area" type="number" min="200" max="6000" step="10" inputmode="numeric" value="' + c.area + '"><p class="hint">Typical ' + BHK[c.bhk] + ': ' + fmtNum(STD_AREA[c.bhk]) + ' sq ft. If unsure, keep the typical size.</p>') +
      field('locality', 'Locality', selectHTML('f-locality', CAT.localities, c.locality, 'data-f="locality"')) +
      field('possession', 'Expected possession', selectHTML('f-possession', CAT.possession, c.possession, 'data-f="possession"')) +
      '</div>' +
      '<div class="fgrid">' +
      '<div class="field"><label for="f-distance">Distance from our Kokar office</label><select id="f-distance" data-f="distance">' + opt(CAT.distances, c.distance, 'Select distance') + '</select>' +
      '<p class="hint" id="gps-msg">' + esc(state.gps && state.gps !== 'busy' ? state.gps : kmNote) + ' This does not affect the price.</p></div>' +
      '<div class="field"><span class="lbl">Or detect it</span><div class="seg"><button type="button" class="opt gps" data-act="gps"' + (state.gps === 'busy' ? ' disabled' : '') + '>' + (state.gps === 'busy' ? 'Locating…' : '◎ Use current location') + '</button></div></div>' +
      '</div>' +
      '<label class="chk"><input type="checkbox" data-act="firsthome"' + (c.firstHome ? ' checked' : '') + '><span>This is the client’s first home</span></label>' +
      '<div class="field"><span class="lbl">Floor plan (optional)</span>' +
      (c.floorPlan
        ? '<div class="fp"><img src="' + c.floorPlan + '" alt="Floor plan"><div><b>' + esc(c.floorPlanName || 'Floor plan') + '</b><p class="hint">Included in the PDF so our designer can review the layout.</p><div class="row-btns"><label class="btn ghost sm fp-btn">Replace<input type="file" accept="image/png,image/jpeg" data-fp="1" class="sr"></label><button type="button" class="link" data-act="fpdel">Remove</button></div></div></div>'
        : '<label class="fp-drop"><input type="file" accept="image/png,image/jpeg" data-fp="1" class="sr"><b>' + (state.fpBusy ? 'Uploading floor plan…' : 'Upload a floor plan') + '</b><span class="hint">PNG or JPEG. Optional.</span></label>') +
      '<p class="err" id="fp-err" hidden></p></div>' +
      '<div class="matters"><h3 class="gt">What matters most to you</h3><div class="seg">' + CAT.priorities.map(p => chip('priorities', p, c.priorities.indexOf(p) >= 0)).join('') + '</div>' +
      '<div class="field mt"><label for="l-message">Other requirements (optional)</label><textarea id="l-message" data-lf="message" rows="2" placeholder="For example: a study corner in the living room, extra storage in the kitchen">' + esc(c.message) + '</textarea></div>' +
      '<p class="hint mt">Our designer reviews these before the call. They do not affect the price.</p></div>' +
      '</form>' + navRow(1) + '</div>';
  }
  function validateClient() {
    ['name', 'mobile', 'email'].forEach(k => setLeadErr(k, ''));
    let first = null;
    const staff = isStaff();
    if (!staff && C.name.trim().length < 2) { setLeadErr('name', 'Enter your name.'); first = first || 'name'; }
    if ((!staff || C.mobile.trim()) && !validMobile(C.mobile)) { setLeadErr('mobile', 'Enter a 10-digit mobile number.'); first = first || 'mobile'; }
    if (!validEmail(C.email.trim())) { setLeadErr('email', 'Check the email address, or leave it empty.'); first = first || 'email'; }
    if (first) { const el = $('#l-' + first); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } return false; }
    return true;
  }
  function kmBetween(a, b) {
    const r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(h));
  }
  const onStep1 = () => state.view === 'studio' && state.auth && state.step === 1;
  function useLocation() {
    const c = cur();
    if (!navigator.geolocation || !CFG.office) { state.gps = 'Location is not available on this device. Pick a distance instead.'; renderStudio(); return; }
    state.gps = 'busy'; renderStudio();
    navigator.geolocation.getCurrentPosition(pos => {
      const km = Math.round(kmBetween(CFG.office, { lat: pos.coords.latitude, lng: pos.coords.longitude }) * 10) / 10;
      c.distKm = km; c.distance = km <= 7 ? CAT.distances[0] : km <= 20 ? CAT.distances[1] : km <= 50 ? CAT.distances[2] : CAT.distances[3];
      state.gps = ''; persist(); if (onStep1()) renderStudio();
    }, err => {
      state.gps = err && err.code === 1 ? 'Location permission was not given. Pick a distance instead.' : 'We could not find your location. Pick a distance instead.';
      if (onStep1()) renderStudio();
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }
  function addFloorPlan(file) {
    const c = cur();
    const fail = m => { state.fpBusy = false; if (onStep1()) renderStudio(); const e = $('#fp-err'); if (e) { e.textContent = m; e.hidden = false; } };
    if (!file) return;
    if (!/^image\/(png|jpeg)$/.test(file.type)) { fail('Please choose a PNG or JPEG image.'); return; }
    if (file.size > 15 * 1024 * 1024) { fail('This image is larger than 15 MB. Please choose a smaller one.'); return; }
    state.fpBusy = true; renderStudio();
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h);
      URL.revokeObjectURL(url);
      c.floorPlan = cv.toDataURL('image/jpeg', 0.82); c.floorPlanName = file.name.slice(0, 80);
      state.fpBusy = false; persist(); if (onStep1()) renderStudio(); toast('Floor plan added');
    };
    im.onerror = () => { URL.revokeObjectURL(url); fail('This image could not be opened. Please try another file.'); };
    im.src = url;
  }
  function stepPackage(c) {
    const b = c.bhk, u = uniformTier(c), q = calc(c);
    const rows = roomsFor(c).map(R => {
      const t = tierOf(c, R.key), r = q.rooms.find(x => x.key === R.key);
      const names = [];
      R.lines.forEach(([id, qty, extra]) => { if (qty[b] && (!extra || c.extras[extra])) { const n = ITEMS[id].name; if (names.indexOf(n) < 0) names.push(n); } });
      /* each item with the description for the package picked for this room (from the owner's sheet) */
      const desc = r ? '<ul class="rp-spec">' + r.lines.map(l => '<li><b>' + esc(l.name) + ':</b> ' + esc(l.spec) + '</li>').join('') + '</ul>' : '<span>' + esc(names.join(', ')) + '</span>';
      return '<div class="rp-row"><div class="rp-name"><b>' + esc(R.name) + '</b>' + desc + '</div>' +
        '<label class="sr" for="rt-' + R.key + '">Package for ' + esc(R.name) + '</label>' +
        '<select id="rt-' + R.key + '" class="rp-sel t-' + t + '" data-rt="' + R.key + '">' + TK.map(x => '<option value="' + x + '"' + (x === t ? ' selected' : '') + '>' + TIERS[x].name + '</option>').join('') + '</select>' +
        '<span class="rp-amt">' + (r ? fmtINR(r.sub) : '') + '</span></div>';
    }).join('');
    const tiles = CAT.extras.map(x => '<button type="button" class="tile" data-act="extra" data-v="' + x.key + '" aria-pressed="' + !!c.extras[x.key] + '">' +
      '<span class="art"><img src="' + IMG(x.img) + '" alt=""></span>' +
      '<span class="meta"><span class="nm">' + esc(x.name) + '<sup class="tc">*</sup></span><span class="wh">' + esc(x.where) + '</span><span class="delta">+' + fmtINR(deltaFor(c, x.key)) + '</span></span>' +
      '<span class="check" aria-hidden="true">✓</span></button>').join('');
    /* the false ceiling card carries its note in a round (i) button that opens on hover or tap */
    const tip = x => /ceiling/i.test(x.name) ? '<span class="itip"><button type="button" class="itip-btn" aria-label="About the false ceiling" aria-describedby="tip-ceiling">i</button><span class="itip-pop" role="tooltip" id="tip-ceiling"><b>False ceiling:</b> ' + esc(CAT.ceilingNote) + '</span></span>' : '';
    const incl = CAT.included.map(x => '<figure' + (tip(x) ? ' class="has-tip"' : '') + '><img src="' + IMG(x.img) + '" alt="">' + tip(x) + '<figcaption>' + esc(x.name) + '<sup class="tc">*</sup>' + (x.note ? '<small>' + esc(x.note) + '</small>' : '') + '</figcaption></figure>').join('');
    return '<div class="panel"><div class="p-head"><div><h2>Choose your package room by room</h2><p class="lead">Your choice can be different for every room. Prices are for your ' + BHK[b] + ' and before GST.</p></div>' +
      '<div class="row-btns"><button type="button" class="btn ghost sm" data-act="tostep" data-step="5">Know your materials and services</button></div></div>' +
      '<div class="stack">' +
      '<div><h3 class="gt">Included in every package</h3><div class="incl">' + incl + '</div><p class="hint mt tc-note">* Terms and conditions apply.</p></div>' +
      '<div class="rp-all"><span class="lbl">Set every room to</span><div class="seg">' + TK.map(t => '<button type="button" class="opt" data-act="alltier" data-v="' + t + '" aria-pressed="' + (u === t) + '">' + TIERS[t].name + '</button>').join('') + '</div></div>' +
      '<div class="rp">' + rows + '</div>' +
      '<div><h3 class="gt">Additionally, what you want</h3><div class="tiles">' + tiles + '</div><p class="hint mt">Each one is priced in the package you chose for that room.</p><p class="hint tc-note">* Terms and conditions apply.</p></div>' +
      '</div>' + navRow(2) + '</div>';
  }

  /* ---------------- mood board collage ---------------- */
  function matCss(r) {
    const h = r.hex;
    if (r.wood || r.list === 'wood' || r.tex === 'planks') return 'background:repeating-linear-gradient(100deg,rgba(0,0,0,.09) 0 2px,transparent 2px 9px),linear-gradient(160deg,' + h + ',' + h + 'cc)';
    if (r.tex === 'veined' || r.tex === 'marble' || r.tex === 'darkvein') return 'background:linear-gradient(125deg,transparent 38%,rgba(110,110,110,.35) 39%,transparent 41%),linear-gradient(35deg,transparent 62%,rgba(110,110,110,.25) 63%,transparent 64%),' + h;
    if (r.tex === 'speckle') return 'background:radial-gradient(rgba(0,0,0,.25) 1px,transparent 1.6px) 0 0/6px 6px,radial-gradient(rgba(255,255,255,.35) 1px,transparent 1.6px) 3px 3px/7px 7px,' + h;
    if (r.list === 'fabric') return 'background:radial-gradient(rgba(255,255,255,.28) 1px,transparent 1.5px) 0 0/5px 5px,linear-gradient(160deg,' + h + ',' + h + 'dd)';
    return 'background:linear-gradient(160deg,' + h + ',' + h + 'dd)';
  }
  function boardMats(id) {
    const t = BOARDS[id].tier;
    return [['living', 'sofa'], ['living', 'storage'], ['kitchen', 'counter']].map(([room, slot]) => Object.assign({ label: slotLabel(room, slot) }, resolve(id, t, room, slot)));
  }
  function collageHTML(id, big) {
    const B = BOARDS[id];
    if (B.full) return '<div class="mbc full' + (big ? ' big' : '') + '"><img src="' + IMG(B.full) + '" alt="' + esc(B.name + ' mood board: ' + B.note) + '"></div>';
    const im = B.imgs;
    return '<div class="mbc' + (big ? ' big' : '') + (im[2] ? '' : ' two') + '">' +
      '<div class="mbc-h"><span class="mbc-t">Mood board</span><span class="mbc-s">' + esc(B.sub || B.name) + '</span></div>' +
      '<div class="mbc-g">' +
      '<div class="mbc-side"><div class="mbc-dots">' + B.pal.slice(0, 3).map(([n, h]) => '<i style="background:' + h + '" title="' + esc(n) + '"></i>').join('') + '</div>' +
      boardMats(id).map(m => '<span class="mbc-mat" style="' + matCss(m) + '" title="' + esc(m.label + ': ' + m.name) + '"></span>').join('') + '</div>' +
      '<img class="mbc-main" src="' + IMG(im[0]) + '" alt="' + esc(ALT[im[0]] || '') + '">' +
      (im[1] ? '<img class="mbc-a" src="' + IMG(im[1]) + '" alt="' + esc(ALT[im[1]] || '') + '">' : '<span class="mbc-a mbc-fill" style="background:' + B.pal[1][1] + '"></span>') +
      (im[2] ? '<img class="mbc-b" src="' + IMG(im[2]) + '" alt="' + esc(ALT[im[2]] || '') + '">' : '') +
      '</div></div>';
  }
  function boardCard(id, c) {
    const B = BOARDS[id], sel = c.boardPicked && c.board === id;
    return '<div class="board' + (sel ? ' is-sel' : '') + '">' +
      '<a class="mbc-link" href="#board-' + id + '" aria-label="Open the ' + esc(B.name) + ' mood board">' + collageHTML(id) + '</a>' +
      '<div class="bmeta"><div class="brow"><h4>' + esc(B.name) + '</h4>' + swatchesHTML(B) + '</div><p class="bnote">' + esc(B.note) + '</p>' +
      '<p class="hint">Popular with ' + TIERS[B.tier].name + '</p>' +
      '<div class="bact"><a class="link" href="#board-' + id + '">Open mood board</a>' +
      '<button type="button" class="btn sm' + (sel ? '' : ' ghost') + '" data-act="pick" data-v="' + id + '" aria-pressed="' + sel + '">' + (sel ? 'Selected' : 'Choose this look') + '</button></div></div></div>';
  }
  function stepBoard(c) {
    return '<div class="panel"><div class="p-head"><div><h2>Pick a mood board</h2><p class="lead">Every mood board works with every package. Pick the look you like. Colours and finishes follow the package you chose for each room.</p></div></div>' +
      '<div class="mb-grid">' + Object.keys(BOARDS).map(id => boardCard(id, c)).join('') + '</div>' + navRow(3) + '</div>';
  }
  function scheduleHTML(c) {
    const rooms = vizRoomsFor(c), n = rooms.reduce((s, r) => s + CAT.vizRooms[r].slots.length, 0);
    return '<details class="sched"><summary><span>Colours and finishes in your look</span><span class="hint">' + n + ' choices across ' + rooms.length + ' rooms</span></summary>' +
      '<div class="tbl-wrap"><table class="cmp sch"><thead><tr><th scope="col">Room</th><th scope="col">Element</th><th scope="col">Colour</th><th scope="col">Finish</th></tr></thead><tbody>' +
      rooms.map(room => CAT.vizRooms[room].slots.map((s, i) => {
        const r = resolve(c.board, vizTier(c, room), room, s);
        return '<tr>' + (i === 0 ? '<th scope="rowgroup" rowspan="' + CAT.vizRooms[room].slots.length + '">' + esc(CAT.vizRooms[room].label) + '</th>' : '') +
          '<td>' + esc(slotLabel(room, s)) + '</td><td><span class="sch-c"><i class="chipc" style="--sw:' + r.hex + '"></i>' + esc(r.name) + ' <small>' + esc(r.code) + '</small></span></td><td>' + esc(r.finishName || '—') + '</td></tr>';
      }).join('')).join('') + '</tbody></table></div></details>';
  }
  const sendOn = () => !!CFG.submitUrl || CFG.showSetup;
  function waLink(text) {
    if (!CFG.whatsapp) return '';
    return '<a class="btn ghost" href="https://wa.me/' + encodeURIComponent(CFG.whatsapp) + '?text=' + encodeURIComponent(text || ('Hi InspaceCraft, I made an estimate in your Design Studio (' + state.quoteNo + '). Please call me back.')) + '" target="_blank" rel="noopener">Chat on WhatsApp</a>';
  }
  function lf(id, label, type, ac, value, ph, mode) {
    return '<div class="field"><label for="l-' + id + '">' + label + '</label><input id="l-' + id + '" data-lf="' + id + '" type="' + type + '" autocomplete="' + ac + '"' + (mode ? ' inputmode="' + mode + '"' : '') + ' value="' + esc(value) + '" placeholder="' + esc(ph) + '"><p class="err" id="le-' + id + '" hidden></p></div>';
  }
  function resultHTML() {
    const r = state.result;
    if (!r) return '';
    const copy = {
      sent: ['ok', 'Your PDF is saved, and InspaceCraft has your details. A designer will call you soon.'],
      skip: ['ok', 'Your PDF is saved. InspaceCraft already has these details from your last save.'],
      off: ['ok', 'Your PDF is saved.' + (CFG.showSetup ? ' The Google Sheet link is not connected yet, so these details were not sent.' : '')],
      preview: ['ok', 'Your PDF is saved.' + (CFG.showSetup ? ' Sending works on your website; this preview inside Claude blocks outside connections.' : '')],
      failed: ['warn', 'Your PDF is saved, but your details could not be sent. Please call us on ' + CAT.brand.phone + ' or message us on WhatsApp.'],
      declined: ['warn', 'The PDF was not saved, so nothing was sent. Press Save as PDF to try again.'],
      error: ['warn', 'The PDF could not be created. Check your internet connection and try again.']
    }[r] || ['warn', 'Something went wrong. Please try again.'];
    return '<div class="note ' + copy[0] + '" role="status"><div>' + esc(copy[1]) + '</div></div>';
  }
  function leadHTML(c) {
    return '<section class="lead-box" id="lead" aria-labelledby="lead-h">' +
      '<div class="lead-head"><p class="gt">Estimate ' + esc(state.quoteNo) + '</p><h3 id="lead-h">Save your estimate as a PDF</h3><p class="lead">The PDF has your package, look, colours and the full estimate.' + (sendOn() ? ' A copy goes to InspaceCraft so a designer can call you with a free site visit.' : '') + '</p></div>' +
      '<form id="f-lead" class="stack" novalidate>' +
      '<div class="lead-for"><span>Prepared for <b>' + esc(c.name.trim() || 'Client') + '</b>' + [c.mobile.trim(), c.email.trim()].filter(Boolean).map(x => ' · ' + esc(x)).join('') + '</span><button type="button" class="link" data-act="go" data-step="1">Edit details</button></div>' +
      '<div class="hp" aria-hidden="true"><label for="l-website">Leave this empty</label><input id="l-website" name="website" tabindex="-1" autocomplete="off"></div>' +
      '<div class="lead-act"><button type="submit" class="btn" id="pdf-btn"' + (state.sending ? ' disabled' : '') + '>' + (state.sending ? esc(state.status || 'Preparing…') : 'Save as PDF') + '</button>' + waLink() + '</div>' +
      (sendOn() ? '<p class="hint">By saving, you agree that InspaceCraft can call or message you about this estimate.</p>' : '') +
      '</form><div id="lead-result">' + resultHTML() + '</div><div class="reset-slot lead-reset">' + resetHTML() + '</div></section>';
  }
  function stepEstimate(c) {
    const q = calc(c), B = BOARDS[c.board], T = TIERS[maxTier(c)], u = uniformTier(c);
    const today = new Date(), valid = new Date(today.getTime() + 15 * 864e5);
    const rooms = q.rooms.map((r, ri) =>
      '<details' + (ri === 0 ? ' open' : '') + '><summary><span class="rn">' + r.name + ' ' + tpill(r.tier) + '</span><span class="rs">' + fmtINR(r.sub) + '</span></summary>' +
      '<div class="row hdr"><span>#</span><span>Item and specification</span><span class="r">Qty</span><span class="r">Rate</span><span class="r">Amount</span></div>' +
      r.lines.map((l, i) => {
        const qs = fmtNum(l.qty) + ' ' + l.unit;
        return '<div class="row"><span class="num">' + (ri + 1) + '.' + (i + 1) + '</span><span class="item"><b>' + l.name + '</b><span class="spec">' + esc(l.spec) + '</span><span class="calc">' + qs + (CFG.showRates ? ' × ' + fmtINR(l.rate) : '') + '</span></span><span class="qty">' + qs + '</span><span class="rate">' + (CFG.showRates ? fmtINR(l.rate) : '') + '</span><span class="amt">' + fmtINR(l.amt) + '</span></div>';
      }).join('') + '</details>').join('');
    return '<div class="panel quote' + (CFG.showRates ? '' : ' no-rates') + '">' +
      '<h3 class="sec q-cards-h">Choose your package</h3>' + pkgCardsHTML(c) +
      '<div class="q-top"><div class="q-brand"><span class="plate"><img class="qlogo" src="img/logo.png" alt="InspaceCraft"></span><div><h2>Your estimate</h2><p class="lead">Complete home interiors · ' + esc(pkgLabel(c)) + '</p></div></div>' +
      '<dl class="q-meta"><div><dt>Estimate no.</dt><dd>' + esc(state.quoteNo) + '</dd></div><div><dt>Date</dt><dd>' + fmtDate(today) + '</dd></div><div><dt>Valid till</dt><dd>' + fmtDate(valid) + '</dd></div></dl></div>' +
      '<div class="q-parties">' +
      '<div><p class="gt">Your home</p><p class="strong">' + BHK[c.bhk] + ' · ' + fmtNum(q.area) + ' sq ft</p><p>' + esc(c.locality) + ', Ranchi · ' + esc(c.propType) + '</p>' + (c.firstHome || c.distance ? '<p>' + esc([c.firstHome ? 'First home' : '', distText(c)].filter(Boolean).join(' · ')) + '</p>' : '') + '</div>' +
      '<div><p class="gt">Package</p><p class="strong">' + esc(pkgLabel(c)) + '</p><p>Ready in ' + T.days + ' days' + (u ? ' · ' + T.warranty + ' warranty' : '') + '</p>' + (u ? (CAT.tierNotes || []).filter(n => n[1][TK.indexOf(u)]).map(n => '<p>' + esc(n[0] + ': ' + n[1][TK.indexOf(u)]) + '</p>').join('') : '') + '</div>' +
      '<div><p class="gt">Your look</p><div class="q-look"><img src="' + IMG(B.imgs[0]) + '" alt="' + esc(ALT[B.imgs[0]] || '') + '"><div><p class="strong">' + esc(B.name) + '</p>' + swatchesHTML(B) + '</div></div></div>' +
      '</div>' +
      '<div class="q-sum"><div class="gcell"><span>Estimated total</span><b>' + fmtINR(q.total) + '</b><small>About ' + fmtINR(q.total / q.area) + ' per sq ft</small></div>' +
      '<div><span>Subtotal</span><b>' + fmtINR(q.subtotal) + '</b></div><div><span>GST ' + SET.gst + '%</span><b>' + fmtINR(q.gst) + '</b></div><div><span>Ready in</span><b>' + T.days + ' days</b></div></div>' +
      '<p class="hint mt">This estimate uses standard sizes for a ' + BHK[c.bhk] + '. Your final quote follows a free site visit and measurement.</p>' +
      '<p class="hint"><a class="link" href="#" data-act="tostep" data-step="2">Change the package room by room</a></p>' +
      leadHTML(c) +
      '<div class="q-vis"><div class="q-vis-mb"><h3 class="sec">Your look: ' + esc(B.name) + '</h3><a class="q-mb" href="#board-' + c.board + '">' + collageHTML(c.board) + '</a></div>' +
      '<div class="q-vis-pkg"><h3 class="sec">Your package' + (u ? ': ' + TIERS[u].name : '') + '</h3><div class="q-pkg">' +
      (u ? ['living', 'kitchen', 'bedroom'].map(r => [r, u]) : tiersUsed(c).map(t => ['living', t])).map(([r, t]) => {
        const n = TIERS[t].name, rn = { living: 'Living room', kitchen: 'Kitchen', bedroom: 'Bedroom' }[r];
        return '<figure><img src="img/compare/' + r + '-' + n.toLowerCase() + '.webp" alt="' + rn + ' in the ' + n + ' package" loading="lazy"><figcaption>' + rn + (u ? '' : ' · ' + n) + '</figcaption></figure>';
      }).join('') + '</div><p class="hint">Sample photos of the package. Your design follows your chosen look.</p></div></div>' + scheduleHTML(c) +
      '<h3 class="sec">What the estimate covers</h3><div class="boq">' + rooms + '</div>' +
      '<div class="q-bottom"><div>' +
      '<h3 class="sec">Payment schedule</h3><div class="pay">' + CAT.pay.map(([p, l]) => '<div><b>' + p + '%</b><span>' + l + '</span><em>' + fmtINR(q.total * p / 100) + '</em></div>').join('') + '</div>' +
      '<h3 class="sec">Not included</h3><ul class="ticks">' + CAT.notIncluded.filter(x => x.indexOf('3D') < 0).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      '</div><dl class="q-totals">' +
      '<div><dt>Subtotal</dt><dd>' + fmtINR(q.subtotal) + '</dd></div>' +
      '<div><dt>Design and project management</dt><dd>' + (q.fee ? fmtINR(q.fee) : 'Included') + '</dd></div>' +
      '<div><dt>GST ' + SET.gst + '%</dt><dd>' + fmtINR(q.gst) + '</dd></div>' +
      '<div class="gtot"><dt>Estimated total</dt><dd>' + fmtINR(q.total) + '</dd></div>' +
      '</dl></div>' +
      (c.floorPlan ? '<h3 class="sec">Your floor plan</h3><div class="fp big"><img src="' + c.floorPlan + '" alt="Your floor plan"></div>' : '') +
      '<div class="q-3d"><div><p class="gt">Free</p><h3>See your room in 3D</h3><p>Describe the room in your own words and our designers make a 3D design of it for your home.</p></div><a class="btn" href="#request">Request a 3D design</a></div>' +
      '<div class="navrow"><button type="button" class="btn ghost" data-act="go" data-step="3">Back</button><button type="button" class="btn ghost" data-act="tostep" data-step="5">Next: know your materials and services</button></div>' +
      '</div>';
  }
  const distText = c => c.distKm != null ? 'About ' + c.distKm + ' km from our office' : c.distance ? c.distance + ' of our office' : '';
  function asideHTML(c) {
    const B = BOARDS[c.board], totals = TK.map(t => calc(c, t).total), max = Math.max.apply(null, totals), q = calc(c), u = uniformTier(c);
    return '<div class="sum">' +
      '<p class="gt"><span>Your home</span><span class="badge ok">Kept on this device</span></p>' +
      '<div><p class="sname">' + BHK[c.bhk] + ' · ' + fmtNum(q.area) + ' sq ft</p><p class="ssub">' + esc(c.locality) + ', Ranchi · ' + esc(c.propType) + '</p></div>' +
      (c.boardPicked
        ? '<div class="slook"><img src="' + IMG(B.imgs[0]) + '" alt="' + esc(ALT[B.imgs[0]] || '') + '"><div>' + (u ? tpill(u) : '<span class="tpill t-mix">' + esc(pkgLabel(c)) + '</span>') + '<b>' + esc(B.name) + '</b>' + swatchesHTML(B) + '</div></div>'
        : '<div>' + (u ? tpill(u) : '<span class="tpill t-mix">' + esc(pkgLabel(c)) + '</span>') + '</div>') +
      '<div class="stot"><span>Estimated total</span><b>' + fmtINR(q.total) + '</b><small>Incl. GST · about ' + fmtINR(q.total / q.area) + ' per sq ft</small></div>' +
      '<div class="bars" role="group" aria-label="Switch package">' + TK.map((t, i) => '<button type="button" class="bar' + (u === t ? ' on' : '') + '" data-act="qtier" data-v="' + t + '"><span class="bl">' + TIERS[t].name + '</span><span class="bt"><span style="width:' + (totals[i] / max * 100).toFixed(1) + '%"></span></span><span class="bv">' + fmtL(totals[i]) + '</span></button>').join('') + '</div>' +
      '<button type="button" class="btn full" data-act="next">' + NEXT[state.step] + '</button>' +
      '<div class="reset-slot">' + resetHTML() + '</div></div>';
  }
  function renderMbar() {
    const c = cur(), B = BOARDS[c.board], el = $('#mbar');
    if (state.view !== 'studio') { el.innerHTML = ''; return; }
    const u = uniformTier(c);
    el.innerHTML = '<div><span class="mb-t">' + (u ? TIERS[u].name : 'Mixed') + (c.boardPicked ? ' · ' + esc(B.name) : '') + '</span><b>' + fmtINR(calc(c).total) + '</b></div><button type="button" class="btn" data-act="next"' + (state.sending ? ' disabled' : '') + '>' + (state.sending ? 'Saving…' : NEXT_SHORT[state.step]) + '</button>';
  }
  function navCurrent(v) {
    v = v || state.view;
    const cur = v === 'board' || v === 'gate' ? 'studio' : v;
    $$('[data-nav]').forEach(a => a.setAttribute('aria-current', String(a.dataset.nav === cur)));
  }
  function renderStudio() {
    navCurrent();
    const c = cur();
    $('#steps').innerHTML = STEPS.map(([l, s], i) => {
      const n = i + 1, done = n < state.step;
      return '<li><button type="button" class="step' + (done ? ' done' : '') + '" data-act="go" data-step="' + n + '"' + (state.step === n ? ' aria-current="step"' : '') + '><span class="n">' + (done ? '✓' : n) + '</span><span class="l">' + l + '</span><span class="s">' + s + '</span></button></li>';
    }).join('');
    $('#stepbody').innerHTML = [null, stepHome, stepPackage, stepBoard, stepEstimate, stepKnow][state.step](c);
    const who = $('#who');
    if (who) who.innerHTML = state.auth ? '<span>' + (isStaff() ? '<b>Employee demo</b> · code ' + esc(state.auth.code) : 'Signed in as <b>' + esc(C.name || 'client') + '</b>') + '</span><button type="button" class="link quiet" data-act="signout">' + (isStaff() ? 'End demo' : 'Not you? Sign out') + '</button>' : '';
    $('#aside').innerHTML = asideHTML(c);
    renderMbar();
  }
  function renderLive() { const a = $('#aside'); if (a) a.innerHTML = asideHTML(cur()); renderMbar(); }
  function refreshReset() { $$('.reset-slot').forEach(el => { el.innerHTML = resetHTML(); }); }

  /* ---------------- page: compare packages ---------------- */
  /* the three package cards (price, photo, choose button), shown at the top of Your estimate */
  function pkgCardsHTML(c) {
    const qs = TK.map(t => calc(c, t)), u = uniformTier(c);
    return '<div class="cmp-cards q-cards">' + TK.map((t, i) => {
        const T = TIERS[t];
        return '<article class="cmp-card' + (u === t ? ' is-sel' : '') + '"><div class="tname cmp-top"><h3>' + T.name + '</h3><span class="tag' + (t === 's' ? ' hot' : '') + '">' + T.tag + '</span></div><img src="img/compare/living-' + T.name.toLowerCase() + '.webp" alt="Living room in the ' + T.name + ' package" loading="lazy">' +
          '<div class="cmp-body">' +
          '<p class="price">' + fmtINR(qs[i].total) + '</p><p class="psub">About ' + fmtINR(qs[i].total / qs[i].area) + ' per sq ft</p>' +
          '<button type="button" class="btn sm' + (u === t ? '' : ' ghost') + '" data-act="choosetier" data-v="' + t + '">' + (u === t ? 'Your package' : 'Choose ' + T.name + ' for every room') + '</button></div></article>';
      }).join('') + '</div>';
  }
  function stepKnow(c) {
    const qs = TK.map(t => calc(c, t)), u = uniformTier(c), sel = t => u === t ? ' class="sel"' : '';
    const roomKeys = qs[1].rooms.map(r => r.key);
    const roomRow = key => {
      const name = qs[1].rooms.find(r => r.key === key).name;
      return '<tr><th scope="row">' + esc(name) + '</th>' + TK.map((t, i) => { const r = qs[i].rooms.find(x => x.key === key); return '<td' + sel(t) + '>' + (r ? fmtINR(r.sub) : '—') + '</td>'; }).join('') + '</tr>';
    };
    return '<div class="panel">' +
      '<div class="p-head"><div><p class="gt">Packages, materials and services</p><h2>Know your materials and services</h2><p class="lead">Essential, Comfort and Luxury side by side for your ' + BHK[c.bhk] + ' of ' + fmtNum(qs[0].area) + ' sq ft with the extras you picked. Prices include GST.</p></div></div>' +
      '<h3 class="sec">Package comparison at a glance</h3><div class="tbl-wrap"><table class="cmp"><thead><tr><th scope="col"></th>' + TK.map(t => '<th scope="col"' + sel(t) + '>' + TIERS[t].name + '</th>').join('') + '</tr></thead><tbody>' +
      MATERIALS.map(([k, v]) => '<tr><th scope="row">' + k + '</th>' + TK.map((t, i) => '<td' + sel(t) + '>' + v[i] + '</td>').join('') + '</tr>').join('') +
      (CAT.tierNotes || []).map(([k, v]) => '<tr><th scope="row">' + esc(k) + '</th>' + TK.map((t, i) => '<td' + sel(t) + '>' + (v[i] ? esc(v[i]) : '-') + '</td>').join('') + '</tr>').join('') +
      '<tr><th scope="row">Warranty</th>' + TK.map(t => '<td' + sel(t) + '>' + TIERS[t].warranty + '</td>').join('') + '</tr>' +
      '<tr><th scope="row">Ready in</th>' + TK.map(t => '<td' + sel(t) + '>' + TIERS[t].days + ' days</td>').join('') + '</tr>' +
      '</tbody></table></div>' +
      '<p class="hint mt">You can also mix packages, for example Luxury in the living room and Comfort in the bedrooms. <a class="link" href="#" data-act="tostep" data-step="2">Choose room by room</a></p>' +
      materialsMoreHTML(c, u) +
      sameRoomHTML() +
      '<h3 class="sec">Price room by room</h3><div class="tbl-wrap"><table class="cmp"><thead><tr><th scope="col">Room</th>' + TK.map(t => '<th scope="col"' + sel(t) + '>' + TIERS[t].name + '</th>').join('') + '</tr></thead><tbody>' +
      roomKeys.map(roomRow).join('') +
      '<tr><th scope="row">GST ' + SET.gst + '%</th>' + TK.map((t, i) => '<td' + sel(t) + '>' + fmtINR(qs[i].gst) + '</td>').join('') + '</tr>' +
      '<tr class="tot"><th scope="row">Total</th>' + TK.map((t, i) => '<td' + sel(t) + '>' + fmtINR(qs[i].total) + '</td>').join('') + '</tr></tbody></table></div>' +
      '<div class="navrow"><button type="button" class="btn ghost" data-act="go" data-step="4">Back to my estimate</button><button type="button" class="btn" data-act="next">Save as PDF</button></div></div>';
  }

  /* ---------------- page: one mood board ---------------- */
  function pageBoard(id) {
    const B = BOARDS[id], c = cur(), t = B.tier;
    const rooms = vizRoomsFor(c);
    const others = Object.keys(BOARDS).filter(k => k !== id);
    return '<div class="panel">' +
      '<p class="crumbs"><a class="link" href="#">Studio</a> / <a class="link" href="#" data-act="tostep" data-step="3">Mood boards</a> / ' + esc(B.name) + '</p>' +
      '<div class="p-head"><div><p class="gt">Mood board</p><h2>' + esc(B.name) + '</h2><p class="lead">' + esc(B.note) + ' Works with every package.</p></div>' +
      '<div class="d-pill">' + tpill(t) + '<span>Popular with ' + TIERS[t].name + '</span></div></div>' +
      '<div class="mb-page"><div class="mb-big">' + collageHTML(id, true) + '</div><div class="mb-info">' +
      '<h3 class="sec">Colour palette</h3><div class="pal">' + B.pal.map(([n, h]) => '<div><i style="background:' + h + '"></i><b>' + esc(n) + '</b><span>' + h + '</span></div>').join('') + '</div>' +
      '<h3 class="sec">Key materials</h3><ul class="mb-mats">' + boardMats(id).map(m => '<li><span class="mbc-mat" style="' + matCss(m) + '"></span><span><b>' + esc(m.name) + '</b><small>' + esc(m.label) + (m.finishName ? ' · ' + esc(m.finishName) : '') + '</small></span></li>').join('') + '</ul>' +
      '</div></div>' +
      '<h3 class="sec">Room by room, in your packages</h3><div class="mb-rooms">' + rooms.map(room => '<div class="mb-room"><h4>' + esc(CAT.vizRooms[room].label) + ' ' + tpill(vizTier(c, room)) + '</h4><ul>' + CAT.vizRooms[room].slots.map(s => { const r = resolve(id, vizTier(c, room), room, s); return '<li><i class="chipc" style="--sw:' + r.hex + '"></i><span>' + esc(slotLabel(room, s)) + '</span><b>' + esc(r.name) + '</b>' + (r.finishName ? '<small>' + esc(r.finishName) + '</small>' : '') + '</li>'; }).join('') + '</ul></div>').join('') + '</div>' +
      '<div class="navrow"><button type="button" class="btn ghost" data-act="reqboard" data-v="' + id + '">Request a 3D design in this look</button><button type="button" class="btn" data-act="pickgo" data-v="' + id + '">' + (c.board === id ? 'Keep this look and see my estimate' : 'Choose this look') + '</button></div>' +
      '<h3 class="sec">Other mood boards</h3><div class="mb-others">' + others.map(k => '<a class="qr" href="#board-' + k + '"><img src="' + IMG(BOARDS[k].imgs[0]) + '" alt=""><span>' + esc(BOARDS[k].name) + '</span></a>').join('') + '</div></div>';
  }

  /* ---------------- page: same room in each package ---------------- */
  /* which package each room of the material guide follows in this estimate */
  const GUIDE_TIER = { kitchen: 'kitchen', wardrobe: 'master', living: 'living', bedroom: 'master' };
  function guideTable(rows, u) {
    const sel = t => u === t ? ' class="sel"' : '';
    return '<div class="tbl-wrap"><table class="cmp"><thead><tr><th scope="col">Component</th>' + TK.map(t => '<th scope="col"' + sel(t) + '>' + TIERS[t].name + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(([k, v]) => '<tr><th scope="row">' + esc(k) + '</th>' + TK.map((t, i) => '<td' + sel(t) + '>' + esc(v[i]) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }
  function materialsMoreHTML(c, u) {
    const g = CAT.roomGuide.find(r => r.key === state.guideKey) || CAT.roomGuide[0];
    const gt = tierOf(c, GUIDE_TIER[g.key] || g.key);
    return '<h3 class="sec">Material finishes</h3><div class="fin3">' + CAT.finishes3.map((f, i) =>
      '<article class="fin' + (u === TK[i] ? ' is-sel' : '') + '"><div class="fin-sw">' + f.colors.map(h => '<i style="background:' + h + '"></i>').join('') + '</div>' +
      '<div><p class="gt">' + TIERS[TK[i]].name + '</p><h4>' + esc(f.name) + '</h4><ul class="ticks">' + f.points.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div></article>').join('') + '</div>' +
      '<div class="same-room" id="guide"><h3 class="sec">Room-wise material guide</h3>' +
      '<div class="seg" role="group" aria-label="Room">' + CAT.roomGuide.map(r => '<button type="button" class="opt" data-act="guidekey" data-v="' + r.key + '" aria-pressed="' + (r.key === g.key) + '">' + esc(r.name) + '</button>').join('') + '</div>' +
      '<div class="guide"><figure class="guide-pic"><figcaption>' + tpill(gt) + ' Your package for this room</figcaption><img src="img/' + g.img + '-' + TIERS[gt].name.toLowerCase() + '.webp" alt="' + esc(g.name + ' in the ' + TIERS[gt].name + ' package') + '" loading="lazy"></figure>' +
      guideTable(g.rows, gt) + '</div></div>' +
      '<h3 class="sec">Other key materials</h3>' + guideTable(CAT.otherMaterials, u) +
      ((CAT.materialPrices || []).length ? '<h3 class="sec">Material price list</h3><div class="tbl-wrap"><table class="cmp brands"><thead><tr><th scope="col">Material</th><th scope="col">Price</th></tr></thead><tbody>' +
        CAT.materialPrices.map(([n, un, p, note]) => '<tr><th scope="row">' + esc(n) + (note ? '<br><span class="hint">' + esc(note) + '</span>' : '') + '</th><td>' + fmtINR(p) + (un ? ' per ' + esc(un) : '') + '</td></tr>').join('') +
        '</tbody></table></div><p class="hint">Indicative material rates, before labour and GST. Your final quote depends on sizes and the finish you choose.</p>' : '') +
      '<h3 class="sec">Approved brands and partners</h3><div class="tbl-wrap"><table class="cmp brands"><tbody>' + CAT.brands.map(([k, v]) => '<tr><th scope="row">' + esc(k) + '</th><td>' + esc(v) + '</td></tr>').join('') + '</tbody></table></div>';
  }
  /* page: the same room in Essential, Comfort and Luxury, with photos (open to everyone) */
  function pageRooms() {
    return '<div class="panel">' +
      '<div class="p-head"><div><p class="gt">Same room, three packages</p><h2>See what changes from Essential to Luxury</h2><p class="lead">Pick a room. Each photo shows that room in each package, with the materials that make the difference.</p></div></div>' +
      sameRoomHTML(true) +
      '<div class="navrow"><a class="btn ghost" href="#request">Request a 3D design of my room</a><button type="button" class="btn" data-act="cta">Get my estimate</button></div></div>';
  }
  function sameRoomHTML(page) {
    const room = CAT.roomCompare.find(r => r.key === state.roomKey) || CAT.roomCompare[0];
    return '<div class="same-room" id="same-room">' +
      (page ? '' : '<h3 class="sec">The same room in each package</h3><p class="lead">Pick a room. Each picture shows that room in each package, with the materials that make the difference.</p>') +
      '<div class="seg mt" role="group" aria-label="Room">' + CAT.roomCompare.map(r => '<button type="button" class="opt" data-act="roomkey" data-v="' + r.key + '" aria-pressed="' + (r.key === room.key) + '">' + esc(r.name) + '</button>').join('') + '</div>' +
      '<div class="rc-grid">' + TK.map(t => '<article class="rc"><div class="tname rc-top"><h3>' + TIERS[t].name + '</h3>' + tpill(t) + '</div><a class="rc-pic" href="img/compare/' + room.key + '-' + TIERS[t].name.toLowerCase() + '.webp" target="_blank" rel="noopener" title="Open full size"><img src="img/compare/' + room.key + '-' + TIERS[t].name.toLowerCase() + '.webp" alt="' + esc(room.name + ' in the ' + TIERS[t].name + ' package') + '" loading="lazy" width="1400" height="1050"></a><div class="rc-body"><p>' + esc(room.notes[t]) + '</p></div></article>').join('') + '</div></div>';
  }

  /* ---------------- page: sign in (client or employee demo) ---------------- */
  /* the studio is for InspaceCraft employees only: sign in with an employee code from the Staff tab */
  function pageGate() {
    return '<div class="panel gate">' +
      '<div class="p-head"><div><p class="gt">InspaceCraft Design Studio</p><h2>Employee sign in</h2><p class="lead">Enter your employee code to open the studio.</p></div></div>' +
      '<form id="f-gate-staff" class="stack gate-form" novalidate><div class="fgrid">' +
      '<div class="field"><label for="g-code">Employee code</label><input id="g-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="For example IC101"><p class="err" id="ge-code" hidden></p></div>' +
      '</div><div class="lead-act"><button type="submit" class="btn">Sign in</button></div><p class="hint">For InspaceCraft team only. Ask your manager for a code.</p></form>' +
      '</div>';
  }
  function gateSubmit(kind) {
    const err = (id, m) => { const e = $('#ge-' + id); if (e) { e.textContent = m || ''; e.hidden = !m; } };
    if (kind === 'client') {
      const n = ($('#g-name') || {}).value || '', m = ($('#g-mobile') || {}).value || '';
      err('name'); err('mobile');
      let bad = null;
      if (n.trim().length < 2) { err('name', 'Enter your name.'); bad = bad || 'g-name'; }
      if (!validMobile(m)) { err('mobile', 'Enter a 10-digit mobile number.'); bad = bad || 'g-mobile'; }
      if (bad) { $('#' + bad).focus(); return; }
      C.name = n.trim(); C.mobile = m.trim();
      saveAuth({ mode: 'client' });
    } else {
      const code = (($('#g-code') || {}).value || '').trim().toUpperCase();
      if (staffCodes.indexOf(code) < 0) { err('code', 'This code is not right. Check it and try again.'); $('#g-code').focus(); return; }
      saveAuth({ mode: 'staff', code });
      toast('Demo mode started');
    }
    state.step = state.pendingStep || 1; state.pendingStep = 0; persist(); render(); window.scrollTo(0, 0);
  }

  /* ---------------- page: 3D design request ---------------- */
  function reqResultHTML() {
    const r = state.reqResult;
    if (!r) return '';
    const msg = {
      sent: ['ok', 'Thank you. Your 3D design request has reached our designers. We will call you to discuss it.'],
      preview: ['ok', 'Your request is ready to send. Sending works on your website; this preview inside Claude blocks outside connections.'],
      off: ['warn', 'Requests are not switched on yet. Please call us on ' + CAT.brand.phone + '.'],
      failed: ['warn', 'Your request could not be sent. Please try again, or call us on ' + CAT.brand.phone + '.']
    }[r];
    return '<div class="note ' + msg[0] + '" role="status"><div>' + esc(msg[1]) + '</div>' + (r === 'failed' ? waLink('Hi InspaceCraft, I would like a 3D design of my ' + state.req.room + ': ' + state.req.prompt.slice(0, 300)) : '') + '</div>';
  }
  function pageRequest() {
    const r = state.req;
    return '<div class="panel">' +
      '<div class="p-head"><div><p class="gt">3D design request</p><h2>Describe your room. We design it in 3D.</h2><p class="lead">Tell us in your own words how you want the room to feel. Our designers turn it into a 3D design for your home and call you to walk you through it. It is free.</p></div></div>' +
      '<form id="f-req" class="stack" novalidate>' +
      '<div class="field"><label for="r-prompt">How should the room look and feel?</label><textarea id="r-prompt" data-rq="prompt" rows="4" placeholder="For example: a calm master bedroom in warm wood and white, a full-height wardrobe, soft lighting and space for a study table">' + esc(r.prompt) + '</textarea><p class="err" id="re-prompt" hidden></p>' +
      '<div class="seg mt" aria-label="Ideas">' + CAT.promptIdeas.map(p => '<button type="button" class="opt sm" data-act="idea" data-v="' + esc(p) + '">+ ' + esc(p) + '</button>').join('') + '</div></div>' +
      '<div class="fgrid three">' +
      '<div class="field"><label for="r-room">Room</label>' + selectHTML('r-room', CAT.requestRooms, r.room, 'data-rq="room"') + '</div>' +
      '<div class="field"><label for="r-tier">Package</label><select id="r-tier" data-rq="tier">' + TK.map(t => '<option value="' + t + '"' + (r.tier === t ? ' selected' : '') + '>' + TIERS[t].name + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="r-board">Look (optional)</label><select id="r-board" data-rq="board"><option value="">No preference</option>' + Object.keys(BOARDS).map(k => '<option value="' + k + '"' + (r.board === k ? ' selected' : '') + '>' + esc(BOARDS[k].name) + '</option>').join('') + '</select></div>' +
      '</div><div class="fgrid three">' +
      '<div class="field"><label for="r-name">Your name</label><input id="r-name" data-rq="name" autocomplete="name" value="' + esc(r.name) + '"><p class="err" id="re-name" hidden></p></div>' +
      '<div class="field"><label for="r-mobile">Mobile number</label><input id="r-mobile" data-rq="mobile" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(r.mobile) + '"><p class="err" id="re-mobile" hidden></p></div>' +
      '<div class="field"><label for="r-city">City</label><input id="r-city" data-rq="city" autocomplete="address-level2" value="' + esc(r.city) + '"></div>' +
      '</div>' +
      '<div class="hp" aria-hidden="true"><label for="r-website">Leave this empty</label><input id="r-website" tabindex="-1" autocomplete="off"></div>' +
      '<div class="lead-act"><button type="submit" class="btn" id="req-btn"' + (state.reqSending ? ' disabled' : '') + '>' + (state.reqSending ? 'Sending…' : 'Send my 3D request') + '</button></div>' +
      '<p class="hint">By sending, you agree that InspaceCraft can call or message you about this request.</p>' +
      '</form><div id="req-result">' + reqResultHTML() + '</div></div>';
  }
  async function sendRequest() {
    if (state.reqSending) return;
    const r = state.req;
    const err = (id, m) => { const e = $('#re-' + id); if (e) { e.textContent = m || ''; e.hidden = !m; } };
    err('prompt'); err('name'); err('mobile');
    let bad = null;
    if (r.prompt.trim().length < 10) { err('prompt', 'Describe the room in a sentence or two.'); bad = bad || 'r-prompt'; }
    if (r.name.trim().length < 2) { err('name', 'Enter your name.'); bad = bad || 'r-name'; }
    if (!validMobile(r.mobile)) { err('mobile', 'Enter a 10-digit mobile number.'); bad = bad || 'r-mobile'; }
    if (bad) { $('#' + bad).focus(); return; }
    if (($('#r-website') || {}).value) { state.reqResult = 'sent'; render(); return; }
    let result;
    if (!CFG.requestApi) result = 'off';
    else if (IN_CLAUDE) result = 'preview';
    else {
      state.reqSending = true; const b = $('#req-btn'); if (b) { b.disabled = true; b.textContent = 'Sending…'; }
      try {
        const res = await fetch(CFG.requestApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          name: r.name.trim(), contact: r.mobile.trim(), city: r.city.trim() || 'Ranchi', source: '3D design request',
          room: r.room, package: TIERS[r.tier].name, look: r.board ? BOARDS[r.board].name : '', prompt: r.prompt.trim().slice(0, 2000),
          message: '3D request · ' + r.room + ' · ' + TIERS[r.tier].name + (r.board ? ' · ' + BOARDS[r.board].name : '') + ' · ' + r.prompt.trim().slice(0, 1500)
        }) });
        result = res.ok ? 'sent' : 'failed';
      } catch (e) { result = 'failed'; }
      state.reqSending = false;
    }
    state.reqResult = result;
    if (result === 'sent') { if (window.fbq) window.fbq('track', 'Lead'); r.prompt = ''; }
    render();
  }

  /* ---------------- page: offers ---------------- */
  /* Offers: the number of offers and their photos are fixed (studio/catalog.js);
     names, descriptions and prices can come from the Offers tab of the price sheet (studio/prices.js). */
  const offersNow = () => CAT.offers;
  function pageOffers() {
    const live = offersNow();
    const fromSheet = PRICES.status.offers > 0;
    return '<div class="panel">' +
      '<div class="p-head"><div><p class="gt">Offers</p><h2>Discounted interiors this season</h2><p class="lead">Limited-time prices on our most popular work. Ask for any offer and a designer will call you.</p></div>' +
      (CFG.showSetup ? '<span class="badge' + (fromSheet ? ' ok' : '') + '">' + (fromSheet ? 'Offers from your price sheet' : PRICES.sheet ? 'Price sheet not read · built-in offers' : 'Built-in offers · connect the price sheet in studio/config.js') + '</span>' : '') + '</div>' +
      '<div class="offers">' + live.map(o => {
        const off = o.was > o.now ? Math.round((1 - o.now / o.was) * 100) : 0;
        return '<article class="offer"><div class="of-img"><img src="' + IMG(o.img) + '" alt="">' + (off ? '<span class="of-tag">' + off + '% off</span>' : '') + '</div>' +
          '<div class="of-body"><h3>' + esc(o.title) + '</h3><p>' + esc(o.note) + '</p>' +
          '<p class="of-price"><b>' + fmtINR(o.now) + '</b>' + (off ? ' <s>' + fmtINR(o.was) + '</s>' : '') + '</p>' +
          (off ? '<p class="hint">You save ' + fmtINR(o.was - o.now) + '</p>' : '') +
          '<button type="button" class="btn sm" data-act="offer" data-v="' + o.id + '">Ask for this offer</button></div></article>';
      }).join('') + '</div>' +
      '<p class="hint mt">Prices include GST and are for standard sizes. Offers cannot be combined.</p></div>';
  }


  /* ---------------- PDF and the Google Sheet ---------------- */
  const blobToDataUrl = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); });
  async function saveFile(filename, blob) {
    if (IN_CLAUDE) {
      let dl = null;
      try { dl = await window.claude.use('downloads'); } catch (e) { dl = null; }
      if (dl) {
        try { await dl.save({ filename, data: blob }); return true; }
        catch (e) { if (!e || e.code !== 'declined') toast('The file could not be saved here.'); return false; }
      }
      if (window.top !== window.self) { toast('Downloads are not available in this view.'); return false; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return true;
  }
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); }); }
  function hexRgb(h) { const x = h.replace('#', ''); return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]; }
  async function buildPdf(c) {
    if (!(window.jspdf && window.jspdf.jsPDF)) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    const PW = 210, PH = 297, M = 14, CW = PW - 2 * M, bottom = PH - 18;
    const q = calc(c), T = TIERS[maxTier(c)], Bd = BOARDS[c.board], u = uniformTier(c);
    const today = new Date(), valid = new Date(Date.now() + 15 * 864e5);
    const INK = [22, 18, 19], MUTE = [122, 113, 116], LINE = [225, 218, 213];
    const col = a => doc.setTextColor(a[0], a[1], a[2]);
    const font = (w, s) => { doc.setFont('helvetica', w); doc.setFontSize(s); };
    const img = async n => blobToDataUrl(await (await fetch(n)).blob());
    let y = M;
    const ensure = h => { if (y + h > bottom) { doc.addPage(); y = M + 2; } };
    const heading = t => { ensure(14); font('bold', 11.5); col(INK); doc.text(t, M, y); y += 6; };
    try { doc.addImage(await img('img/logo.png'), 'PNG', M, y, 50, 13.9); } catch (e) { font('bold', 16); col(INK); doc.text('InspaceCraft', M, y + 9); }
    font('bold', 17); col(INK); doc.text('Estimate', PW - M, y + 6, { align: 'right' });
    font('normal', 9); col(MUTE);
    doc.text('Estimate no. ' + state.quoteNo, PW - M, y + 11.5, { align: 'right' });
    doc.text('Date ' + fmtDate(today) + '   Valid till ' + fmtDate(valid), PW - M, y + 16, { align: 'right' });
    y += 21; doc.setDrawColor(231, 28, 36); doc.setLineWidth(0.8); doc.line(M, y, PW - M, y); y += 7;
    const party = (x, label, lines) => { font('bold', 7.5); col(MUTE); doc.text(label.toUpperCase(), x, y); lines.filter(Boolean).forEach((l, i) => { font(i === 0 ? 'bold' : 'normal', 9.5); col(INK); doc.text(doc.splitTextToSize(String(l), CW / 3 - 4)[0] || '', x, y + 5 + i * 4.6); }); };
    party(M, 'Prepared for', [c.name || 'Customer', c.mobile, c.email, (c.society ? c.society + ', ' : '') + c.locality + ', Ranchi']);
    party(M + CW / 3, 'Home', [BHK[c.bhk] + ' · ' + fmtNum(q.area) + ' sq ft', c.propType + ' · ' + c.possession, [c.firstHome ? 'First home' : '', distText(c)].filter(Boolean).join(' · '), c.familySize ? 'Family members: ' + c.familySize : '']);
    party(M + 2 * CW / 3, 'Package and look', [pkgLabel(c), 'Look: ' + Bd.name, 'Ready in ' + T.days + ' days' + (u ? ' · ' + T.warranty + ' warranty' : '')]);
    y += 25;
    doc.setFillColor(253, 240, 240); doc.roundedRect(M, y, CW, 16, 2, 2, 'F');
    font('bold', 7.5); col(MUTE); doc.text('ESTIMATED TOTAL, INCLUDING GST', M + 5, y + 6);
    font('bold', 15); col(INK); doc.text(fmtRs(q.total), M + 5, y + 12.6);
    font('normal', 8.5); col(MUTE); doc.text('Subtotal ' + fmtRs(q.subtotal) + '   GST ' + SET.gst + '% ' + fmtRs(q.gst) + '   About ' + fmtRs(q.total / q.area) + ' per sq ft', PW - M - 5, y + 10, { align: 'right' });
    y += 21;
    font('normal', 8.2); col(MUTE); doc.text('This estimate uses standard sizes for a ' + BHK[c.bhk] + '. Your final quote follows a free site visit and measurement.', M, y); y += 7;
    heading('Your look: ' + Bd.name);
    if (Bd.full) {
      const h = 110, w = h * 0.72;
      ensure(h + 8);
      try { doc.addImage(await img(IMG(Bd.full)), 'JPEG', M + (CW - w) / 2, y, w, h); } catch (e) { /* skip */ }
      y += h + 4;
    } else {
      const pics = Bd.imgs.slice(0, 3), w = (CW - 4 * (pics.length - 1)) / pics.length, h = w * 0.66;
      ensure(h + 8);
      for (let i = 0; i < pics.length; i++) { try { doc.addImage(await img(IMG(pics[i])), 'JPEG', M + i * (w + 4), y, w, h); } catch (e) { /* skip */ } }
      y += h + 4;
    } font('normal', 8); col(MUTE); doc.text(Bd.note, M, y); y += 7;
    heading('What the estimate covers');
    const X = { item: M + 2, qty: PW - M - 60, rate: PW - M - 32, amt: PW - M - 2 };
    const header = () => { doc.setFillColor(247, 243, 238); doc.rect(M, y - 4, CW, 6.2, 'F'); font('bold', 7.2); col(MUTE); doc.text('ITEM AND SPECIFICATION', X.item, y); doc.text('QTY', X.qty, y, { align: 'right' }); if (CFG.showRates) doc.text('RATE', X.rate, y, { align: 'right' }); doc.text('AMOUNT', X.amt, y, { align: 'right' }); y += 5.5; };
    header();
    q.rooms.forEach((r, ri) => {
      if (y + 14 > bottom) { doc.addPage(); y = M + 4; header(); }
      font('bold', 9.5); col(INK); doc.text((ri + 1) + '. ' + r.name + '  ·  ' + TIERS[r.tier].name, X.item, y); doc.text(fmtRs(r.sub), X.amt, y, { align: 'right' });
      y += 1.8; doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.setLineWidth(0.2); doc.line(M, y, PW - M, y); y += 4.2;
      r.lines.forEach(l => {
        font('normal', 7.6);
        const spec = doc.splitTextToSize(l.spec, X.qty - X.item - 30), hgt = 4.2 + spec.length * 3.4;
        if (y + hgt > bottom) { doc.addPage(); y = M + 4; header(); }
        font('normal', 9); col(INK); doc.text(l.name, X.item + 3, y);
        doc.text(fmtNum(l.qty) + ' ' + l.unit, X.qty, y, { align: 'right' });
        if (CFG.showRates) doc.text(fmtRs(l.rate), X.rate, y, { align: 'right' });
        doc.text(fmtRs(l.amt), X.amt, y, { align: 'right' });
        font('normal', 7.6); col(MUTE); doc.text(spec, X.item + 3, y + 3.6);
        y += hgt;
      });
      y += 2;
    });
    ensure(32);
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]); doc.line(PW - M - 92, y - 2, PW - M, y - 2); y += 3;
    const tl = (label, val, big) => { font(big ? 'bold' : 'normal', big ? 11 : 9.5); col(INK); doc.text(label, PW - M - 92, y); doc.text(val, X.amt, y, { align: 'right' }); y += big ? 7.5 : 5.6; };
    tl('Subtotal', fmtRs(q.subtotal)); tl('Design and project management', q.fee ? fmtRs(q.fee) : 'Included'); tl('GST ' + SET.gst + '%', fmtRs(q.gst)); tl('Estimated total', fmtRs(q.total), true);
    y += 3;
    heading('Materials in your package');
    CAT.roomGuide.forEach(g => {
      const gt = tierOf(c, GUIDE_TIER[g.key] || g.key);
      ensure(10 + g.rows.length * 4.4);
      font('bold', 9); col(INK); doc.text(g.name + '  ·  ' + TIERS[gt].name, M + 2, y); y += 4.6;
      g.rows.forEach(([k, v]) => {
        font('normal', 8.4); const ls = doc.splitTextToSize(v[TK.indexOf(gt)], CW - 62);
        ensure(ls.length * 4); col(MUTE); doc.text(k, M + 4, y); col(INK); doc.text(ls, M + 60, y); y += ls.length * 4 + 0.4;
      });
      y += 1.5;
    });
    { const lines = CAT.brands.map(([k, v]) => k + ': ' + v); ensure(8); font('bold', 9); col(INK); doc.text('Approved brands', M + 2, y); y += 4.6;
      lines.forEach(l => { font('normal', 8.4); col(INK); ensure(4.4); doc.text(l, M + 4, y); y += 4.2; }); y += 2; }
    heading('Colours and finishes in your look');
    vizRoomsFor(c).forEach(room => {
      const R = CAT.vizRooms[room];
      ensure(10 + R.slots.length * 4.4);
      font('bold', 9); col(INK); doc.text(R.label, M + 2, y); y += 4.6;
      R.slots.forEach(s => {
        const r = resolve(c.board, vizTier(c, room), room, s), rgb = hexRgb(r.hex);
        doc.setFillColor(rgb[0], rgb[1], rgb[2]); doc.setDrawColor(200, 195, 190); doc.roundedRect(M + 3, y - 2.8, 3.4, 3.4, 0.6, 0.6, 'FD');
        font('normal', 8.4); col(INK); doc.text(slotLabel(room, s), M + 9, y); doc.text(r.name + ' (' + r.code + ')', M + 70, y);
        col(MUTE); doc.text(r.finishName || '', M + 130, y); y += 4.4;
      });
      y += 1.5;
    });
    if (c.floorPlan) {
      heading('Your floor plan');
      try {
        const fi = doc.getImageProperties(c.floorPlan), maxH = 120, k = Math.min(CW / fi.width, maxH / fi.height), w = fi.width * k, h = fi.height * k;
        ensure(h + 6); doc.addImage(c.floorPlan, 'JPEG', M + (CW - w) / 2, y, w, h); y += h + 6;
      } catch (e) { /* skip */ }
    }
    if (c.priorities.length || c.message) {
      heading('What matters to the client'); font('normal', 9); col(INK);
      [c.priorities.length ? 'Priorities: ' + c.priorities.join(', ') : '', c.message ? 'Message: ' + c.message : ''].filter(Boolean).forEach(t => { const ls = doc.splitTextToSize(t, CW - 4); ensure(ls.length * 4.4); doc.text(ls, M + 2, y); y += ls.length * 4.4 + 1; });
      y += 2;
    }
    heading('Payment schedule');
    CAT.pay.forEach(([p, l]) => { ensure(6); font('normal', 9); col(INK); doc.text(p + '%  ' + l, M + 2, y); doc.text(fmtRs(q.total * p / 100), X.amt, y, { align: 'right' }); y += 5.2; });
    y += 2; heading('Not included');
    CAT.notIncluded.filter(x => x.indexOf('3D') < 0).forEach(x => { ensure(5); font('normal', 8.8); col(INK); doc.text('–  ' + x, M + 2, y); y += 4.8; });
    y += 2; heading('Next steps');
    ['Free site visit and measurement by an InspaceCraft designer.', 'Final quote and 3D designs for your exact sizes.', 'Design sign-off, then production and installation in ' + T.days + ' days.', 'Visit our design studio: ' + CAT.brand.address + '. Call ' + CAT.brand.phone + '.'].forEach((x, i) => { font('normal', 8.8); const ls = doc.splitTextToSize((i + 1) + '.  ' + x, CW - 4); ensure(ls.length * 4.4 + 1); col(INK); doc.text(ls, M + 2, y); y += ls.length * 4.4 + 0.8; });
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) { doc.setPage(i); font('normal', 7.2); col(MUTE); doc.text(CAT.brand.name + ' · ' + CAT.brand.address + ' · ' + CAT.brand.phone + ' · ' + CAT.brand.email, M, PH - 8); doc.text('Page ' + i + ' of ' + n, PW - M, PH - 8, { align: 'right' }); }
    return doc.output('blob');
  }
  function leadKey() { const o = {}; SAVE_FIELDS.forEach(k => { o[k] = k === 'floorPlan' ? C[k].length : C[k]; }); return JSON.stringify(o); }
  function leadPayload(pdfBase64, pdfName, honeypot) {
    const c = C, q = calc(c), B = BOARDS[c.board];
    const colours = vizRoomsFor(c).map(room => CAT.vizRooms[room].label + ': ' + CAT.vizRooms[room].slots.map(s => { const r = resolve(c.board, vizTier(c, room), room, s); return slotLabel(room, s) + ' ' + r.name + (r.finishName ? ' (' + r.finishName + ')' : ''); }).join('; ')).join(' | ');
    return {
      quoteNo: state.quoteNo, name: c.name.trim(), mobile: c.mobile.trim(), email: c.email.trim(), society: c.society.trim(),
      locality: c.locality, home: BHK[c.bhk], area: q.area, purpose: c.purpose, propType: c.propType, possession: c.possession,
      firstHome: c.firstHome ? 'Yes' : 'No', distance: distText(c), entry: entryLabel(),
      family: c.familySize, priorities: c.priorities.join(', '), extras: CAT.extras.filter(x => c.extras[x.key]).map(x => x.name).join(', '),
      package: pkgLabel(c), roomPackages: roomsFor(c).map(R => R.name + ': ' + TIERS[tierOf(c, R.key)].name).join(', '), look: B.name, total: Math.round(q.total), subtotal: Math.round(q.subtotal), gst: Math.round(q.gst),
      colours, message: c.message.trim().slice(0, 1000),
      floorPlanName: c.floorPlan ? (c.floorPlanName || 'floor-plan.jpg') : '', floorPlanBase64: c.floorPlan ? c.floorPlan.split(',')[1] : '',
      pdfName, pdfBase64: pdfBase64 || '', source: location.href.split('#')[0], website: honeypot || ''
    };
  }
  async function sendLead(payload) {
    if (!CFG.submitUrl) return 'off';
    if (IN_CLAUDE) return 'preview';
    try { await fetch(CFG.submitUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }); return 'sent'; }
    catch (e) { return 'failed'; }
  }
  function setStatus(msg) {
    state.status = msg;
    const b = $('#pdf-btn'); if (b) { b.disabled = !!state.sending; b.textContent = state.sending ? msg : 'Save as PDF'; }
    renderMbar();
  }
  function setLeadErr(id, msg) { const e = $('#le-' + id), i = $('#l-' + id); if (e) { e.textContent = msg || ''; e.hidden = !msg; } if (i) i.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  /* contact details live on page 1; if something is missing, take the customer back there */
  function validateLead() {
    const staff = isStaff();
    const ok = (staff || C.name.trim().length >= 2) && ((staff && !C.mobile.trim()) || validMobile(C.mobile)) && validEmail(C.email.trim());
    if (ok) return true;
    state.step = 1; renderStudio(); scrollStudio(); validateClient(); persist();
    toast('Please check your details, then save your PDF');
    return false;
  }
  async function savePdf() {
    if (state.sending) return;
    if (state.view !== 'studio' || state.step !== EST) { goStep(EST); if (state.view !== 'studio' || state.step !== EST || !state.auth) return; }
    if (!validateLead()) return;
    const honeypot = ($('#l-website') || {}).value || '';
    state.sending = true; state.result = null;
    const res = $('#lead-result'); if (res) res.innerHTML = '';
    setStatus('Building your PDF…');
    try {
      const blob = await buildPdf(C);
      const fname = 'InspaceCraft-Estimate-' + slug(C.name) + '.pdf';
      const saved = await saveFile(fname, blob);
      let result = saved ? 'off' : 'declined';
      if (saved && CFG.submitUrl && validMobile(C.mobile)) {
        const key = leadKey();
        if (key === state.lastSentKey && !IN_CLAUDE) result = 'skip';
        else {
          setStatus('Sending to InspaceCraft…');
          const b64 = CFG.sendPdf ? (await blobToDataUrl(blob)).split(',')[1] : '';
          result = await sendLead(leadPayload(b64, fname, honeypot));
          if (result === 'sent') state.lastSentKey = key;
        }
      }
      state.result = result;
    } catch (e) { console.error(e); state.result = 'error'; }
    finally { state.sending = false; state.status = ''; setStatus(''); const r = $('#lead-result'); if (r) r.innerHTML = resultHTML(); persist(); }
  }

  /* ---------------- admin setup guide (hidden on the live site) ---------------- */
  const APPS_SCRIPT = String.raw`/**
 * InspaceCraft Design Studio -> Google Sheet
 * 1. Paste this into Extensions > Apps Script of your Google Sheet and press Save.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. Copy the Web app URL into studio/config.js as submitUrl.
 */
const SHEET_NAME = 'Leads';
const FOLDER_NAME = 'InspaceCraft Studio PDFs';
// Shared "Floor plans" folder in Google Drive. The Google account that deploys this script needs edit access to it.
const FLOORPLAN_FOLDER_ID = '1DRZwjgBSRczLASx1jlp3I1zdRtAHZSqG';
const COLUMNS = [
  ['submittedAt', 'Submitted at'], ['quoteNo', 'Estimate no.'], ['name', 'Name'], ['mobile', 'Mobile'], ['email', 'Email'],
  ['society', 'Society or building'], ['locality', 'Locality'], ['home', 'Home'], ['area', 'Carpet area (sq ft)'], ['purpose', 'Purpose'],
  ['possession', 'Possession'], ['firstHome', 'First home'], ['distance', 'Distance from office'], ['entry', 'Started by'],
  ['propType', 'Property type'], ['family', 'Family members'], ['priorities', 'What matters most'], ['extras', 'Additionally wanted'],
  ['package', 'Package'], ['roomPackages', 'Package by room'], ['look', 'Look'], ['total', 'Estimated total (Rs.)'], ['subtotal', 'Subtotal (Rs.)'], ['gst', 'GST (Rs.)'],
  ['colours', 'Colours and finishes'], ['message', 'Message'], ['floorPlan', 'Floor plan'], ['pdf', 'PDF'], ['source', 'Page']
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.website) return json_({ ok: true });
    if (!data.name && !data.mobile) return json_({ ok: false, error: 'Name or mobile is required' });
    let pdf = '';
    if (data.pdfBase64) {
      const bytes = Utilities.base64Decode(data.pdfBase64);
      const name = safeName_(data.pdfName || ((data.quoteNo || 'estimate') + '.pdf'));
      pdf = folder_().createFile(Utilities.newBlob(bytes, 'application/pdf', name)).getUrl();
    }
    let floorPlan = '';
    if (data.floorPlanBase64) {
      const fb = Utilities.base64Decode(data.floorPlanBase64);
      floorPlan = floorPlanFolder_().createFile(Utilities.newBlob(fb, 'image/jpeg', floorPlanName_(data))).getUrl();
    }
    delete data.floorPlanBase64; delete data.pdfBase64;
    const row = Object.assign({}, data, { submittedAt: new Date(), pdf: pdf, floorPlan: floorPlan, mobile: "'" + String(data.mobile || '') });
    sheet_().appendRow(COLUMNS.map(function (c) { return row[c[0]] == null ? '' : row[c[0]]; }));
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, service: 'InspaceCraft Design Studio' });
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS.map(function (c) { return c[1]; }));
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
  }
  return sh;
}

function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function floorPlanFolder_() {
  try { return DriveApp.getFolderById(FLOORPLAN_FOLDER_ID); } catch (err) { return folder_(); }
}

// File name: Client Name - 9876543210 - Floor plan - 2026-12-05 1430.jpg
function floorPlanName_(data) {
  const name = String(data.name || 'Client').trim().replace(/\s+/g, ' ') || 'Client';
  const phone = String(data.mobile || '').replace(/\D/g, '').slice(-10) || 'no-phone';
  const when = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HHmm');
  return safeName_(name + ' - ' + phone + ' - Floor plan - ' + when + '.jpg');
}

function safeName_(s) {
  return String(s).replace(/[\\/:*?"<>|]+/g, '-').slice(0, 120);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
`;
  function pageSetup() {
    const steps = [
      ['Create the sheet', 'Open sheets.new while signed in to the Google account that should receive customers. Name it "InspaceCraft Studio Leads".'],
      ['Add the script', 'Extensions, then Apps Script. Delete the sample code, paste the code below and press Save.'],
      ['Publish it', 'Deploy, New deployment, type Web app. Execute as Me, Who has access Anyone. Deploy and allow access.'],
      ['Copy the link', 'Copy the Web app URL that ends in /exec.'],
      ['Paste it', 'Put it in studio/config.js as submitUrl. Every saved PDF then adds a row and saves the PDF in Drive.'],
      ['Floor plans', 'Floor plans go to the shared Drive folder set in FLOORPLAN_FOLDER_ID, named Client name - phone - Floor plan - date. The Google account that deploys the script needs edit access to that folder.'],
      ['Prices', 'Every price on the site comes from the price sheet in studio/config.js (priceSheet): tab Rates (by Code, for Essential, Comfort and Luxury), tab Settings (GST % and design fee %), tab Offers (row 1 = first offer). Keep the tab names and the Code column as they are. Blank cells keep the built-in price.'],
      ['3D requests', 'These go to requestApi in studio/config.js, your existing lead backend. Its /lead route receives name, contact, city plus room, package, look and prompt.']
    ];
    return '<div class="panel"><div class="p-head"><div><p class="gt">For the InspaceCraft team</p><h2>Studio setup</h2><p class="lead">PDF estimates go to a Google Sheet. 3D design requests go to your lead backend. Offers, mood boards and room pictures are edited in studio/catalog.js.</p></div>' +
      '<span class="badge' + (CFG.submitUrl ? ' ok' : '') + '">' + (CFG.submitUrl ? 'Sheet link connected' : 'Sheet link not connected yet') + '</span></div>' +
      '<ol class="howto">' + steps.map(([h, p]) => '<li><b>' + h + '</b><span>' + p + '</span></li>').join('') + '</ol>' +
      '<h3 class="sec">Apps Script code</h3><div class="code"><pre>' + esc(APPS_SCRIPT) + '</pre><button type="button" class="btn sm ghost" data-act="copyscript">Copy code</button><textarea id="script-src" class="sr" readonly>' + esc(APPS_SCRIPT) + '</textarea></div>' +
      (IN_CLAUDE ? '<div class="note mt"><div>This preview runs inside Claude, which blocks connections to other websites. Sending works on your website.</div></div>' : '') +
      '<div class="navrow"><span></span><a class="btn" href="#">Back to the studio</a></div></div>';
  }

  /* ---------------- dialogs and toast ---------------- */
  let toastTimer = 0;
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms || 2800); }
  function copyText(text, el) {
    const fallback = () => { if (el) { el.classList.remove('sr'); el.focus(); el.select(); } toast('Selected. Press Ctrl+C to copy.'); };
    try { navigator.clipboard.writeText(text).then(() => toast('Copied'), fallback); } catch (e) { fallback(); }
  }

  /* ---------------- routing ---------------- */
  function parseHash() {
    const h = location.hash.replace('#', '');
    if (h.indexOf('board-') === 0 && BOARDS[h.slice(6)]) return { view: 'board', board: h.slice(6) };
    if (h === 'setup' && !CFG.showSetup) return { view: 'studio' };
    if (h === 'compare' || h === 'materials') return { view: 'studio', step: 5 };
    return { view: VIEWS.indexOf(h) >= 0 ? h : 'studio' };
  }
  function render() {
    const gate = !state.auth && state.view === 'studio';
    const v = gate ? 'gate' : state.view, page = v !== 'studio';
    document.body.classList.toggle('on-studio', !page);
    $('#v-studio').hidden = page;
    $('#v-page').hidden = !page;
    navCurrent(v);
    if (!page) { renderStudio(); return; }
    const html = v === 'gate' ? pageGate() : v === 'rooms' ? pageRooms() : v === 'board' ? pageBoard(state.board) : v === 'request' ? pageRequest() : v === 'offers' ? pageOffers() : pageSetup();
    $('#page').innerHTML = html;
    if (gate) { $('#mbar').innerHTML = ''; return; }
    renderMbar();
  }
  function route() {
    const r = parseHash(); state.view = r.view; state.board = r.board || null;
    if (r.step && !state.auth) state.pendingStep = r.step;
    if (r.step) { state.step = r.step; history.replaceState(null, '', location.pathname + location.search); }
    render(); playEnter(state.view === 'studio' && state.auth ? '#stepbody' : '#page'); window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function goView(v) { const h = v === 'studio' ? '' : '#' + v; if (location.hash !== h && !(v === 'studio' && !location.hash)) location.hash = h; else route(); }
  function scrollStudio() { const el = $('#v-studio'); if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  /* a short fade when a new step or page opens (not on every small change) */
  let enterTimer = 0;
  function playEnter(sel) { const el = $(sel); if (!el) return; el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); clearTimeout(enterTimer); enterTimer = setTimeout(() => el.classList.remove('enter'), 400); }
  function goStep(s) {
    if (state.view === 'studio' && state.auth && state.step === 1 && s > 1 && !validateClient()) return;
    state.step = s; state.restored = false; state.confirmReset = false;
    if (state.view !== 'studio') { history.pushState(null, '', location.pathname + location.search); state.view = 'studio'; render(); window.scrollTo(0, 0); }
    else { renderStudio(); playEnter('#stepbody'); scrollStudio(); }
    persist();
  }
  function setTier(c, t) { c.tier = t; ROOMS.forEach(R => { c.roomTier[R.key] = t; }); state.mtier = t; }
  function pickBoard(c, id) {
    if (c.board !== id || !c.boardPicked) { c.board = id; c.boardPicked = true; toast(BOARDS[id].name + ' selected'); }
    persist();
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', e => {
    const nav = e.target.closest('a[data-nav="studio"]');
    if (nav) { e.preventDefault(); goStep(state.view === 'studio' && state.step === 5 ? EST : state.step); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act, v = a.dataset.v, c = cur();
    switch (act) {
      case 'next': if (state.step < EST) goStep(state.step + 1); else savePdf(); break;
      case 'go': goStep(+a.dataset.step); break;
      case 'tostep': e.preventDefault(); goStep(+a.dataset.step); break;
      case 'cta': goStep(EST); break;
      case 'gatetab': state.gateTab = v; render(); break;
      case 'signout': state.gateTab = isStaff() ? 'staff' : 'client'; saveAuth(null); goView('studio'); break;
      case 'firsthome': c.firstHome = a.checked; persist(); break;
      case 'dist': c.distance = v; c.distKm = null; state.gps = ''; persist(); renderStudio(); break;
      case 'gps': useLocation(); break;
      case 'fpdel': c.floorPlan = ''; c.floorPlanName = ''; persist(); renderStudio(); break;
      case 'bhk': c.bhk = +v; c.area = STD_AREA[c.bhk]; persist(); renderStudio(); break;
      case 'purpose': c.purpose = v; persist(); renderStudio(); break;
      case 'ptype': c.propType = v; persist(); renderStudio(); break;
      case 'chip': { const arr = c[a.dataset.g], i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); a.setAttribute('aria-pressed', String(i < 0)); persist(); break; }
      case 'extra': c.extras[v] = !c.extras[v]; persist(); renderStudio(); break;
      case 'alltier': setTier(c, v); persist(); renderStudio(); toast('Every room set to ' + TIERS[v].name); break;
      case 'pick': pickBoard(c, v); renderStudio(); break;
      case 'pickgo': pickBoard(c, v); goStep(EST); break;
      case 'choosetier': setTier(c, v); persist(); render(); toast(TIERS[v].name + ' selected for every room'); break;
      case 'mtier': state.mtier = v; renderStudio(); break;
      case 'qtier': setTier(c, v); persist(); renderStudio(); break;
      case 'guidekey': { const gr = $('#guide'), top = gr ? gr.getBoundingClientRect().top : 0; state.guideKey = v; render(); const n = $('#guide'); if (n) window.scrollBy(0, n.getBoundingClientRect().top - top); break; }
      case 'roomkey': { const sr = $('#same-room'), top = sr ? sr.getBoundingClientRect().top : 0; state.roomKey = v; render(); const n = $('#same-room'); if (n) window.scrollBy(0, n.getBoundingClientRect().top - top); break; }
      case 'reqboard': state.req.board = v; state.req.tier = BOARDS[v].tier; goView('request'); break;
      case 'idea': { const t = $('#r-prompt'); state.req.prompt = (state.req.prompt.trim() ? state.req.prompt.trim().replace(/[.,]?$/, ', ') : '') + v.toLowerCase(); if (t) { t.value = state.req.prompt; t.focus(); } break; }
      case 'offer': {
        const o = offersNow().find(x => x.id === v);
        if (o) { state.req.prompt = 'I would like the offer: ' + o.title + ' at ' + fmtINR(o.now) + '. '; state.reqResult = null; goView('request'); }
        break;
      }
      case 'copyscript': { const ta = $('#script-src'); if (ta) copyText(ta.value, ta); break; }
      case 'reset': state.confirmReset = true; refreshReset(); break;
      case 'resetno': state.confirmReset = false; refreshReset(); break;
      case 'resetyes': startOver(); break;
    }
  });
  document.addEventListener('input', e => {
    const t = e.target, c = cur();
    if (t.dataset.rt) { if (TK.indexOf(t.value) >= 0) { c.roomTier[t.dataset.rt] = t.value; persist(); renderStudio(); const s = $('#rt-' + t.dataset.rt); if (s) s.focus(); } }
    else if (t.dataset.f) { c[t.dataset.f] = t.dataset.f === 'area' ? (parseInt(t.value, 10) || 0) : t.value; if (t.dataset.f === 'distance') { c.distKm = null; state.gps = ''; } renderLive(); persist(); }
    else if (t.dataset.lf) { c[t.dataset.lf] = t.value; setLeadErr(t.dataset.lf, ''); persist(); }
    else if (t.dataset.rq) { state.req[t.dataset.rq] = t.value; }
  });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.fp && t.files && t.files[0]) { addFloorPlan(t.files[0]); t.value = ''; } });
  document.addEventListener('submit', e => { e.preventDefault(); const id = e.target.id; if (id === 'f-lead') savePdf(); if (id === 'f-req') sendRequest(); if (id === 'f-gate-client') gateSubmit('client'); if (id === 'f-gate-staff') gateSubmit('staff'); });
  window.addEventListener('hashchange', route);

  /* ---------------- start ---------------- */
  if (/[?&]embed=1/.test(location.search)) document.body.classList.add('embed');
  const setupLink = $('#setup-link'); if (setupLink) setupLink.hidden = !CFG.showSetup;
  loadLocal();
  /* the website's estimate page links here with ?bhk=1&purpose=Move In to carry over the choice */
  (() => {
    const q = new URLSearchParams(location.search), b = q.get('bhk'), p = (q.get('purpose') || '').toLowerCase();
    if (b !== null && /^[0-3]$/.test(b) && +b !== C.bhk) { C.bhk = +b; C.area = STD_AREA[C.bhk]; }
    const pm = CAT.purpose.find(x => x.toLowerCase() === p); if (pm) C.purpose = pm;
    if (b !== null || pm) { history.replaceState(null, '', location.pathname + location.hash); persist(); }
  })();
  state.mtier = C.tier;
  /* wait briefly for the price sheet so customers see the current prices first time */
  let started = false;
  const start = () => { if (started) return; started = true; SET.gst = CAT.gst; SET.fee = CAT.fee; readStaffCodes(); loadAuth(); route(); };
  PRICES.ready.then(() => {
    if (!started) return start();
    SET.gst = CAT.gst; SET.fee = CAT.fee; readStaffCodes();
    /* an employee code removed from the sheet stops working straight away */
    if (isStaff() && staffCodes.indexOf(state.auth.code) < 0) { state.gateTab = 'staff'; saveAuth(null); goView('studio'); } else render();
  });
  setTimeout(start, 3000);
  window.icStudio = { calc, cur, state, buildPdf, leadPayload, saveAuth };
})();
