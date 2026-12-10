import { useState } from "react";
import { useApp } from "../AppContext.js";
import { money } from "../data.js";
import Pic from "./Pic.jsx";
import Stepper from "./Stepper.jsx";

function Summary({ d, p, n }) {
  return (
    <aside className="summary" aria-label="Trip summary">
      <Pic d={d} />
      <div className="summary-body">
        <h3>{d.name}</h3>
        <dl>
          <div>
            <dt>Departs</dt>
            <dd>{p.date}</dd>
          </div>
          <div>
            <dt>Length</dt>
            <dd>{p.days} days</dd>
          </div>
          <div>
            <dt>Price per traveler</dt>
            <dd>{money(p.price)}</dd>
          </div>
          <div>
            <dt>Travelers</dt>
            <dd>× {n}</dd>
          </div>
        </dl>
        <div className="total">
          <span>Total</span>
          <b>{money(p.price * n)}</b>
        </div>
        <small>Nothing to pay now. An admin approves your booking.</small>
      </div>
    </aside>
  );
}

export default function Book() {
  const { pk, dest, pkgId, draft, setDraft, err, go, checkSlots, confirmBooking, busy } = useApp();
  const p = pk(pkgId);
  const d = dest(p.d);
  const [name, setName] = useState(draft.name);
  const [phone, setPhone] = useState(draft.phone);
  const [n, setN] = useState(Math.max(1, Math.min(p.slots, Number(draft.n) || 1)));

  const back = (
    <button className="back" onClick={() => go("browse")}>
      ← Back to packages
    </button>
  );

  /* ---- step 2: review and confirm ---- */
  if (draft.ok) {
    return (
      <>
        {back}
        <Stepper current={2} />
        <div className="book-layout">
          <div className="panel">
            <h2>Review your booking</h2>
            <p className="mut">Check everything below. You can still change it.</p>
            <ul className="review-list">
              <li>
                <span>Trip</span>
                <b>
                  {d.name}, {p.days} days
                </b>
              </li>
              <li>
                <span>Departure</span>
                <b>{p.date}</b>
              </li>
              <li>
                <span>Lead traveler</span>
                <b>{draft.name}</b>
              </li>
              <li>
                <span>Phone</span>
                <b>{draft.phone || "Not given"}</b>
              </li>
              <li>
                <span>Travelers</span>
                <b>{draft.n}</b>
              </li>
              <li>
                <span>Total</span>
                <b>{money(p.price * draft.n)}</b>
              </li>
            </ul>
            <p className="err" role="alert">{err}</p>
            <div className="row">
              <button className="btn" disabled={busy} onClick={confirmBooking}>
                {busy ? "Saving…" : "Confirm booking"}
              </button>
              <button
                className="btn outline"
                disabled={busy}
                onClick={() => {
                  setN(draft.n);
                  setDraft({ ...draft, ok: false });
                }}
              >
                Change details
              </button>
            </div>
          </div>
          <Summary d={d} p={p} n={draft.n} />
        </div>
      </>
    );
  }

  /* ---- step 1: traveler details ---- */
  return (
    <>
      {back}
      <Stepper current={1} />
      <div className="book-layout">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            checkSlots({ n, name, phone });
          }}
        >
          <h2>Who's travelling?</h2>
          <p className="mut">
            {d.name} · {p.slots} slot{p.slots === 1 ? "" : "s"} left
          </p>

          <label htmlFor="bn">Lead traveler name</label>
          <input id="bn" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />

          <label htmlFor="bp">Phone (optional)</label>
          <input id="bp" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />

          <label id="bt">Number of travelers</label>
          <div className="counter" role="group" aria-labelledby="bt">
            <button type="button" aria-label="One fewer" disabled={n <= 1} onClick={() => setN(n - 1)}>
              −
            </button>
            <output aria-live="polite">{n}</output>
            <button type="button" aria-label="One more" disabled={n >= p.slots} onClick={() => setN(n + 1)}>
              +
            </button>
          </div>

          <p className="err" role="alert">{err}</p>
          <div className="row" style={{ marginTop: "1.2rem" }}>
            <button className="btn" type="submit">
              Continue to review
            </button>
          </div>
        </form>
        <Summary d={d} p={p} n={n} />
      </div>
    </>
  );
}
