import { useApp } from "../AppContext.js";

export default function Footer() {
  const { user, go } = useApp();
  const l = (label, v) => (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        go(v);
      }}
    >
      {label}
    </a>
  );
  return (
    <footer className="site">
      <div className="foot-inner">
        <span className="brand">Wanderlux</span>
        <small style={{ color: "inherit" }}>&copy; 2026 . All Rights Reserved.</small>
      </div>
    </footer>
  );
}
