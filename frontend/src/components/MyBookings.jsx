import { useState } from "react";
import { useApp } from "../AppContext.js";
import { api } from "../api.js";
import { useLoad } from "../useLoad.js";
import { money } from "../data.js";
import Pic from "./Pic.jsx";

const STATUS_HELP = {
  "pending approval": "Waiting for an admin to approve this booking.",
  approved: "You're all set. Have a great trip!",
  rejected: "This booking wasn't approved. Your slots were released.",
  cancelled: "You cancelled this booking. Your slots were released.",
};

function BookingCard({ b, reload }) {
  const { run, busy, refreshCatalog, toast, db } = useApp();
  const live = !["cancelled", "rejected"].includes(b.status);
  const canChange = live && !b.departed; // a trip that has already left can't be changed or cancelled
  const d = db.dests.find((x) => x.name === b.destination);
  const [count, setCount] = useState(String(b.travelers));
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");

  const changed = async (fn, msg) => {
    if (await run(fn, msg)) {
      refreshCatalog(); // slot counts moved
      reload();
    }
  };

  const cancel = () => {
    if (!window.confirm(`Cancel booking ${b.ref} to ${b.destination}?`)) return;
    changed(() => api.post(`bookings/${b.ref}/cancel`), "Booking cancelled");
  };

  return (
    <article className="card booking">
      {d ? <Pic d={d} /> : <div className="pic" />}
      <div className="booking-body">
        <div className="booking-top">
          <div>
            <h3>{b.destination}</h3>
            <span className="ref-small">{b.ref}</span>
          </div>
          <span className={`tag ${b.status.split(" ")[0]}`}>{b.status}</span>
        </div>
        <p style={{ margin: "0.4rem 0 0" }}>
          🗓 {b.departureDate} · {b.days} days · {b.travelers} traveler{b.travelers > 1 ? "s" : ""} ·{" "}
          <b className="price" style={{ fontSize: "1rem" }}>
            {money(b.total)}
          </b>
        </p>
        <p className="booking-note mut">
          {live && b.departed ? "This trip has already departed, so it can no longer be changed or cancelled." : STATUS_HELP[b.status]}
        </p>

        {canChange && (
          <div className="booking-actions">
            <label htmlFor={`m${b.ref}`}>Travelers</label>
            <input
              id={`m${b.ref}`}
              type="number"
              min="1"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
            <button
              className="btn sm"
              disabled={busy || Number(count) === b.travelers}
              onClick={() =>
                changed(() => api.patch(`bookings/${b.ref}`, { travelers: Number(count) }), "Booking updated")
              }
            >
              Update
            </button>
            <button className="btn sm bad" disabled={busy} onClick={cancel} style={{ marginLeft: "auto" }}>
              Cancel booking
            </button>
          </div>
        )}

        {b.status === "approved" &&
          (b.review ? (
            <div className="booking-actions">
              <span>
                Your review: <span style={{ color: "var(--gold)" }}>{"★".repeat(b.review.stars)}</span> {b.review.text}
              </span>
            </div>
          ) : (
            <div className="booking-actions" style={{ display: "block" }}>
              <b style={{ color: "var(--hd)" }}>Leave a review</b>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} aria-label={`${i} stars`} onClick={() => setStars(i)}>
                    {i <= stars ? "★" : "☆"}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                placeholder="How was the trip?"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <p style={{ marginTop: "0.6rem" }}>
                <button
                  className="btn sm"
                  disabled={busy}
                  onClick={() => {
                    if (!text.trim()) return toast("Write a few words first.");
                    changed(() => api.post(`bookings/${b.ref}/review`, { stars, text: text.trim() }), "Review posted");
                  }}
                >
                  Post review
                </button>
              </p>
            </div>
          ))}
      </div>
    </article>
  );
}

const GROUPS = {
  upcoming: { label: "Upcoming", test: (b) => ["pending approval", "approved"].includes(b.status) && !b.departed },
  past: { label: "Past trips", test: (b) => ["pending approval", "approved"].includes(b.status) && b.departed },
  closed: { label: "Cancelled / rejected", test: (b) => ["cancelled", "rejected"].includes(b.status) },
  all: { label: "All", test: () => true },
};

export default function MyBookings() {
  const { go } = useApp();
  const { data, error, loading, reload } = useLoad(() => api.get("bookings"));
  const [group, setGroup] = useState("upcoming");

  const all = data?.bookings ?? [];
  const shown = all.filter(GROUPS[group].test);

  return (
    <>
      <div className="page-head">
        <h2>My bookings</h2>
        <p className="mut">Change the number of travelers or cancel before departure.</p>
      </div>

      {loading && (
        <div className="loading" role="status">
          <div className="spinner" />
        </div>
      )}
      {error && (
        <p className="err" role="alert">
          {error}{" "}
          <button className="btn alt" onClick={reload}>
            Try again
          </button>
        </p>
      )}
      {data && (
        <>
          {data.notifications.slice(0, 3).map((n, i) => (
            <div className="notice" key={i}>
              🔔 {n}
            </div>
          ))}

          {all.length > 0 && (
            <div className="seg" role="group" aria-label="Filter bookings">
              {Object.entries(GROUPS).map(([k, g]) => (
                <button key={k} aria-pressed={group === k} onClick={() => setGroup(k)}>
                  {g.label} ({all.filter(g.test).length})
                </button>
              ))}
            </div>
          )}

          {shown.map((b) => (
            <BookingCard key={b.ref} b={b} reload={reload} />
          ))}

          {!shown.length && (
            <div className="empty">
              <h3>{all.length ? "Nothing in this list" : "No bookings yet"}</h3>
              <p>{all.length ? "Try another tab above." : "Pick a package to start your first trip."}</p>
              <button className="btn" onClick={() => go("browse")}>
                Browse packages
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
