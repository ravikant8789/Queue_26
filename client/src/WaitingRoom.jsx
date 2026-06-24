import { useEffect, useMemo, useState } from "react";
import socket, { API_URL } from "./socket";

const emptyState = {
  currentToken: 0,
  lastTokenIssued: 0,
  avgConsultTime: 10,
  queue: [],
  history: [],
};

export default function WaitingRoom() {
  const [queueState, setQueueState] = useState(emptyState);
  const [lookupToken, setLookupToken] = useState("");
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    async function loadState() {
      try {
        const response = await fetch(`${API_URL}/api/state`);

        if (!response.ok) {
          throw new Error("Could not load the queue.");
        }

        setQueueState(await response.json());
      } catch (error) {
        setConnectionError(error.message);
      }
    }

    function handleQueueUpdate(updatedState) {
      setQueueState(updatedState);
      setConnectionError("");
    }

    loadState();
    socket.on("queue-updated", handleQueueUpdate);

    return () => socket.off("queue-updated", handleQueueUpdate);
  }, []);

  const lookupResult = useMemo(() => {
    if (lookupToken === "") {
      return null;
    }

    const token = Number(lookupToken);

    if (!Number.isInteger(token) || token <= 0) {
      return { type: "error", message: "Enter a valid token number." };
    }

    if (token === queueState.currentToken) {
      return {
        type: "serving",
        message: `Token #${token}, please proceed to the consultation room.`,
      };
    }

    const queueIndex = queueState.queue.findIndex(
      (patient) => patient.token === token,
    );

    if (queueIndex >= 0) {
      const position = queueIndex + 1;
      return {
        type: "waiting",
        message: `Position ${position} in queue, with ${queueIndex} patient${
          queueIndex === 1 ? "" : "s"
        } ahead.`,
        estimatedWait: position * queueState.avgConsultTime,
      };
    }

    if (token <= queueState.lastTokenIssued) {
      return {
        type: "past",
        message: `Token #${token} is no longer in the waiting queue.`,
      };
    }

    return {
      type: "error",
      message: `Token #${token} has not been issued yet.`,
    };
  }, [lookupToken, queueState]);

  return (
    <main className="waiting-room-page">
      <header className="waiting-header">
        <div>
          <p className="eyebrow">Queue Cure Clinic</p>
          <h1>Patient Waiting Room</h1>
        </div>
        <span className="live-indicator">
          <span aria-hidden="true" />
          Live
        </span>
      </header>

      {connectionError && (
        <div className="status-message error-message" role="alert">
          {connectionError}
        </div>
      )}

      <section className="now-serving" aria-live="polite">
        <span>Now Serving</span>
        <strong>
          {queueState.currentToken
            ? `Token #${queueState.currentToken}`
            : "Queue not started"}
        </strong>
        <p>
          {queueState.currentToken
            ? "Please proceed to the consultation room."
            : "Please wait for the first token to be called."}
        </p>
      </section>

      <section className="waiting-stats">
        <article>
          <span>Patients waiting</span>
          <strong>{queueState.queue.length}</strong>
        </article>
        <article>
          <span>Average consultation</span>
          <strong>{queueState.avgConsultTime} min</strong>
        </article>
        <article>
          <span>Estimated queue time</span>
          <strong>
            {queueState.queue.length * queueState.avgConsultTime} min
          </strong>
        </article>
      </section>

      <section className="lookup-panel">
        <div>
          <p className="eyebrow">Check your place</p>
          <h2>Look up your token</h2>
          <p>Enter your token number to see who is ahead and your wait time.</p>
        </div>

        <div className="lookup-control">
          <label htmlFor="token-lookup">Token number</label>
          <div className="token-input">
            <span>#</span>
            <input
              id="token-lookup"
              type="number"
              min="1"
              value={lookupToken}
              onChange={(event) => setLookupToken(event.target.value)}
              placeholder="12"
            />
          </div>
        </div>

        {lookupResult && (
          <div className={`lookup-result ${lookupResult.type}`} role="status">
            <strong>{lookupResult.message}</strong>
            {lookupResult.estimatedWait !== undefined && (
              <span>
                Estimated wait: {lookupResult.estimatedWait} minutes
              </span>
            )}
          </div>
        )}
      </section>

      <footer className="waiting-footer">
        This screen updates automatically. No refresh is needed.
      </footer>
    </main>
  );
}
