import { useApp } from "../AppContext.js";
import { NO_FILTERS } from "../data.js";
import TripCard from "./TripCard.jsx";

const SORTS = {
  soonest: "Departing soonest",
  cheapest: "Price: low to high",
  priciest: "Price: high to low",
  shortest: "Shortest trip",
  fewest: "Fewest slots left",
};

const sorters = {
  soonest: (a, b) => a.date.localeCompare(b.date),
  cheapest: (a, b) => a.price - b.price,
  priciest: (a, b) => b.price - a.price,
  shortest: (a, b) => a.days - b.days,
  fewest: (a, b) => a.slots - b.slots,
};

export default function Browse() {
  const { db, dest, filters: f, setFilters, saved, user } = useApp();

  const q = f.q.trim().toLowerCase();
  const budget = +f.budget || 0;
  const list = db.pkgs
    .filter((p) => {
      const d = dest(p.d);
      return (
        (!f.hideDeparted || !p.departed) &&
        (!f.savedOnly || saved.has(p.id)) &&
        (!f.date || p.date >= f.date) &&
        (!budget || p.price <= budget) &&
        (!f.type || d.type === f.type) &&
        (!q || `${d.name} ${d.type} ${d.desc}`.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => Number(a.departed) - Number(b.departed) || sorters[f.sort](a, b));

  const types = [...new Set(db.dests.map((d) => d.type).filter(Boolean))];
  const set = (key) => (e) => setFilters({ ...f, [key]: e.target.value });
  const active =
    JSON.stringify({ ...f, sort: "" }) !== JSON.stringify({ ...NO_FILTERS, sort: "" });

  return (
    <>
      <div className="page-head">
        <h2>Find your trip</h2>
        <p className="mut">Search, filter and sort the packages. Tap ♡ on a trip to save it for later.</p>
      </div>

      <section className="toolbar" aria-label="Search and filters">
        <div className="toolbar-main">
          <div className="search">
            <label htmlFor="fq">Search</label>
            <input id="fq" type="search" placeholder="Try “beach”, “Palawan”, “culture”…" value={f.q} onChange={set("q")} />
          </div>
          <div className="sort">
            <label htmlFor="fs">Sort by</label>
            <select id="fs" value={f.sort} onChange={set("sort")}>
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="chips" role="group" aria-label="Trip type">
          <button className="chip" aria-pressed={!f.type} onClick={() => setFilters({ ...f, type: "" })}>
            All types
          </button>
          {types.map((t) => (
            <button
              key={t}
              className="chip"
              aria-pressed={f.type === t}
              onClick={() => setFilters({ ...f, type: f.type === t ? "" : t })}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="toolbar-more">
          <div>
            <label htmlFor="fd">Leaving after</label>
            <input id="fd" type="date" value={f.date} onChange={set("date")} />
          </div>
          <div>
            <label htmlFor="fb">Max budget (₱)</label>
            <input id="fb" type="number" min="0" placeholder="No limit" value={f.budget} onChange={set("budget")} />
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={f.hideDeparted}
              onChange={(e) => setFilters({ ...f, hideDeparted: e.target.checked })}
            />
            Hide trips that already left
          </label>
          {user?.role === "customer" && (
            <label className="check">
              <input
                type="checkbox"
                checked={f.savedOnly}
                onChange={(e) => setFilters({ ...f, savedOnly: e.target.checked })}
              />
              Saved trips only ({saved.size})
            </label>
          )}
        </div>
      </section>

      <div className="result-bar">
        <span role="status">
          <b>{list.length}</b> trip{list.length === 1 ? "" : "s"} found
        </span>
        {active && (
          <button className="btn sm outline" onClick={() => setFilters(NO_FILTERS)}>
            Clear all filters
          </button>
        )}
      </div>

      {list.length ? (
        <div className="grid">
          {list.map((p) => (
            <TripCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>No trips match</h3>
          <p>Try a higher budget, a different type, or clear the filters.</p>
          <button className="btn" onClick={() => setFilters(NO_FILTERS)}>
            Show all trips
          </button>
        </div>
      )}
    </>
  );
}
