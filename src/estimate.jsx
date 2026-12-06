import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./App.css";
import EstCard from "./estcar";
import Navbar from "./navbar";
import Feet from "./feet";
import { useCatalog, BHK_OPTIONS, PURPOSE_OPTIONS, studioLink } from "./estimateData";

const KEY = "inspacecraft-estimate-choice";

function initialChoice(routeState) {
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch { saved = {}; }
  const pick = (v, list, fallback) => (list.indexOf(v) >= 0 ? v : fallback);
  const floorplan = pick(routeState && routeState.floorplan, BHK_OPTIONS, pick(saved.floorplan, BHK_OPTIONS, "2 BHK"));
  const purpose = pick(routeState && routeState.purpose, PURPOSE_OPTIONS, pick(saved.purpose, PURPOSE_OPTIONS, "Move In"));
  return { floorplan, purpose };
}

function Estimate() {
  const location = useLocation();
  const [choice] = useState(() => initialChoice(location.state));
  const { cat, error } = useCatalog();

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(choice)); } catch { /* ignore */ }
  }, [choice]);

  const bhk = BHK_OPTIONS.indexOf(choice.floorplan);

  return (
    <div>
      <Navbar />

      <section className="estimate-section">
        <div className="estimate-container">
          <h2 className="estimate-title">Your Estimate for 3 Lifestyle Options</h2>
          <p className="estimate-sub">
            {choice.floorplan} · {choice.purpose}
          </p>
        </div>
      </section>

      <EstCard cat={cat} error={error} bhk={bhk} purpose={choice.purpose} />

      <div className="estimate-actions">
        <a className="modify-btn" href={studioLink(bhk, choice.purpose)}>
          Modify Requirements →
        </a>
        <p className="estimate-hint">Choose a package room by room, add a sofa or dining table, and save your estimate as a PDF in the Design Studio.</p>
      </div>

      <Feet />
    </div>
  );
}

export default Estimate;
