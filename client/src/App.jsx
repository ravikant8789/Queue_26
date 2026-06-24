import Receptionist from "./Receptionist";
import WaitingRoom from "./WaitingRoom";

function Navigation() {
  return (
    <nav className="top-nav" aria-label="Main navigation">
      <a href="/receptionist">Receptionist</a>
      <a href="/waiting-room">Waiting Room</a>
    </nav>
  );
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";

  if (path === "/receptionist") {
    return (
      <>
        <Navigation />
        <Receptionist />
      </>
    );
  }

  if (path === "/waiting-room") {
    return <WaitingRoom />;
  }

  return (
    <main className="landing-page">
      <div className="landing-card">
        <p className="eyebrow">Clinic queue management</p>
        <h1>Queue Cure</h1>
        <p>Choose the screen you want to open.</p>
        <div className="landing-actions">
          <a className="button primary-button" href="/receptionist">
            Receptionist View
          </a>
          <a className="button secondary-button" href="/waiting-room">
            Waiting Room View
          </a>
        </div>
      </div>
    </main>
  );
}
