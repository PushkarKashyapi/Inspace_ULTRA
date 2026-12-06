/* InspaceCraft · prices from the Google Sheet
   Reads three tabs of the sheet set in studio/config.js (priceSheet) and updates the built-in
   price list (studio/catalog.js) before anything is shown:
     Rates     Code | Item | Unit | Essential | Comfort | Luxury     (matched by Code)
     Settings  Setting | Value                                     (GST %, design fee %)
     Offers    Name | Description | Old price | Offer price        (row 1 = first offer)
     Materials Material | Unit | Price | Note                      (every row with a price is shown)
     Staff     Employee | Code                                     (employee codes for demo mode)
   Anything missing or unreadable keeps its built-in value, so the site never breaks.
   Used by the Design Studio and by the website's /estimate page. */
(() => {
  'use strict';
  const CFG = window.IC_CONFIG || {}, CAT = window.IC_CATALOG;
  const status = { source: 'built-in', rates: 0, offers: 0, settings: 0, errors: [] };

  function sheetId(u) { const m = String(u || '').match(/\/spreadsheets\/d\/([A-Za-z0-9_-]{20,})/); return m && m[1] !== 'e' ? m[1] : ''; }
  function tabUrl(id, tab) { return 'https://docs.google.com/spreadsheets/d/' + id + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(tab) + '&t=' + Date.now(); }

  function parseCsv(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    while (rows.length && !rows[rows.length - 1].some(c => String(c).trim() !== '')) rows.pop();
    return rows.map(r => r.map(c => String(c).trim()));
  }
  const num = v => { const n = Number(String(v == null ? '' : v).replace(/[^\d.]/g, '')); return isFinite(n) && n > 0 ? n : 0; };
  const low = s => String(s || '').toLowerCase();

  function fetchTab(id, tab) {
    return fetch(tabUrl(id, tab), { cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error(tab + ': HTTP ' + r.status); return r.text(); })
      .then(t => { if (/^\s*</.test(t)) throw new Error(tab + ': not shared for viewing'); return parseCsv(t); });
  }

  function applyRates(rows) {
    if (!rows.length) return;
    const h = rows[0].map(low), at = re => h.findIndex(x => re.test(x));
    const c = { code: at(/code/), name: at(/item|name/), tiers: [at(/essential|basic/), at(/comfort|medium/), at(/luxury|premium|advanced/)] };
    if (c.code < 0 || c.tiers.some(i => i < 0)) { status.errors.push('Rates: needs Code, Essential, Comfort and Luxury columns'); return; }
    rows.slice(1).forEach(r => {
      const it = CAT.items[low(r[c.code])];
      if (!it) return;
      c.tiers.forEach((ci, ti) => { const v = num(r[ci]); if (v) { it.r[ti] = v; } });
      if (c.name >= 0 && r[c.name]) it.name = r[c.name];
      status.rates++;
    });
  }
  function applySettings(rows) {
    if (!rows.length) return;
    const h = rows[0].map(low);
    if (!h.some(x => /setting/.test(x))) { status.errors.push('Settings: needs Setting and Value columns'); return; }
    rows.slice(1).forEach(r => {
      const k = low(r[0]), raw = String(r[1] || '').replace(/[^\d.]/g, '');
      if (raw === '' || !isFinite(Number(raw))) return;
      const v = Number(raw);
      if (/gst/.test(k)) { CAT.gst = v; status.settings++; }
      else if (/fee|design|management/.test(k)) { CAT.fee = v; status.settings++; }
    });
  }
  /* the Staff tab replaces the employee codes in studio/config.js: add a row to add a code, delete it to remove one */
  function applyStaff(rows) {
    if (!rows.length) return;
    const h = rows[0].map(low), code = h.findIndex(x => /code|password/.test(x));
    if (code < 0 || !h.some(x => /employee|staff/.test(x)) || h.some(x => /essential|comfort|luxury/.test(x))) { status.errors.push('Staff: needs Employee and Code columns'); return; }
    CFG.staffCodes = rows.slice(1).map(r => String(r[code] || '').trim().toUpperCase()).filter(Boolean);
    status.staff = CFG.staffCodes.length; status.staffFromSheet = true;
  }
  /* the Materials tab is a free list: every row with a name and a price is shown, in sheet order */
  function applyMaterials(rows) {
    if (!rows.length) return;
    const h = rows[0].map(low), at = re => h.findIndex(x => re.test(x));
    const c = { name: at(/material|name/), unit: at(/unit/), price: at(/price|rate/), note: at(/note|detail|desc/) };
    if (c.name < 0 || c.price < 0 || h.some(x => /essential|comfort|luxury|employee/.test(x))) { status.errors.push('Materials: needs Material and Price columns'); return; }
    CAT.materialPrices = rows.slice(1).map(r => [r[c.name], c.unit >= 0 ? r[c.unit] : '', num(r[c.price]), c.note >= 0 ? r[c.note] : ''])
      .filter(m => m[0] && m[2]);
    status.materials = CAT.materialPrices.length;
  }
  function applyOffers(rows) {
    if (!rows.length) return;
    const h = rows[0].map(low), at = re => h.findIndex(re);
    const c = {
      title: at(x => /name|title/.test(x)), note: at(x => /desc|detail/.test(x)),
      was: at(x => /old|was|mrp|regular|original/.test(x)),
      now: at(x => /price|amount|now|new/.test(x) && !/old|was|mrp|regular|original/.test(x))
    };
    if (c.title < 0 || c.now < 0) { status.errors.push('Offers: needs Name and Offer price columns'); return; }
    rows.slice(1).forEach((r, i) => {
      const o = CAT.offers[i];
      if (!o) return;
      if (r[c.title]) o.title = r[c.title];
      if (c.note >= 0 && r[c.note]) o.note = r[c.note];
      const now = num(r[c.now]), was = c.was >= 0 ? num(r[c.was]) : 0;
      /* the two prices are read either way round: the higher is the old price, the lower the offer price */
      const hi = Math.max(now, was), lo = was ? Math.min(now, was) : now;
      if (lo) { o.now = Math.round(lo); o.was = hi > lo ? Math.round(hi) : 0; }
      status.offers++;
    });
  }

  const id = sheetId(CFG.priceSheet || CFG.offersSheet);
  const ready = !id || !CAT ? Promise.resolve(status) : Promise.all([
    fetchTab(id, 'Rates').then(applyRates),
    fetchTab(id, 'Settings').then(applySettings),
    fetchTab(id, 'Offers').then(applyOffers),
    fetchTab(id, 'Staff').then(applyStaff),
    fetchTab(id, 'Materials').then(applyMaterials)
  ].map(p => p.catch(e => { status.errors.push(String(e.message || e)); })))
    .then(() => { if (status.rates || status.offers || status.settings) status.source = 'sheet'; if (status.errors.length) console.warn('Price sheet:', status.errors.join(' | ')); return status; });

  window.IC_PRICES = { ready, status };
})();
