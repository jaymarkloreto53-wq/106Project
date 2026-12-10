import { useEffect, useRef, useState } from "react";
import { useApp } from "../AppContext.js";
import { api } from "../api.js";
import { useLoad } from "../useLoad.js";
import { money } from "../data.js";
import LocationPicker from "./LocationPicker.jsx";

const TABS = ["Destinations", "Packages", "Bookings", "Users", "Reports"];
const gap = { marginBottom: ".6rem" };

function Status({ loading, error, reload }) {
  if (loading) return <p role="status">Loading…</p>;
  if (error)
    return (
      <p className="err" role="alert">
        {error}{" "}
        <button className="btn alt" onClick={reload}>
          Try again
        </button>
      </p>
    );
  return null;
}

/* ---------------------------------------------------------------- destinations */

function DestRow({ d }) {
  const { run, busy, refreshCatalog, toast } = useApp();
  const [name, setName] = useState(d.name);
  const [type, setType] = useState(d.type);
  const [desc, setDesc] = useState(d.desc);
  const [lat, setLat] = useState(d.lat ?? "");
  const [lng, setLng] = useState(d.lng ?? "");
  const [showMap, setShowMap] = useState(false);

  const save = async () => {
    const ok = await run(
      () => api.put(`destinations/${d.id}`, { name, type, description: desc, lat, lng }),
      `Saved: ${name}`,
    );
    if (ok) refreshCatalog();
  };

  const upload = async (file) => {
    if (!file) return;
    if (file.size > 2e6) return toast("Choose an image under 2 MB.");
    const form = new FormData();
    form.append("image", file);
    const ok = await run(() => api.upload(`destinations/${d.id}/image`, form), `Photo updated for ${d.name}`);
    if (ok) refreshCatalog();
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${d.name} and its packages?`)) return;
    const ok = await run(() => api.del(`destinations/${d.id}`), `Deleted ${d.name}`);
    if (ok) refreshCatalog();
  };

  return (
    <div className="card row" style={gap}>
      {d.img ? (
        <img className="thumb" src={d.img} alt="" />
      ) : (
        <span className="thumb none" aria-hidden="true">
          No photo
        </span>
      )}
      <input value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 2 }} aria-label="Name" />
      <input value={type} onChange={(e) => setType(e.target.value)} style={{ flex: 1 }} aria-label="Type" />
      <input value={desc} onChange={(e) => setDesc(e.target.value)} style={{ flex: 4 }} aria-label="Description" />
      <input type="number" step="any" placeholder="Lat" value={lat} onChange={(e) => setLat(e.target.value)} style={{ width: "6.5rem" }} aria-label="Latitude" />
      <input type="number" step="any" placeholder="Lng" value={lng} onChange={(e) => setLng(e.target.value)} style={{ width: "6.5rem" }} aria-label="Longitude" />
      <button className="btn sm outline" type="button" onClick={() => setShowMap(!showMap)} aria-expanded={showMap}>
        📍 {showMap ? "Hide map" : "Pick on map"}
      </button>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={`Photo for ${d.name}`}
        onChange={(e) => {
          upload(e.target.files[0]);
          e.target.value = "";
        }}
        style={{ flex: 3 }}
      />
      <button className="btn sm" disabled={busy} onClick={save}>
        Save
      </button>{" "}
      <button className="btn sm bad" disabled={busy} onClick={remove}>
        Delete
      </button>
      {showMap && (
        <div style={{ flexBasis: "100%" }}>
          <LocationPicker
            lat={lat}
            lng={lng}
            onChange={(la, ln) => {
              setLat(la);
              setLng(ln);
            }}
          />
          <p className="hint">Press Save to keep the new location.</p>
        </div>
      )}
    </div>
  );
}

const EMPTY = { name: "", type: "", desc: "", days: "", price: "", slots: "", date: "", lat: "", lng: "" };
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

function NewDest() {
  const { run, busy, refreshCatalog, toast } = useApp();
  const [f, setF] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [open, setOpen] = useState(false);
  const fileInput = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Free the preview image when it is replaced or the form closes.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choose = (picked) => {
    if (!picked) return;
    if (!OK_TYPES.includes(picked.type)) return toast("Choose a JPG, PNG or WebP image.");
    if (picked.size > 2e6) return toast("Choose an image under 2 MB.");
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const reset = () => {
    setF(EMPTY);
    setFile(null);
    setPreview("");
    if (fileInput.current) fileInput.current.value = "";
  };

  const add = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return toast("Enter a destination name.");
    if (!Number(f.price)) return toast("Enter a package price so travelers can book it.");
    const body = {
      name: f.name,
      type: f.type,
      description: f.desc,
      price: Number(f.price),
      lat: f.lat,
      lng: f.lng,
    };
    if (f.days) body.days = Number(f.days);
    if (f.slots) body.slots = Number(f.slots);
    if (f.date) body.date = f.date;

    const created = await run(() => api.post("destinations", body));
    if (!created) return;
    let msg = `Added ${f.name.trim()}`;
    if (file) {
      const form = new FormData();
      form.append("image", file);
      const up = await run(() => api.upload(`destinations/${created.id}/image`, form));
      if (!up) msg += " (the photo could not be uploaded. Add it from the list below.)";
    }
    toast(msg);
    reset();
    setOpen(false);
    refreshCatalog();
  };

  if (!open) {
    return (
      <button className="btn" onClick={() => setOpen(true)}>
        + Add a destination
      </button>
    );
  }

  return (
    <form className="panel" onSubmit={add}>
      <div className="row spread">
        <h3 style={{ margin: 0 }}>New destination</h3>
        <button
          className="btn alt"
          type="button"
          onClick={() => {
            reset();
            setOpen(false);
          }}
        >
          Cancel
        </button>
      </div>

      <div className="form-grid">
        <div className="span2">
          <label htmlFor="nn">Name *</label>
          <input id="nn" value={f.name} onChange={set("name")} />
        </div>
        <div>
          <label htmlFor="nt">Type</label>
          <input id="nt" list="dest-types" placeholder="Beach, Culture…" value={f.type} onChange={set("type")} />
          <datalist id="dest-types">
            {["Beach", "Culture", "Adventure", "Nature", "City"].map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
        <div className="span3">
          <label htmlFor="nd">Description</label>
          <textarea id="nd" rows={2} value={f.desc} onChange={set("desc")} />
        </div>
        <div>
          <label htmlFor="np">Price per traveler (₱) *</label>
          <input id="np" type="number" min="1" value={f.price} onChange={set("price")} />
        </div>
        <div>
          <label htmlFor="ny">Days</label>
          <input id="ny" type="number" min="1" placeholder="3" value={f.days} onChange={set("days")} />
        </div>
        <div>
          <label htmlFor="ns">Slots</label>
          <input id="ns" type="number" min="1" placeholder="10" value={f.slots} onChange={set("slots")} />
        </div>
        <div>
          <label htmlFor="ne">Departure date</label>
          <input id="ne" type="date" value={f.date} onChange={set("date")} />
        </div>
      </div>

      <label htmlFor="ni">Photo (JPG, PNG or WebP, max 2 MB)</label>
      <div className="row">
        <input
          id="ni"
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => choose(e.target.files[0])}
          style={{ flex: 1, minWidth: "14rem" }}
        />
        {preview && <img className="thumb big" src={preview} alt="Chosen photo preview" />}
      </div>

      <label>Location on the map</label>
      <LocationPicker
        lat={f.lat}
        lng={f.lng}
        onChange={(la, ln) => setF((cur) => ({ ...cur, lat: la, lng: ln }))}
      />
      <div className="form-grid">
        <div>
          <label htmlFor="nla">Latitude</label>
          <input id="nla" type="number" step="any" value={f.lat} onChange={set("lat")} />
        </div>
        <div>
          <label htmlFor="nlo">Longitude</label>
          <input id="nlo" type="number" step="any" value={f.lng} onChange={set("lng")} />
        </div>
        <div style={{ alignSelf: "end" }}>
          <button className="btn sm outline" type="button" onClick={() => setF({ ...f, lat: "", lng: "" })}>
            Clear pin
          </button>
        </div>
      </div>

      <div className="row" style={{ marginTop: "1.2rem" }}>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Add destination"}
        </button>
      </div>
    </form>
  );
}

function Destinations() {
  const { db } = useApp();
  return (
    <>
      <div style={{ marginBottom: "1rem" }}>
        <NewDest />
      </div>
      {db.dests.map((d) => (
        <DestRow key={`${d.id}-${d.name}-${d.lat}-${d.lng}-${d.img}`} d={d} />
      ))}
    </>
  );
}

/* ---------------------------------------------------------------- packages */

function PkgRow({ p }) {
  const { dest, run, busy, refreshCatalog } = useApp();
  const [price, setPrice] = useState(String(p.price));
  const [slots, setSlots] = useState(String(p.slots));
  const [date, setDate] = useState(p.date);

  const update = async () => {
    const ok = await run(
      () => api.put(`packages/${p.id}`, { price: Number(price), slots: Number(slots), date }),
      "Package updated",
    );
    if (ok) refreshCatalog();
  };

  return (
    <div className="card row" style={gap}>
      <b style={{ flex: 2 }}>
        {dest(p.d)?.name} · {p.days}d {p.departed && <span className="tag cancelled">Departed</span>}
      </b>
      <label style={{ margin: 0 }}>Departs</label>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Departure date" />
      <label style={{ margin: 0 }}>Price ₱</label>
      <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: "7rem" }} />
      <label style={{ margin: 0 }}>Slots</label>
      <input type="number" value={slots} onChange={(e) => setSlots(e.target.value)} style={{ width: "5rem" }} />
      <button className="btn sm" disabled={busy} onClick={update}>
        Update
      </button>
    </div>
  );
}

function Packages() {
  const { db } = useApp();
  // The key makes each row re-read its numbers when a booking changes the slot count.
  return db.pkgs.map((p) => <PkgRow key={`${p.id}-${p.price}-${p.slots}-${p.date}`} p={p} />);
}

/* ---------------------------------------------------------------- bookings */

function Bookings() {
  const { run, busy, refreshCatalog } = useApp();
  const { data, loading, error, reload } = useLoad(() => api.get("bookings"));

  const decide = async (ref, status) => {
    const ok = await run(() => api.post(`bookings/${ref}/decision`, { status }), `Booking ${ref} ${status}`);
    if (ok) {
      refreshCatalog();
      reload();
    }
  };

  return (
    <>
      <Status loading={loading} error={error} reload={reload} />
      {data &&
        (data.bookings.length ? (
          data.bookings.map((b) => (
            <div className="card row" style={{ ...gap, justifyContent: "space-between" }} key={b.ref}>
              <span>
                <b>{b.ref}</b> · {b.destination} · {b.travelers}× · {b.username} · {money(b.total)}{" "}
                <span className={`tag ${b.status.split(" ")[0]}`}>{b.status}</span>
              </span>
              {b.status === "pending approval" && (
                <span>
                  <button className="btn sm" disabled={busy} onClick={() => decide(b.ref, "approved")}>
                    Approve
                  </button>{" "}
                  <button className="btn sm bad" disabled={busy} onClick={() => decide(b.ref, "rejected")}>
                    Reject
                  </button>
                </span>
              )}
            </div>
          ))
        ) : (
          <p>No bookings yet.</p>
        ))}
    </>
  );
}

/* ---------------------------------------------------------------- users + reviews */

function Users() {
  const { run, busy } = useApp();
  const users = useLoad(() => api.get("admin/users"));
  const reviews = useLoad(() => api.get("admin/reviews"));

  const remove = async (id) => {
    if (await run(() => api.del(`admin/reviews/${id}`), "Review removed")) reviews.reload();
  };

  return (
    <>
      <h3>Users</h3>
      <Status loading={users.loading} error={users.error} reload={users.reload} />
      {users.data && (
        <div className="scroll">
          {users.data.users.map((u) => (
            <p key={u.id}>
              {u.username} · {u.role} · {u.email}
              {u.verified ? "" : " · not confirmed"}
            </p>
          ))}
        </div>
      )}
      <h3>Reviews</h3>
      <Status loading={reviews.loading} error={reviews.error} reload={reviews.reload} />
      {reviews.data &&
        (reviews.data.reviews.length ? (
          reviews.data.reviews.map((r) => (
            <div className="card row" style={{ ...gap, justifyContent: "space-between" }} key={r.id}>
              <span>
                {r.username} {"★".repeat(r.stars)} {r.text}
              </span>
              <button className="btn sm bad" disabled={busy} onClick={() => remove(r.id)}>
                Remove
              </button>
            </div>
          ))
        ) : (
          <p>No reviews to manage yet.</p>
        ))}
    </>
  );
}

/* ---------------------------------------------------------------- reports */

function Stat({ label, value, note }) {
  return (
    <div className="tile" style={{ cursor: "default" }}>
      <span className="tile-label">{label}</span>
      <span className="tile-value">{value}</span>
      <span className="tile-note">{note}</span>
    </div>
  );
}

function Reports() {
  const { data: r, loading, error, reload } = useLoad(() => api.get("admin/report"));
  const mx = r ? Math.max(1, ...r.byDestination.map((x) => x.total)) : 1;
  const sc = r?.statusCounts;
  // Older backend (not updated yet): fall back to the figures it does send.
  const approved = r?.approvedSales ?? null;

  return (
    <>
      <div className="row spread" style={{ marginBottom: "1rem" }}>
        <p className="mut" style={{ margin: 0 }}>
          Live figures from the database. Cancelled and rejected bookings are not counted as sales.
        </p>
        <button className="btn sm outline" onClick={reload} disabled={loading}>
          {loading ? "Refreshing…" : "↻ Refresh"}
        </button>
      </div>
      <Status loading={loading && !r} error={error} reload={reload} />
      {r && (
        <>
          <div className="tiles">
            <Stat label="Total sales" value={money(r.sales)} note="approved + pending bookings" />
            <Stat
              label="Approved sales"
              value={approved === null ? "–" : money(approved)}
              note={approved === null ? "update backend/src/admin.php" : "confirmed by an admin"}
            />
            <Stat
              label="Awaiting approval"
              value={r.pendingSales === undefined ? "–" : money(r.pendingSales)}
              note={sc ? `${sc["pending approval"]} booking${sc["pending approval"] === 1 ? "" : "s"}` : ""}
            />
            <Stat
              label="Bookings"
              value={r.bookingCount}
              note={r.travelers === undefined ? "active bookings" : `${r.travelers} traveler${r.travelers === 1 ? "" : "s"}`}
            />
          </div>

          {sc && (
            <>
              <h3 style={{ marginTop: "1.8rem" }}>Bookings by status</h3>
              <div className="row">
                {Object.entries(sc).map(([k, n]) => (
                  <span key={k} className={`tag ${k.split(" ")[0]}`}>
                    {k}: {n}
                  </span>
                ))}
              </div>
            </>
          )}

          <h3 style={{ marginTop: "1.8rem" }}>Sales by destination</h3>
          {r.byDestination.length ? (
            <div className="panel">
              {r.byDestination.map((x) => (
                <div key={x.name} style={{ marginBottom: "0.8rem" }}>
                  <div className="row spread" style={{ marginBottom: "0.2rem" }}>
                    <span>
                      {x.name}
                      {x.count ? <small> · {x.count} booking{x.count === 1 ? "" : "s"}</small> : null}
                    </span>
                    <b className="price" style={{ fontSize: "1rem" }}>
                      {money(x.total)}
                    </b>
                  </div>
                  <div className="bar" style={{ width: `${Math.max(3, (x.total / mx) * 100)}%` }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">
              <p>No sales yet. Log in as a customer, book a trip, then approve it from the Bookings tab.</p>
            </div>
          )}

          <h3 style={{ marginTop: "1.8rem" }}>Recent activity</h3>
          {r.log.length ? (
            <div className="panel" style={{ padding: "0.6rem 1.2rem" }}>
              {r.log.map((l, i) => (
                <div key={i} className="row" style={{ padding: "0.4rem 0", borderBottom: "1px solid var(--sand)" }}>
                  <small style={{ minWidth: "10.5rem" }}>{l.at}</small>
                  <span>{l.message}</span>
                </div>
              ))}
            </div>
          ) : (
            <small>Nothing logged yet.</small>
          )}
        </>
      )}
    </>
  );
}

const PANELS = { Destinations, Packages, Bookings, Users, Reports };

export default function Admin() {
  const { tab, setTab, pendingCount } = useApp();
  const Panel = PANELS[tab];

  return (
    <>
      <div className="page-head">
        <h2>Admin dashboard</h2>
        <p className="mut">Manage destinations, packages, bookings and users.</p>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} aria-current={tab === t} onClick={() => setTab(t)}>
            {t}
            {t === "Bookings" && pendingCount > 0 ? ` (${pendingCount})` : ""}
          </button>
        ))}
      </div>
      <Panel />
    </>
  );
}
