import { useState } from "react";
import { useApp } from "../AppContext.js";

// Left photo panel + right form. On phones only the form shows.
function Shell({ children }) {
  const { db } = useApp();
  const photo = (db.dests.find((d) => d.name === "Palawan") || db.dests.find((d) => d.img))?.img;
  return (
    <div className="auth-split">
      <aside className="auth-side" style={photo ? { backgroundImage: `url(${photo})` } : undefined}>
        <div className="auth-side-text">
          <p className="banner-eyebrow">Wanderlux</p>
          <h2>Your next trip starts here</h2>
          <ul>
            <li>Browse curated trips across the Philippines</li>
            <li>Book in two quick steps, with nothing to pay online</li>
            <li>Change or cancel from My bookings</li>
          </ul>
        </div>
      </aside>
      <div className="auth-main">{children}</div>
    </div>
  );
}

// Password input with a Show / Hide button.
function PasswordField({ id, label, value, onChange, autoComplete, hint }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="pw">
        <input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-pressed={show}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

function Verify() {
  const { reg, confirmEmail, busy, start } = useApp();
  return (
    <div className="auth-form">
      <h2>Verify your email</h2>
      <p className="mut sub">
        We sent a confirmation link to <b>{reg.email}</b>. Open it to activate your account.
      </p>
      {reg.token ? (
        <>
          <button className="btn block" onClick={confirmEmail} disabled={busy}>
            {busy ? "Please wait…" : "Open confirmation link"}
          </button>
          <p className="hint">Demo mode: email sending is off, so this button stands in for the link.</p>
        </>
      ) : (
        <button className="btn block" onClick={() => start("login")}>
          Back to log in
        </button>
      )}
    </div>
  );
}

function Register() {
  const { err, register, start, busy } = useApp();
  const [u, setU] = useState("");
  const [e, setE] = useState("");
  const [p, setP] = useState("");

  const submit = (ev) => {
    ev.preventDefault();
    register(u.trim(), e.trim(), p);
  };

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <h2>Create your account</h2>
      <p className="mut sub">Free, and takes under a minute.</p>

      <div className="field">
        <label htmlFor="ru">Username</label>
        <input id="ru" autoComplete="username" value={u} onChange={(ev) => setU(ev.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="re">Email</label>
        <input id="re" type="email" autoComplete="email" value={e} onChange={(ev) => setE(ev.target.value)} />
      </div>
      <PasswordField
        id="rp"
        label="Password"
        autoComplete="new-password"
        value={p}
        onChange={setP}
        hint="At least 8 characters."
      />

      <p className="err" role="alert">{err}</p>
      <button className="btn block" type="submit" disabled={busy}>
        {busy ? "Please wait…" : "Create account"}
      </button>
      <p className="auth-switch">
        Already have an account?{" "}
        <button type="button" className="linkbtn" onClick={() => start("login")}>
          Log in
        </button>
      </p>
    </form>
  );
}

function Login() {
  const { err, login, start, busy } = useApp();
  const [u, setU] = useState("");
  const [p, setP] = useState("");

  const submit = (ev) => {
    ev.preventDefault();
    login(u.trim(), p);
  };

  return (
    <form className="auth-form" onSubmit={submit}>
      <h2>Welcome back</h2>
      <p className="mut sub">Log in to book trips and manage your bookings.</p>

      <div className="field">
        <label htmlFor="lu">Username</label>
        <input id="lu" autoComplete="username" value={u} onChange={(ev) => setU(ev.target.value)} />
      </div>
      <PasswordField id="lp" label="Password" autoComplete="current-password" value={p} onChange={setP} />

      <p className="err" role="alert">{err}</p>
      <button className="btn block" type="submit" disabled={busy}>
        {busy ? "Logging in…" : "Log in"}
      </button>
      <p className="auth-switch">
        New to Wanderlux?{" "}
        <button type="button" className="linkbtn" onClick={() => start("register")}>
          Create an account
        </button>
      </p>
    </form>
  );
}

export default function Auth() {
  const { mode, reg } = useApp();
  return <Shell>{mode === "verify" && reg ? <Verify /> : mode === "register" ? <Register /> : <Login />}</Shell>;
}
