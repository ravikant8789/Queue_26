# Queue Cure Socket Event Diagram

This diagram shows how the Receptionist screen, Express API, Socket.io server,
and Waiting Room screen stay synchronized.

```mermaid
sequenceDiagram
    participant R as Receptionist View
    participant API as Express API
    participant S as Socket.io Server
    participant W as Waiting Room View

    R->>API: POST /api/add-patient { name }
    API->>API: Assign next token and add patient to queue
    API->>S: emit "queue-updated" with full state
    S-->>R: queue-updated
    S-->>W: queue-updated
    API-->>R: token + updated state

    R->>API: POST /api/call-next
    API->>API: Move next queued patient to currentToken
    API->>S: emit "queue-updated" with full state
    S-->>R: queue-updated
    S-->>W: queue-updated
    API-->>R: called patient + updated state

    R->>API: POST /api/set-avg-time { minutes }
    API->>API: Update avgConsultTime
    API->>S: emit "queue-updated" with full state
    S-->>R: queue-updated
    S-->>W: queue-updated
    API-->>R: updated state
```

## Event Payload

Every `queue-updated` event sends the complete queue state:

```js
{
  currentToken: 1,
  lastTokenIssued: 3,
  avgConsultTime: 10,
  queue: [
    { token: 2, name: "Patient Name", addedAt: "2026-06-24T10:00:00.000Z" }
  ],
  history: []
}
```

## Why This Works

- Both screens connect to the same Socket.io server.
- The backend is the single source of truth.
- Every queue-changing API endpoint emits `queue-updated`.
- Screens do one initial `GET /api/state`, then rely on Socket.io for live
  updates.
- There is no polling.
