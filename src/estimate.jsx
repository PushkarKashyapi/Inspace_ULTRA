import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./App.css";
import EstCard, { CeilingInfo } from "./estcar";
import Navbar from "./navbar";
import Feet from "./feet";
import { useCatalog, estimateFor, BHK_OPTIONS, PURPOSE_OPTIONS, studioLink } from "./estimateData";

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
  const [choice, setChoice] = useState(() => initialChoice(location.state));
  const [editing, setEditing] = useState(false);
  const { cat, error } = useCatalog();

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(choice)); } catch { /* ignore */ }
  }, [choice]);

  const bhk = BHK_OPTIONS.indexOf(choice.floorplan);
  const base = cat ? estimateFor(cat, bhk, "s") : null;
  const wardrobeUnits = base ? base.units.wardrobes : bhk + 1;
  const otherUnits = base ? base.units.other : 0;
  const included = ["Kitchen", wardrobeUnits + (wardrobeUnits === 1 ? " Wardrobe" : " Wardrobes"), otherUnits + " Other Interiors"].join(", ");

  return (
    <div>
      <Navbar />

      <section className="estimate-section">
        <div className="estimate-container">
          <h2 className="estimate-title">Your Estimate for 3 Lifestyle Options</h2>
          <p className="estimate-sub">
            {choice.floorplan} · {choice.purpose}
          </p>

          <div className="estimate-card">
            <div className="estimate-top">
              <div className="estimate-item">
                <img src="/bed53.png" alt="" />
                <div>
                  <h3>Kitchen</h3>
                  <span>( Included )</span>
                </div>
              </div>

              <div className="estimate-divider"></div>

              <div className="estimate-item">
                <img src="/bed30.png" alt="" />
                <div>
                  <h3>Wardrobes</h3>
                  <span>( {wardrobeUnits} {wardrobeUnits === 1 ? "Unit" : "Units"} )</span>
                </div>
              </div>

              <div className="estimate-divider"></div>

              <div className="estimate-item">
                <img src="/bed36.png" alt="" />
                <div>
                  <h3>Other Interiors <CeilingInfo cat={cat} /></h3>
                  <span>( {otherUnits} Units )</span>
                </div>
              </div>
            </div>

            <div className="estimate-bottom">
              <div className="estimate-info">
                <strong>WHAT'S INCLUDED: </strong>
                {included}
                <small>
                  {base && base.otherNames.length ? "Other interiors: " + base.otherNames.join(", ") + ". " : ""}
                  Get a price closer to your requirement by changing the details.
                </small>
              </div>

              <button type="button" className="edit-btn" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
                {editing ? "DONE" : "EDIT"}
              </button>
            </div>

            {editing && (
              <div className="estimate-edit">
                <div>
                  <h4>Your Floorplan</h4>
                  <div className="estimate-options">
                    {BHK_OPTIONS.map((p) => (
                      <button key={p} type="button" className={choice.floorplan === p ? "selected" : ""} aria-pressed={choice.floorplan === p}
                        onClick={() => setChoice((c) => ({ ...c, floorplan: p }))}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h4>Purpose</h4>
                  <div className="estimate-options">
                    {PURPOSE_OPTIONS.map((p) => (
                      <button key={p} type="button" className={choice.purpose === p ? "selected" : ""} aria-pressed={choice.purpose === p}
                        onClick={() => setChoice((c) => ({ ...c, purpose: p }))}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <a className="modify-btn" href={studioLink(bhk, choice.purpose)}>
            Modify Requirements →
          </a>
          <p className="estimate-hint">Choose a package room by room, add a sofa or dining table, and save your estimate as a PDF in the Design Studio.</p>
        </div>
      </section>

      <EstCard cat={cat} error={error} bhk={bhk} purpose={choice.purpose} />

      <Feet />
    </div>
  );
}

export default Estimate;
