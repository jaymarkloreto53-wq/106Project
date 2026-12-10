import { useApp } from "../AppContext.js";
import { api } from "../api.js";
import { useLoad } from "../useLoad.js";
import { money } from "../data.js";
import TripCard from "./TripCard.jsx";
import Hero from "./Hero.jsx";

const LIVE = ["pending approval", "approved"];

/* A big clickable summary box. */
function Tile({ label, value, note, onClick }) {
  return (
    <button className="tile" onClick={onClick}>
      <span className="tile-label">{label}</span>
      <span className="tile-value">{value}</span>
      <span className="tile-note">{note}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ visitors (not logged in) */

function GuestHome() {
  const { db, start, go } = useApp();
  const photo = (db.dests.find((d) => d.name === "Palawan") || db.dests.find((d) => d.img))?.img;
  const upcoming = db.pkgs.filter((p) => !p.departed).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      <Hero
        eyebrow="Philippines travel packages"
        title="Journeys crafted with care"
        text="Browse curated trips across the Philippines, check availability and book in a few clicks."
        image={photo}
        actions={
          <>
            <button className="btn" onClick={() => start("register")}>
              Get started, it's free
            </button>
            <button className="btn light" onClick={() => start("login")}>
              Log in
            </button>
          </>
        }
      />

      <h2 className="section-title">How it works</h2>
      <div className="how">
        <div>
          <h3>Pick a trip</h3>
          <p>Search and filter packages by type, budget and date, or explore them on the map.</p>
        </div>
        <div>
          <h3>Book in two steps</h3>
          <p>Enter who is travelling, review the total and confirm. There's nothing to pay online.</p>
        </div>
        <div>
          <h3>Get approved</h3>
          <p>Our team approves your booking and you get a notification. Change or cancel any time.</p>
        </div>
      </div>

      <div className="section-head">
        <h2 className="section-title">Upcoming departures</h2>
        <button className="btn alt" onClick={() => start("login")}>
          Log in to see all →
        </button>
      </div>
      <div className="grid">
        {upcoming.slice(0, 3).map((p) => (
          <TripCard key={p.id} p={p} />
        ))}
      </div>
      {upcoming.length === 0 && (
        <div className="empty">
          <p>No upcoming trips yet. Check back soon.</p>
          <button className="btn" onClick={() => go("map")}>
            Explore the map
          </button>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ customers */

function CustomerHome() {
  const { db, user, go, saved, filters, setFilters } = useApp();
  const { data } = useLoad(() => api.get("bookings"));

  const bookings = data?.bookings ?? [];
  const active = bookings.filter((b) => LIVE.includes(b.status));
  const pending = active.filter((b) => b.status === "pending approval").length;
  const next = active
    .filter((b) => !b.departed)
    .sort((a, b) => a.departureDate.localeCompare(b.departureDate))[0];
  const updates = data?.notifications.slice(0, 3) ?? [];
  const pinned = db.dests.filter((d) => typeof d.lat === "number").length;

  // Trips that are about to sell out.
  const fillingFast = [...db.pkgs]
    .filter((p) => p.slots > 0 && !p.departed)
    .sort((a, b) => a.slots - b.slots)
    .slice(0, 3);

  const photo = (db.dests.find((d) => d.name === "Palawan") || db.dests.find((d) => d.img))?.img;

  return (
    <>
      <Hero
        eyebrow={`Welcome back, ${user.u}`}
        title="Where to next?"
        text={
          next ? (
            <>
              Your next trip: {next.destination} on <span className="nowrap">{next.departureDate}</span>.
            </>
          ) : (
            "Pick a package, check availability and book in minutes."
          )
        }
        image={photo}
        actions={
          <>
            <button className="btn" onClick={() => go("browse")}>
              Browse packages
            </button>
            <button className="btn light" onClick={() => go("map")}>
              Explore the map
            </button>
          </>
        }
      />

      {updates.length > 0 && (
        <section aria-label="Updates">
          {updates.map((n, i) => (
            <div className="notice" key={i}>
              🔔 {n}
            </div>
          ))}
        </section>
      )}

      <h2 className="section-title">Quick actions</h2>
      <div className="tiles">
        <Tile label="Packages" value={db.pkgs.length} note="trips available to book" onClick={() => go("browse")} />
        <Tile label="Map" value={pinned} note="destinations to explore" onClick={() => go("map")} />
        <Tile
          label="Saved trips"
          value={saved.size}
          note="hearted for later"
          onClick={() => {
            setFilters({ ...filters, savedOnly: true });
            go("browse");
          }}
        />
        <Tile
          label="My bookings"
          value={data ? active.length : "–"}
          note={data ? (pending ? `${pending} awaiting approval` : "active bookings") : "loading…"}
          onClick={() => go("mine")}
        />
      </div>

      <h2 className="section-title">Your next trip</h2>
      {next ? (
        <div className="card next-trip">
          <div>
            <h3>
              {next.destination} · {next.ref}
            </h3>
            <p>
              {next.departureDate} · {next.travelers} traveler{next.travelers > 1 ? "s" : ""} · {money(next.total)}
            </p>
          </div>
          <div className="row">
            <span className={`tag ${next.status.split(" ")[0]}`}>{next.status}</span>
            <button className="btn sm" onClick={() => go("mine")}>
              View booking
            </button>
          </div>
        </div>
      ) : (
        <div className="card next-trip">
          <p style={{ margin: 0 }}>{data ? "No trips booked yet." : "Loading…"}</p>
          <button className="btn sm" onClick={() => go("browse")}>
            Find a trip
          </button>
        </div>
      )}

      {fillingFast.length > 0 && (
        <>
          <div className="section-head">
            <h2 className="section-title">Filling up fast</h2>
            <button className="btn alt" onClick={() => go("browse")}>
              See all packages →
            </button>
          </div>
          <div className="grid">
            {fillingFast.map((p) => (
              <TripCard key={p.id} p={p} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ admin */

function AdminHome() {
  const { db, user, go, setTab } = useApp();
  const { data } = useLoad(() => api.get("bookings"));
  const pending = (data?.bookings ?? []).filter((b) => b.status === "pending approval");
  const report = useLoad(() => api.get("admin/report")).data;
  const photo = db.dests.find((d) => d.img)?.img;

  const open = (tab) => {
    setTab(tab);
    go("admin");
  };

  return (
    <>
      <Hero
        eyebrow={`Signed in as ${user.u}`}
        title="Admin overview"
        text={
          data
            ? pending.length
              ? `${pending.length} booking${pending.length === 1 ? "" : "s"} waiting for your approval.`
              : "No bookings are waiting for approval."
            : "Loading the latest bookings…"
        }
        image={photo}
        actions={
          <>
            <button className="btn" onClick={() => open(pending.length ? "Bookings" : "Destinations")}>
              Open dashboard
            </button>
            <button className="btn light" onClick={() => go("map")}>
              Explore the map
            </button>
          </>
        }
      />

      <h2 className="section-title">Manage</h2>
      <div className="tiles">
        <Tile
          label="Pending approvals"
          value={data ? pending.length : "–"}
          note="bookings to review"
          onClick={() => open("Bookings")}
        />
        <Tile label="Destinations" value={db.dests.length} note="trips and photos" onClick={() => open("Destinations")} />
        <Tile label="Packages" value={db.pkgs.length} note="prices and slots" onClick={() => open("Packages")} />
        <Tile
          label="Reports"
          value={report ? money(report.sales) : "–"}
          note={report ? `sales · ${report.bookingCount} booking${report.bookingCount === 1 ? "" : "s"}` : "sales and activity"}
          onClick={() => open("Reports")}
        />
      </div>

      {pending.length > 0 && (
        <>
          <h2 className="section-title">Needs your attention</h2>
          {pending.slice(0, 3).map((b) => (
            <div className="card next-trip" key={b.ref} style={{ marginBottom: ".6rem" }}>
              <span>
                <b>{b.ref}</b> · {b.destination} · {b.travelers}× · {b.username} · {money(b.total)}
              </span>
              <button className="btn sm" onClick={() => open("Bookings")}>
                Review
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}

export default function Home() {
  const { user } = useApp();
  if (!user) return <GuestHome />;
  return user.role === "admin" ? <AdminHome /> : <CustomerHome />;
}
