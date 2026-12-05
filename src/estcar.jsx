import { Fragment, useState } from "react";
import "./App.css";
import { TIER_KEYS, estimateFor, lakh, studioLink } from "./estimateData";

const TIER_INFO = {
  b: { name: "Essential Interiors", file: "essential" },
  s: { name: "Comfort Interiors", file: "comfort" },
  p: { name: "Luxury Interiors", file: "luxury" },
};
const ROOMS = ["living", "kitchen", "bedroom"];
const ROOM_NAMES = { living: "Living room", kitchen: "Kitchen", bedroom: "Bedroom" };

function EstimateCard({ tierKey, est, subtitle, popular, bhk, purpose }) {
  const [current, setCurrent] = useState(0);
  const info = TIER_INFO[tierKey];
  const images = ROOMS.map((r) => "/studio/img/compare/" + r + "-" + info.file + ".webp");
  const next = () => setCurrent((p) => (p === images.length - 1 ? 0 : p + 1));
  const prev = () => setCurrent((p) => (p === 0 ? images.length - 1 : p - 1));

  const breakdown = [
    { icon: "/bed53.png", title: "Kitchen", price: est ? lakh(est.kitchen) : "…" },
    { icon: "/bed30.png", title: "Wardrobes", price: est ? lakh(est.wardrobes) : "…" },
    { icon: "/bed36.png", title: "Other", price: est ? lakh(est.other) : "…" },
  ];

  return (
    <div className="estimate-plan">
      <div className="estimate-head">
        <div>
          <div className="plan-title">
            <h3>{info.name}</h3>
            {popular && <span className="popular-tag">RECOMMENDED</span>}
          </div>
          <p>{subtitle}</p>
        </div>

        <div className="price-area">
          <h2>{est ? lakh(est.total) : "…"}</h2>
          <a href={studioLink(bhk, purpose, "materials")}>View details</a>
        </div>
      </div>

      <div className="image-slider">
        <button type="button" className="slide-btn left" onClick={prev} aria-label="Previous picture">❮</button>
        <img src={images[current]} alt={ROOM_NAMES[ROOMS[current]] + " in " + info.name} loading="lazy" />
        <span className="slide-label">{ROOM_NAMES[ROOMS[current]]}</span>
        <button type="button" className="slide-btn right" onClick={next} aria-label="Next picture">❯</button>
      </div>

      <div className="estimate-footer">
        {breakdown.map((item, index) => (
          <Fragment key={item.title}>
            <div className="estimate-feature">
              <img src={item.icon} alt="" />
              <div>
                <span>{item.title}</span>
                <strong>{item.price}</strong>
              </div>
            </div>
            {index !== breakdown.length - 1 && <div className="plus">+</div>}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function EstCard({ cat, error, bhk, purpose }) {
  const recommended = purpose === "Rent Out" ? "b" : "s";
  return (
    <section className="estimate-cards">
      {error && <p className="estimate-note">Prices could not load. Please refresh the page.</p>}

      <div className="cards-grid">
        {TIER_KEYS.map((t) => (
          <EstimateCard
            key={t}
            tierKey={t}
            est={cat ? estimateFor(cat, bhk, t) : null}
            subtitle={cat ? cat.tiers[t].tag : ""}
            popular={t === recommended}
            bhk={bhk}
            purpose={purpose}
          />
        ))}
      </div>

      <p className="estimate-note">
        <strong>Note:</strong> Prices include GST and are for a standard-size home. This is an
        approximate estimate and may vary with dimensions, material, customization and the final
        scope of work.
      </p>
    </section>
  );
}

export default EstCard;
