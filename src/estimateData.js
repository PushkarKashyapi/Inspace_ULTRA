/* Prices for the /estimate page come from the Design Studio's own price list
   (public/studio/studio/catalog.js) and the Google price sheet, so the website and the studio always agree. */
import { useEffect, useState } from "react";

const SCRIPTS = ["/studio/studio/config.js", "/studio/studio/catalog.js", "/studio/studio/prices.js"];
let loading = null;

function addScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error("Could not load " + src));
    document.head.appendChild(s);
  });
}

/* Loads the studio's settings, price list and the Google Sheet prices, in that order. */
function loadCatalog() {
  if (!loading) {
    loading = SCRIPTS.reduce((p, src) => p.then(() => addScript(src)), Promise.resolve())
      .then(() => (window.IC_PRICES ? window.IC_PRICES.ready : null))
      .then(() => {
        if (!window.IC_CATALOG) throw new Error("No catalog");
        return window.IC_CATALOG;
      })
      .catch((e) => { loading = null; throw e; });
  }
  return loading;
}

export function useCatalog() {
  const [cat, setCat] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (cat) return;
    loadCatalog().then(setCat, () => setError(true));
  }, [cat]);
  return { cat, error };
}

export const TIER_KEYS = ["b", "s", "p"];

/* Every room in one package, standard size, no extras: the same numbers the studio starts with. */
export function estimateFor(cat, bhk, tierKey) {
  const ti = TIER_KEYS.indexOf(tierKey);
  const parts = { kitchen: 0, wardrobes: 0, other: 0 };
  const units = { wardrobes: 0, other: 0 };
  const otherNames = [];
  for (const room of cat.rooms) {
    if (room.min && bhk < room.min) continue;
    for (const [id, qtyByBhk, extra] of room.lines) {
      if (extra) continue;
      const qty = qtyByBhk === "area" ? 0 : qtyByBhk[bhk];
      if (!qty) continue;
      const amt = qty * (Number(cat.items[id].r[ti]) || 0);
      /* a hidden item keeps its price inside the line that covers it (studio catalog foldInto) */
      const rk = cat.roomSkip && cat.roomSkip[room.key];
      if ((cat.tierSkip && cat.tierSkip[id] && cat.tierSkip[id][ti]) || (rk && rk[id] && rk[id][ti])) {
        let to = id;
        for (let n = 0; n < 5; n++) { const nx = (cat.foldInto || {})[to]; if (!nx) break; to = nx; if (room.lines.some((l) => l[0] === to) && !(cat.tierSkip && cat.tierSkip[to] && cat.tierSkip[to][ti])) break; }
        if (room.key === "kitchen") parts.kitchen += amt; else if (to === "wardrobe") parts.wardrobes += amt; else parts.other += amt;
        continue;
      }
      if (room.key === "kitchen") parts.kitchen += amt;
      else if (id === "wardrobe") { parts.wardrobes += amt; units.wardrobes += 1; }
      else {
        parts.other += amt; units.other += 1;
        const n = cat.items[id].name;
        if (otherNames.indexOf(n) < 0) otherNames.push(n);
      }
    }
  }
  const k = (1 + (cat.fee || 0) / 100) * (1 + cat.gst / 100);
  const withTax = {
    kitchen: Math.round(parts.kitchen * k),
    wardrobes: Math.round(parts.wardrobes * k),
    other: Math.round(parts.other * k),
  };
  return { ...withTax, total: withTax.kitchen + withTax.wardrobes + withTax.other, units, otherNames };
}

export const lakh = (n) => "₹" + (n / 1e5).toFixed(1) + " Lakh";

export const BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "3+ BHK"];
export const PURPOSE_OPTIONS = ["Move In", "Rent Out", "Renovate"];

export function studioLink(bhk, purpose, hash) {
  const q = new URLSearchParams({ bhk: String(bhk), purpose: purpose || "" });
  return "/studio/index.html?" + q.toString() + (hash ? "#" + hash : "");
}
