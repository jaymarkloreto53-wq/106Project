import { useApp } from "../AppContext.js";
import { money } from "../data.js";
import Stepper from "./Stepper.jsx";

export default function Done() {
  const { last: b, go } = useApp();
  if (!b) {
    return (
      <div className="empty">
        <h3>Nothing to show</h3>
        <button className="btn" onClick={() => go("mine")}>
          Go to my bookings
        </button>
      </div>
    );
  }
  return (
    <div className="success">
      <Stepper current={3} />
      <div className="panel">
        <div className="tick" aria-hidden="true">
          ✓
        </div>
        <h2>Booking received!</h2>
        <p>Your reference number</p>
        <div className="ref">{b.ref}</div>
        <p>
          {b.destination} · {b.departureDate} · {b.travelers} traveler{b.travelers > 1 ? "s" : ""} ·{" "}
          <b>{money(b.total)}</b>
        </p>
        <p>
          Status: <span className="tag pending">{b.status}</span>
        </p>
        <ol className="next-steps">
          <li>An admin reviews your booking.</li>
          <li>You'll see a notification on your home page and in My bookings once it's approved.</li>
          <li>Need to change the number of travelers or cancel? Do it from My bookings.</li>
        </ol>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="btn" onClick={() => go("mine")}>
            View my bookings
          </button>
          <button className="btn outline" onClick={() => go("browse")}>
            Book another trip
          </button>
        </div>
      </div>
    </div>
  );
}
