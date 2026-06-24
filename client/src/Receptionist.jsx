import { useEffect, useState } from "react";
import socket, { API_URL } from "./socket";

const emptyState = {
  currentToken: 0,
  lastTokenIssued: 0,
  avgConsultTime: 10,
  queue: [],
  history: [],
};

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

export default function Receptionist() {
  const [queueState, setQueueState] = useState(emptyState);
  const [patientName, setPatientName] = useState("");
  const [avgTime, setAvgTime] = useState(10);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadState() {
      try {
        const data = await request("/api/state");
        setQueueState(data);
        setAvgTime(data.avgConsultTime);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    function handleQueueUpdate(updatedState) {
      setQueueState(updatedState);
      setAvgTime(updatedState.avgConsultTime);
    }

    loadState();
    socket.on("queue-updated", handleQueueUpdate);

    return () => socket.off("queue-updated", handleQueueUpdate);
  }, []);

  async function addPatient(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!patientName.trim()) {
      setError("Enter the patient's name.");
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await request("/api/add-patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: patientName }),
      });
      setPatientName("");
      setMessage(`${data.patient.name} was assigned Token #${data.token}.`);
    } catch (addError) {
      setError(addError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function callNext() {
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const data = await request("/api/call-next", { method: "POST" });
      setMessage(data.message);
    } catch (callError) {
      setError(callError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updateAverageTime(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const data = await request("/api/set-avg-time", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutes: avgTime }),
      });
      setMessage(data.message);
    } catch (timeError) {
      setError(timeError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Reception desk</p>
          <h1>Queue Cure</h1>
          <p>Issue tokens and keep the clinic queue moving.</p>
        </div>
        <div className="current-token-card">
          <span>Now serving</span>
          <strong>
            {queueState.currentToken
              ? `#${queueState.currentToken}`
              : "Not started"}
          </strong>
        </div>
      </header>

      {(message || error) && (
        <div
          className={`status-message ${error ? "error-message" : "success-message"}`}
          role="status"
        >
          {error || message}
        </div>
      )}

      <section className="reception-grid">
        <div className="control-column">
          <section className="panel">
            <h2>Add patient</h2>
            <form onSubmit={addPatient} className="stacked-form">
              <label htmlFor="patient-name">Patient name</label>
              <input
                id="patient-name"
                type="text"
                value={patientName}
                onChange={(event) => setPatientName(event.target.value)}
                placeholder="Enter full name"
                maxLength="80"
              />
              <button
                className="primary-button"
                type="submit"
                disabled={isSubmitting}
              >
                Issue Token
              </button>
            </form>
          </section>

          <section className="panel">
            <h2>Queue controls</h2>
            <button
              className="call-next-button"
              type="button"
              onClick={callNext}
              disabled={isSubmitting}
            >
              Call Next Patient
            </button>
          </section>

          <section className="panel">
            <h2>Consultation time</h2>
            <form onSubmit={updateAverageTime} className="inline-form">
              <div>
                <label htmlFor="average-time">Average minutes</label>
                <input
                  id="average-time"
                  type="number"
                  min="1"
                  max="240"
                  value={avgTime}
                  onChange={(event) => setAvgTime(event.target.value)}
                />
              </div>
              <button
                className="secondary-button"
                type="submit"
                disabled={isSubmitting}
              >
                Save
              </button>
            </form>
          </section>
        </div>

        <section className="panel queue-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Live queue</p>
              <h2>Waiting patients</h2>
            </div>
            <span className="count-badge">{queueState.queue.length}</span>
          </div>

          {queueState.queue.length === 0 ? (
            <div className="empty-state">
              <p>No patients waiting.</p>
              <span>Newly issued tokens will appear here.</span>
            </div>
          ) : (
            <ol className="patient-list">
              {queueState.queue.map((patient) => (
                <li key={patient.token}>
                  <span className="token-chip">#{patient.token}</span>
                  <div>
                    <strong>{patient.name}</strong>
                    <span>
                      Estimated wait:{" "}
                      {queueState.queue.indexOf(patient) *
                        queueState.avgConsultTime}{" "}
                      min
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </section>
    </main>
  );
}
