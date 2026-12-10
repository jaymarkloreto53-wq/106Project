import { useEffect, useState } from "react";
import { useApp } from "../AppContext.js";

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="none" stroke="#c9a24d" strokeWidth="2" />
      <path d="M16 6l4 10-4 10-4-10z" fill="#c9a24d" />
      <circle cx="16" cy="16" r="2" fill="#14213d" />
    </svg>
  );
}

export default function Nav() {
  const { user, view, mode, go, start, logout, saved, pendingCount } = useApp();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the screen changes.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setOpen(false);
  }, [view]);

  const onAuth = view === "auth";
  const showLogin = !(onAuth && mode === "login");
  const showSignup = !(onAuth && (mode === "register" || mode === "verify"));

  // `views` = the screens that belong to this link, so it stays highlighted inside the booking flow.
  const link = (label, action, views = [], extra = null) => (
    <a
      href="#"
      aria-current={views.includes(view) ? "page" : undefined}
      onClick={(e) => {
        e.preventDefault();
        action();
      }}
    >
      {label}
      {extra}
    </a>
  );
  const badge = (n) => (n > 0 ? <span className="nav-badge">{n}</span> : null);

  return (
    <nav id="nav" aria-label="Main">
      <div className="nav-inner">
        <a
          className="brand"
          href="#"
          aria-label="Wanderlux home"
          onClick={(e) => {
            e.preventDefault();
            go("home");
          }}
        >
          <Logo /> Wanderlux
        </a>
        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "✕ Close" : "☰ Menu"}
        </button>

        <div id="nav-menu" className={`nav-menu${open ? " open" : ""}`}>
          <div className="nav-links">
            {link("Home", () => go("home"), ["home"])}
            {user?.role === "admin" && link("Dashboard", () => go("admin"), ["admin"], badge(pendingCount))}
            {user?.role === "customer" && (
              <>
                {link("Packages", () => go("browse"), ["browse", "book"])}
                {link("Map", () => go("map"), ["map"])}
                {link("My bookings", () => go("mine"), ["mine", "done"])}
              </>
            )}
            {user?.role === "admin" && link("Map", () => go("map"), ["map"])}
          </div>

          <div className="nav-side">
            {user ? (
              <>
                {user.role === "customer" && saved.size > 0 && (
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      go("browse");
                    }}
                    title="Your saved trips"
                  >
                    ♥ {saved.size}
                  </a>
                )}
                <span className="nav-user">
                  <span className="avatar" aria-hidden="true">
                    {user.u[0]}
                  </span>
                  <span>
                    <small>{user.role}</small>
                    <b>{user.u}</b>
                  </span>
                </span>
                <button className="nav-out" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                {showLogin && (
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      start("login");
                    }}
                  >
                    Log in
                  </a>
                )}
                {showSignup && (
                  <a
                    href="#"
                    className="signup"
                    onClick={(e) => {
                      e.preventDefault();
                      start("register");
                    }}
                  >
                    Sign up free
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
