import { useApp } from "../AppContext.js";
import { money } from "../data.js";
import Pic from "./Pic.jsx";

// Slot bar: how full a departure is. We only know slots left, so scale against a nominal 20.
function Slots({ n }) {
  const pct = Math.min(100, Math.round((n / 20) * 100));
  const cls = n <= 3 ? "low" : n <= 8 ? "mid" : "";
  return (
    <div>
      <div className={`slots ${cls}`} aria-hidden="true">
        <i style={{ width: `${Math.max(pct, 6)}%` }} />
      </div>
      <span className="slots-note">{n === 0 ? "Sold out" : n <= 3 ? `Only ${n} left!` : `${n} slots left`}</span>
    </div>
  );
}

// One package card, used on Home and Browse.
export default function TripCard({ p, showDesc = true }) {
  const { dest, pick, user, saved, toggleSave } = useApp();
  const d = dest(p.d);
  const canBook = user?.role === "customer";
  const full = p.slots === 0;
  const isSaved = saved.has(p.id);

  return (
    <article className={`card trip${p.departed ? " past" : ""}`}>
      <div className="trip-photo">
        <Pic d={d} />
        <span className="tag">{d.type}</span>
        {canBook && (
          <button
            className="heart"
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${d.name} from saved trips` : `Save ${d.name}`}
            onClick={() => toggleSave(p.id)}
          >
            {isSaved ? "♥" : "♡"}
          </button>
        )}
      </div>
      <div className="trip-body">
        <h3>{d.name}</h3>
        {showDesc && <p className="trip-desc">{d.desc}</p>}
        <div className="facts">
          <span>🗓 {p.date}</span>
          <span>⏱ {p.days} days</span>
        </div>
        {!p.departed && <Slots n={p.slots} />}
        <div className="trip-foot">
          <div>
            <small>from</small>
            <span className="price">{money(p.price)}</span> <small style={{ display: "inline" }}>/ traveler</small>
          </div>
          {p.departed ? (
            <span className="tag cancelled">Departed</span>
          ) : (
            <button className="btn sm" disabled={full} onClick={() => pick(p.id)}>
              {full ? "Sold out" : canBook ? "Book now" : "Log in to book"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
