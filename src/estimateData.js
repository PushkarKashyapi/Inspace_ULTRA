/* Prices for the /estimate page come from the Design Studio's own price list
   (public/studio/studio/catalog.js), so the website and the studio always agree. */
import { useEffect, useState } from "react";

const CATALOG_SRC = "/studio/studio/catalog.js";
let loading = null;

function loadCatalog() {
  if (window.IC_CATALOG) return Promise.resolve(window.IC_CATALOG);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = CATALOG_SRC;
      s.onload = () => (window.IC_CATALOG ? resolve(window.IC_CATALOG) : reject(new Error("No catalog")));
      s.onerror = () => { loading = null; reject(new Error("Could not load " + CATALOG_SRC)); };
      document.head.appendChild(s);
    });
  }
  return loading;
}

export function useCatalog() {
  const [cat, setCat] = useState(window.IC_CATALOG || null);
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
