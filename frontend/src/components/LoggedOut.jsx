import { useApp } from "../AppContext.js";

export default function LoggedOut() {
  const { start, go } = useApp();
  return (
    <div className="auth-wrap">
      <div className="box">
        <h2>You're logged out</h2>
        <p>Thanks for visiting Wanderlux. See you on the next trip!</p>
        <div className="row">
          <button className="btn" onClick={() => start("login")}>
            Log in again
          </button>
          <button className="btn alt" onClick={() => go("home")}>
            Back to home
          </button>
        </div>
      </div>
    </div>
  );
}
